from pathlib import Path

LANGUES = ("fr", "en")
LANGUE_PAR_DEFAUT = "fr"


def lire_prompt_systeme(langue: str = LANGUE_PAR_DEFAUT) -> str:
    """The system prompt in the asked language, French if the language is unknown."""
    if langue not in LANGUES:
        langue = LANGUE_PAR_DEFAUT
    return (Path(__file__).parent / f"prompt_systeme_{langue}.txt").read_text(encoding="utf-8")
