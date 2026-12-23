from abc import ABC, abstractmethod

import httpx2

from app.core.config import settings

GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"


class ClientIA(ABC):
    """The contract: send messages to a language model, get its text back."""

    @abstractmethod
    def envoyer(self, messages: list[dict]) -> str: ...


class GroqClientIA(ClientIA):
    def envoyer(self, messages: list[dict]) -> str:
        response = httpx2.post(
            GROQ_URL,
            headers={"Authorization": f"Bearer {settings.groq_api_key}"},
            json={"model": settings.groq_model, "messages": messages},
            timeout=settings.groq_timeout_seconds,
        )
        response.raise_for_status()
        return response.json()["choices"][0]["message"]["content"]


def get_client_ia() -> ClientIA:
    """The only place that picks the model client (tests replace this function)."""
    return GroqClientIA()
