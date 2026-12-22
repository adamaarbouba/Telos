from datetime import UTC, datetime, timedelta

import bcrypt
import jwt

from app.core.config import settings

ALGORITHM = "HS256"
PASSWORD_MIN_LENGTH = 8
PASSWORD_MAX_BYTES = 72  # bcrypt ignores everything after 72 bytes


def hash_password(password: str) -> str:
    """Return the bcrypt hash to store. The password itself is never stored."""
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()


def verify_password(password: str, password_hash: str) -> bool:
    try:
        return bcrypt.checkpw(password.encode(), password_hash.encode())
    except ValueError:  # bcrypt cannot read passwords longer than 72 bytes
        return False


def create_access_token(utilisateur_id: int, role: str) -> str:
    """A signed token that only holds the account id and the role."""
    now = datetime.now(UTC)
    payload = {
        "sub": str(utilisateur_id),  # the standard says the subject is a string
        "role": str(role),
        "iat": now,
        "exp": now + timedelta(minutes=settings.jwt_expire_minutes),
    }
    return jwt.encode(payload, settings.jwt_secret_key, algorithm=ALGORITHM)


def decode_access_token(token: str) -> dict:
    """Check the signature and the expiry and return the content.

    Raises jwt.PyJWTError when the token is wrong, expired, or has no sub or exp.
    """
    return jwt.decode(
        token,
        settings.jwt_secret_key,
        algorithms=[ALGORITHM],  # a fixed list: a token cannot pick its own algorithm
        options={"require": ["sub", "exp"]},
    )
