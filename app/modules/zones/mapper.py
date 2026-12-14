from app.modules.zones.models import Zone
from app.modules.zones.schemas import ZoneRequest, ZoneResponse


def to_model(data: ZoneRequest) -> Zone:
    return Zone(nom=data.nom, code_postal=data.code_postal)


def to_response(zone: Zone) -> ZoneResponse:
    return ZoneResponse(id=zone.id, nom=zone.nom, code_postal=zone.code_postal)
