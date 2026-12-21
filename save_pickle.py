"""Build and save the serializable agent configuration to agent_config.pkl.

Note: A live LangChain CompiledStateGraph agent contains nested local functions
and HTTP clients, so it cannot be pickled directly. Instead, this script pickles
the agent's configuration (model name, API endpoints, timeout, and system prompt)
with NO secrets/API keys. app.py loads this pickle file at startup and rebuilds
the live agent using the GEMINI_API_KEY environment variable.
"""

from pathlib import Path
import pickle

CONFIG_PATH = Path(__file__).with_name("agent_config.pkl")

AGENT_CONFIG = {
    "model": "gemini-3.5-flash-lite",
    "products_api": "https://6b2236e741ba3cb43e902e34.mockapi.io/products",
    "auto_parts_api": "https://6b2236e741ba3cb43e902e34.mockapi.io/auto_parts",
    "request_timeout": 15,
    "system_prompt": """You are a helpful assistant.

Use the products tool whenever the user asks about available products.
Use the auto_parts tool whenever the user asks about available auto_parts products.

Do not make up product information.
Use the tool data to answer.
""",
}


def save_config(path: Path = CONFIG_PATH) -> Path:
    with path.open("wb") as f:
        pickle.dump(AGENT_CONFIG, f, protocol=pickle.HIGHEST_PROTOCOL)
    return path


def load_config(path: Path = CONFIG_PATH) -> dict:
    with path.open("rb") as f:
        return pickle.load(f)


if __name__ == "__main__":
    saved_path = save_config()
    loaded = load_config(saved_path)
    print(f"Saved pickle file: {saved_path}")
    print(f"Loaded config keys: {list(loaded.keys())}")
    print(f"Model: {loaded['model']}")
