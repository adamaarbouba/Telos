from fastapi import APIRouter, Depends

from app.core.pagination import Page, PageParams
from app.modules.auth.dependencies import GESTIONNAIRE
from app.modules.chatbot.dependencies import get_chatbot_service
from app.modules.chatbot.limiter import limiter_questions
from app.modules.chatbot.schemas import EchangeResponse, QuestionChatbot, ReponseChatbot
from app.modules.chatbot.service import ChatbotService

router = APIRouter(tags=["chatbot"])


# public: no token needed
@router.post(
    "/chatbot/messages",
    response_model=ReponseChatbot,
    dependencies=[Depends(limiter_questions)],
)
def poser_question(
    data: QuestionChatbot, service: ChatbotService = Depends(get_chatbot_service)
):
    return service.repondre(data)


@router.get("/chatbot/echanges", response_model=Page[EchangeResponse], dependencies=GESTIONNAIRE)
def lister_echanges(
    params: PageParams = Depends(), service: ChatbotService = Depends(get_chatbot_service)
):
    echanges, total = service.lister(params)
    return Page.create(
        [EchangeResponse.model_validate(e, from_attributes=True) for e in echanges],
        total,
        params,
    )
