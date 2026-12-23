import os
from pathlib import Path
import pickle
from typing import Any

import requests
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from langchain.agents import create_agent
from langchain_core.tools import tool
from langchain_google_genai import ChatGoogleGenerativeAI
from pydantic import BaseModel, Field

load_dotenv()

CONFIG_PATH = Path(__file__).with_name("agent_config.pkl")


def load_agent_config(path: Path = CONFIG_PATH) -> dict[str, Any]:
    if not path.exists():
        raise FileNotFoundError(
            f"Missing {path.name}. Run 'python save_pickle.py' first to generate it."
        )
    with path.open("rb") as f:
        return pickle.load(f)


CONFIG = load_agent_config()
PRODUCTS_API: str = CONFIG["products_api"]
AUTO_PARTS_API: str = CONFIG["auto_parts_api"]
REQUEST_TIMEOUT: int = CONFIG.get("request_timeout", 15)


@tool
def products() -> Any:
    """Fetch available e-commerce products from the products API."""
    response = requests.get(PRODUCTS_API, timeout=REQUEST_TIMEOUT)
    response.raise_for_status()
    return response.json()


@tool
def auto_parts() -> Any:
    """Fetch available auto parts from the auto_parts API."""
    response = requests.get(AUTO_PARTS_API, timeout=REQUEST_TIMEOUT)
    response.raise_for_status()
    return response.json()


_agent: Any | None = None


def has_api_key() -> bool:
    key = os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY")
    return bool(key and key.strip())


def get_agent() -> Any:
    """Lazily create and cache the LangChain agent so startup/health checks don't crash."""
    global _agent
    if _agent is None:
        if not has_api_key():
            raise RuntimeError(
                "Missing GEMINI_API_KEY environment variable. "
                "Set GEMINI_API_KEY in Render Dashboard -> Environment (or local .env)."
            )
        llm = ChatGoogleGenerativeAI(model=CONFIG["model"])
        _agent = create_agent(
            model=llm,
            tools=[products, auto_parts],
            system_prompt=CONFIG["system_prompt"],
        )
    return _agent


app = FastAPI(
    title="E-Commerce Agent API",
    description="FastAPI backend for the LangChain + Gemini e-commerce and auto parts agent.",
    version="1.0.0",
)

_allowed_origins_env = os.getenv("ALLOWED_ORIGINS", "*").strip()
ALLOWED_ORIGINS = (
    ["*"]
    if _allowed_origins_env == "*"
    else [origin.strip() for origin in _allowed_origins_env.split(",") if origin.strip()]
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


class QuestionRequest(BaseModel):
    question: str = Field(..., min_length=1, examples=["cheapest item in autoparts"])


class AnswerResponse(BaseModel):
    question: str
    answer: str


def extract_text(content: Any) -> str:
    """Normalize LangChain/Gemini AIMessage content (string or list of blocks) to plain text."""
    if isinstance(content, str):
        return content
    if isinstance(content, list):
        parts: list[str] = []
        for block in content:
            if isinstance(block, str):
                parts.append(block)
            elif isinstance(block, dict) and block.get("text"):
                parts.append(str(block["text"]))
        return "".join(parts).strip()
    return str(content)


@app.get("/")
def root() -> dict[str, Any]:
    return {
        "message": "E-Commerce Agent API is running",
        "model": CONFIG["model"],
        "config_source": CONFIG_PATH.name,
        "api_key_configured": has_api_key(),
        "docs": "/docs",
        "health": "/health",
        "products": "GET /products",
        "auto_parts": "GET /auto-parts",
        "ask": "POST /ask",
    }


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/products")
def list_products() -> Any:
    try:
        response = requests.get(PRODUCTS_API, timeout=REQUEST_TIMEOUT)
        response.raise_for_status()
        return response.json()
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Failed to fetch products: {exc}") from exc


@app.get("/auto-parts")
def list_auto_parts() -> Any:
    try:
        response = requests.get(AUTO_PARTS_API, timeout=REQUEST_TIMEOUT)
        response.raise_for_status()
        return response.json()
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Failed to fetch auto parts: {exc}") from exc


@app.post("/ask", response_model=AnswerResponse)
def ask(payload: QuestionRequest) -> AnswerResponse:
    try:
        agent = get_agent()
        result = agent.invoke({"messages": [("user", payload.question)]})
        last_message = result["messages"][-1]
        answer = extract_text(last_message.content)
        return AnswerResponse(question=payload.question, answer=answer)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc
