from app.modules.chatbot.client_ia import ClientIA
from app.modules.chatbot.contexte import construire_contexte
from app.modules.chatbot.prompt import lire_prompt_systeme
from app.modules.chatbot.schemas import QuestionChatbot, ReponseChatbot
from app.modules.chatbot.service import ChatbotService
from app.modules.colis.service import ColisService


class ChatbotServiceImpl(ChatbotService):
    """Builds the messages and asks the model. It never sees personal data."""

    def __init__(self, client_ia: ClientIA, colis_service: ColisService):
        self.client_ia = client_ia
        self.colis_service = colis_service

    def repondre(self, data: QuestionChatbot) -> ReponseChatbot:
        messages = [{"role": "system", "content": lire_prompt_systeme()}]
        if data.numero_suivi:
            # unknown number: 404 here, the model is not called
            colis, etapes = self.colis_service.suivre(data.numero_suivi)
            messages.append(
                {"role": "system", "content": construire_contexte(colis, etapes)}
            )
        messages.append({"role": "user", "content": data.question})
        return ReponseChatbot(reponse=self.client_ia.envoyer(messages))
