import sys
from pathlib import Path


def resource_path(*parts: str) -> Path:
    """Resolve a path that works both when running from source and when
    frozen into a single PyInstaller executable (assets unpacked to _MEIPASS).
    """
    base = Path(getattr(sys, "_MEIPASS", Path(__file__).resolve().parent.parent.parent))
    return base.joinpath(*parts)
