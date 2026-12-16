from abc import ABC, abstractmethod
from pathlib import Path
from uuid import uuid4

from app.core.config import settings


class FileStorage(ABC):
    @abstractmethod
    def save(self, content: bytes, extension: str) -> str:
        """Store a new file and return its path."""

    @abstractmethod
    def delete(self, path: str) -> None: ...


class LocalFileStorage(FileStorage):
    def __init__(self, folder: str):
        self.folder = Path(folder)

    def save(self, content: bytes, extension: str) -> str:
        self.folder.mkdir(parents=True, exist_ok=True)
        path = self.folder / f"{uuid4().hex}{extension}"  # never the client's name
        path.write_bytes(content)
        return str(path)

    def delete(self, path: str) -> None:
        Path(path).unlink(missing_ok=True)


def get_file_storage() -> FileStorage:
    return LocalFileStorage(settings.upload_dir)
