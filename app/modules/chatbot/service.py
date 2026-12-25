from abc import ABC, abstractmethod

from app.core.pagination import PageParams
from app.modules.chatbot.models import EchangeChatbot
from app.modules.chatbot.schemas import QuestionChatbot, ReponseChatbot


class ChatbotService(ABC):
    """The contract: answer one question, alone (no memory), and keep the exchange."""

    @abstractmethod
    def repondre(self, data: QuestionChatbot) -> ReponseChatbot: ...

    @abstractmethod
    def lister(self, params: PageParams) -> tuple[list[EchangeChatbot], int]: ...
