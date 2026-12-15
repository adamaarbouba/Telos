from pydantic import BaseModel, ConfigDict, Field


class LivreurRequest(BaseModel):
    """What the client sends to create or change a livreur."""

    model_config = ConfigDict(str_strip_whitespace=True)

    nom: str = Field(min_length=1, max_length=100)
    prenom: str = Field(min_length=1, max_length=100)
    telephone: str = Field(min_length=1, max_length=30)
    vehicule: str = Field(min_length=1, max_length=100)
    id_zone: int


class LivreurResponse(BaseModel):
    """What the API sends back."""

    id: int
    nom: str
    prenom: str
    telephone: str
    vehicule: str
    id_zone: int
