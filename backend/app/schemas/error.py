
from pydantic import BaseModel


class ErrorDetail(BaseModel):

    field: str

    message: str

    type: str


class ErrorResponse(BaseModel):

    success: bool = False

    error_code: str

    message: str

    request_id: str | None = None

    details: list[ErrorDetail] | None = None
