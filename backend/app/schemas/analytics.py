
from typing import Any

from pydantic import BaseModel, Field, ConfigDict


class AnalyticsTableResponse(BaseModel):

    model_config = ConfigDict(
        allow_inf_nan=False
    )

    source: str

    total_records: int = Field(ge=0)

    columns: list[str]

    records: list[dict[str, Any]]
