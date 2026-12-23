from abc import ABC, abstractmethod

from app.modules.chatbot.schemas import QuestionChatbot, ReponseChatbot


class ChatbotService(ABC):
    """The contract: answer one question, alone (no memory)."""

    @abstractmethod
    def repondre(self, data: QuestionChatbot) -> ReponseChatbot: ...
