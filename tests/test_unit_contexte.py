from datetime import datetime
from types import SimpleNamespace

from app.modules.chatbot.contexte import construire_contexte


def test_context_has_the_tracking_facts_and_no_personal_data():
    # hand-made objects, no database; the extra fields must never show up
    colis = SimpleNamespace(
        numero_suivi="SL-2026-000001",
        statut="EN_TRANSIT",
        priorite="URGENTE",
        ville_destination="Safi",
        date_creation=datetime(2026, 12, 20, 9, 30),
        telephone="0612345678",
        adresse="12 rue Secrète",
    )
    etapes = [
        SimpleNamespace(statut="CREE", date_changement=datetime(2026, 12, 20, 9, 30), commentaire="note privée")
    ]

    texte = construire_contexte(colis, etapes)

    assert "SL-2026-000001" in texte
    assert "EN_TRANSIT" in texte
    assert "Safi" in texte
    for secret in ("0612345678", "rue Secrète", "note privée"):
        assert secret not in texte
