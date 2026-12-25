from collections import defaultdict, deque
from time import monotonic

from fastapi import Request

from app.core.exceptions import TooManyRequestsException

MAX_QUESTIONS = 10
WINDOW_SECONDS = 60

# when each address asked its last questions (kept in memory, one API process)
questions_recentes: dict[str, deque] = defaultdict(deque)


def limiter_questions(request: Request) -> None:
    """At most 10 questions per minute for one address, then 429."""
    adresse = request.client.host if request.client else "inconnue"
    moments = questions_recentes[adresse]
    maintenant = monotonic()
    while moments and maintenant - moments[0] > WINDOW_SECONDS:
        moments.popleft()
    if len(moments) >= MAX_QUESTIONS:
        raise TooManyRequestsException("Trop de questions, réessayez dans une minute")
    moments.append(maintenant)
