from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class QuestionChatbot(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    question: str = Field(min_length=2, max_length=500)
    numero_suivi: str | None = None
    langue: Literal["fr", "en"] = "fr"


class ReponseChatbot(BaseModel):
    reponse: str


class EchangeResponse(BaseModel):
    id: int
    question: str
    reponse: str
    numero_suivi: str | None
    date_creation: datetime
