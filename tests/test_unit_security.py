from app.core.security import hash_password, verify_password


def test_password_is_hashed_and_checked():
    password_hash = hash_password("motdepasse1")

    assert password_hash != "motdepasse1"
    assert verify_password("motdepasse1", password_hash)
    assert not verify_password("autre-mot-de-passe", password_hash)
