from pydantic import BaseModel, ConfigDict, Field


class ZoneRequest(BaseModel):
    """What the client sends to create or change a zone."""

    model_config = ConfigDict(str_strip_whitespace=True)

    nom: str = Field(min_length=1, max_length=100)
    code_postal: str = Field(min_length=1, max_length=10)


class ZoneResponse(BaseModel):
    """What the API sends back."""

    id: int
    nom: str
    code_postal: str
