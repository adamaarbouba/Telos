from fastapi import Depends

from app.modules.chatbot.client_ia import ClientIA, get_client_ia
from app.modules.chatbot.service import ChatbotService
from app.modules.chatbot.service_impl import ChatbotServiceImpl
from app.modules.colis.dependencies import get_colis_service
from app.modules.colis.service import ColisService


def get_chatbot_service(
    client_ia: ClientIA = Depends(get_client_ia),
    colis_service: ColisService = Depends(get_colis_service),
) -> ChatbotService:
    return ChatbotServiceImpl(client_ia, colis_service)
