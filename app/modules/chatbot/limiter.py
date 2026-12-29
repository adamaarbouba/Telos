from collections import defaultdict, deque
from time import monotonic

from fastapi import Request

from app.core.exceptions import TooManyRequestsException
from app.modules.chatbot.schemas import QuestionChatbot

MAX_QUESTIONS = 10
WINDOW_SECONDS = 60

# when each address asked its last questions (kept in memory, one API process)
questions_recentes: dict[str, deque] = defaultdict(deque)


def limiter_questions(request: Request, data: QuestionChatbot) -> None:
    """At most 10 questions per minute for one address, then 429."""
    adresse = request.client.host if request.client else "inconnue"
    moments = questions_recentes[adresse]
    maintenant = monotonic()
    while moments and maintenant - moments[0] > WINDOW_SECONDS:
        moments.popleft()
    if len(moments) >= MAX_QUESTIONS:
        if data.langue == "en":
            raise TooManyRequestsException("Too many questions, try again in a minute")
        raise TooManyRequestsException("Trop de questions, réessayez dans une minute")
    moments.append(maintenant)
