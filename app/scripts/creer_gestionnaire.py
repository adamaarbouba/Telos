"""Create the first gestionnaire (manager account).

Usage: python -m app.scripts.creer_gestionnaire --email admin@smartlogi.ma
The password is typed on the keyboard, never written in the command.
"""

import argparse
import getpass
import sys

from pydantic import EmailStr, TypeAdapter, ValidationError

from app.core.database import SessionLocal
from app.core.security import PASSWORD_MAX_BYTES, PASSWORD_MIN_LENGTH, hash_password
from app.modules.clients import models as client_models  # noqa: F401  (the account links to it)
from app.modules.livreurs import models as livreur_models  # noqa: F401
from app.modules.utilisateurs.enums import RoleUtilisateur
from app.modules.utilisateurs.exceptions import UtilisateurEmailAlreadyUsedException
from app.modules.utilisateurs.models import Utilisateur
from app.modules.utilisateurs.repository import UtilisateurRepository


def ask_password() -> str:
    password = getpass.getpass("Mot de passe : ")
    if len(password) < PASSWORD_MIN_LENGTH:
        sys.exit(f"Le mot de passe doit faire au moins {PASSWORD_MIN_LENGTH} caractères.")
    if len(password.encode()) > PASSWORD_MAX_BYTES:
        sys.exit(f"Le mot de passe doit faire au plus {PASSWORD_MAX_BYTES} octets.")
    if getpass.getpass("Confirmez le mot de passe : ") != password:
        sys.exit("Les deux mots de passe sont différents.")
    return password


def main() -> None:
    parser = argparse.ArgumentParser(description="Crée un compte gestionnaire.")
    parser.add_argument("--email", required=True)
    args = parser.parse_args()

    try:
        email = TypeAdapter(EmailStr).validate_python(args.email).lower()
    except ValidationError:
        sys.exit(f"Email invalide : {args.email}")

    with SessionLocal() as db:
        repository = UtilisateurRepository(db)
        if repository.get_by_email(email) is not None:
            sys.exit(str(UtilisateurEmailAlreadyUsedException(email)))
        password = ask_password()
        repository.add(
            Utilisateur(
                email=email,
                mot_de_passe_hash=hash_password(password),
                role=RoleUtilisateur.GESTIONNAIRE,
            )
        )
        repository.commit()
    print(f"Gestionnaire {email} créé.")


if __name__ == "__main__":
    main()
