import bcrypt


def hash_password(password: str) -> str:
    """Return the bcrypt hash to store. The password itself is never stored."""
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()


def verify_password(password: str, password_hash: str) -> bool:
    try:
        return bcrypt.checkpw(password.encode(), password_hash.encode())
    except ValueError:  # bcrypt cannot read passwords longer than 72 bytes
        return False
