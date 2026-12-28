from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    database_url: str = "postgresql://chronos:chronos@postgres:5432/chronos"
    qdrant_url: str = "http://qdrant:6333"
    redis_url: str = "redis://redis:6379/0"
    gemini_api_key: str = ""
    groq_api_key: str = ""
    embedding_model: str = "sentence-transformers/all-MiniLM-L6-v2"
    nli_model: str = "cross-encoder/nli-deberta-v3-xsmall"
    absolute_k_threshold: int = 2
    grounding_similarity_threshold: float = 0.62
    nli_entailment_threshold: float = 0.55
    nli_contradiction_threshold: float = 0.70
    injection_threshold: float = 0.60

    class Config:
        env_file = ".env"
        extra = "ignore"

settings = Settings()