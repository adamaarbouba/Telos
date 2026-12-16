from app.modules.colis.enums import StatutColis

# The only allowed next status. LIVRE has none: it is the end.
NEXT_STATUS = {
    StatutColis.CREE: StatutColis.COLLECTE,
    StatutColis.COLLECTE: StatutColis.EN_STOCK,
    StatutColis.EN_STOCK: StatutColis.EN_TRANSIT,
    StatutColis.EN_TRANSIT: StatutColis.LIVRE,
}


def is_allowed(current: StatutColis, target: StatutColis) -> bool:
    return NEXT_STATUS.get(current) == target
