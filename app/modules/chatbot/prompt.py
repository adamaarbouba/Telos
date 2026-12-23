from pathlib import Path


def lire_prompt_systeme() -> str:
    return (Path(__file__).parent / "prompt_systeme.txt").read_text(encoding="utf-8")
