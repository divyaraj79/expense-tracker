from typing import Literal

from pydantic import BaseModel


class InsightResponse(BaseModel):
    type: str
    severity: Literal[
        "info",
        "warning",
        "critical",
    ]
    title: str
    detail: str