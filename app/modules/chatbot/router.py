from fastapi import APIRouter, Depends

from app.modules.chatbot.dependencies import get_chatbot_service
from app.modules.chatbot.schemas import QuestionChatbot, ReponseChatbot
from app.modules.chatbot.service import ChatbotService

router = APIRouter(tags=["chatbot"])  # public: no token needed


@router.post("/chatbot/messages", response_model=ReponseChatbot)
def poser_question(
    data: QuestionChatbot, service: ChatbotService = Depends(get_chatbot_service)
):
    return service.repondre(data)
