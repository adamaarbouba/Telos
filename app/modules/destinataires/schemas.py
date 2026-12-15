from pydantic import BaseModel, ConfigDict, EmailStr, Field


class DestinataireRequest(BaseModel):
    """What the client sends to create or change a recipient."""

    model_config = ConfigDict(str_strip_whitespace=True)

    nom: str = Field(min_length=1, max_length=100)
    prenom: str = Field(min_length=1, max_length=100)
    email: EmailStr
    telephone: str = Field(min_length=1, max_length=30)
    adresse: str = Field(min_length=1, max_length=255)


class DestinataireResponse(BaseModel):
    """What the API sends back."""

    id: int
    nom: str
    prenom: str
    email: str
    telephone: str
    adresse: str
