import logging
from abc import ABC, abstractmethod

import httpx2

from app.core.config import settings
from app.core.exceptions import ServiceUnavailableException

GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"

logger = logging.getLogger(__name__)


class ClientIA(ABC):
    """The contract: send messages to a language model, get its text back."""

    @abstractmethod
    def envoyer(self, messages: list[dict]) -> str: ...


class GroqClientIA(ClientIA):
    def envoyer(self, messages: list[dict]) -> str:
        if not settings.groq_api_key:
            raise self._panne("no API key")
        try:
            response = httpx2.post(
                GROQ_URL,
                headers={"Authorization": f"Bearer {settings.groq_api_key}"},
                json={"model": settings.groq_model, "messages": messages},
                timeout=settings.groq_timeout_seconds,
            )
            response.raise_for_status()
        except httpx2.TimeoutException:
            raise self._panne("timeout")
        except httpx2.HTTPStatusError as error:  # 401 key refused, 429 quota...
            raise self._panne(f"Groq answered {error.response.status_code}")
        except httpx2.HTTPError:
            raise self._panne("Groq unreachable")
        try:
            text = response.json()["choices"][0]["message"]["content"]
        except (ValueError, KeyError, IndexError, TypeError):
            raise self._panne("unexpected answer format")
        if not text or not text.strip():
            raise self._panne("empty answer")
        return text

    @staticmethod
    def _panne(reason: str) -> ServiceUnavailableException:
        logger.error("Chatbot unavailable: %s", reason)  # never the key
        return ServiceUnavailableException("Le chatbot est indisponible pour le moment")


def get_client_ia() -> ClientIA:
    """The only place that picks the model client (tests replace this function)."""
    return GroqClientIA()
