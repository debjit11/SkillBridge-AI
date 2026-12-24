from pathlib import Path

from pydantic import Field, SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict

ROOT = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=ROOT / ".env", extra="ignore")
    sarvam_api_key: SecretStr = SecretStr("")
    sarvam_live: bool = False
    sarvam_daily_limit: int = Field(20, ge=0, le=1000)
    sarvam_timeout: float = Field(25, ge=1, le=90)
    requests_per_minute: int = Field(120, ge=5, le=1000)
    skillbridge_db: Path = ROOT / "runtime" / "learning.sqlite3"
    render_external_hostname: str = ""
    database_url: SecretStr = SecretStr("")
