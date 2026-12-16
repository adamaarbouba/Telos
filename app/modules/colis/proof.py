from typing import BinaryIO

from app.modules.colis.exceptions import InvalidProofException

MAX_SIZE = 5 * 1024 * 1024  # 5 Mo
CHUNK_SIZE = 64 * 1024

# The first bytes of a file say what it really is. The name and the content type
# sent by the client can say anything.
SIGNATURES = {
    b"\xff\xd8\xff": ".jpg",
    b"\x89PNG\r\n\x1a\n": ".png",
    b"%PDF-": ".pdf",
}


def read_proof(file: BinaryIO) -> tuple[bytes, str]:
    """Return the content and extension of a valid proof file."""
    content = bytearray()
    while chunk := file.read(CHUNK_SIZE):
        content += chunk
        if len(content) > MAX_SIZE:
            raise InvalidProofException("The proof file is larger than 5 Mo")

    for signature, extension in SIGNATURES.items():
        if content.startswith(signature):
            return bytes(content), extension
    raise InvalidProofException("The proof must be a JPEG, PNG or PDF file")
