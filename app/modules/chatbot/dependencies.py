from fastapi import Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.modules.chatbot.client_ia import ClientIA, get_client_ia
from app.modules.chatbot.repository import EchangeChatbotRepository
from app.modules.chatbot.service import ChatbotService
from app.modules.chatbot.service_impl import ChatbotServiceImpl
from app.modules.colis.dependencies import get_colis_service
from app.modules.colis.service import ColisService


def get_echange_repository(db: Session = Depends(get_db)) -> EchangeChatbotRepository:
    return EchangeChatbotRepository(db)


def get_chatbot_service(
    client_ia: ClientIA = Depends(get_client_ia),
    colis_service: ColisService = Depends(get_colis_service),
    repository: EchangeChatbotRepository = Depends(get_echange_repository),
) -> ChatbotService:
    return ChatbotServiceImpl(client_ia, colis_service, repository)
