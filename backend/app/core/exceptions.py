
class AppException(Exception):

    def __init__(
        self,
        message: str,
        error_code: str = "APPLICATION_ERROR",
        status_code: int = 500
    ):

        super().__init__(message)

        self.message = message
        self.error_code = error_code
        self.status_code = status_code


class ServiceUnavailableError(AppException):

    def __init__(
        self,
        message: str = "Service is not available"
    ):

        super().__init__(
            message=message,
            error_code="SERVICE_UNAVAILABLE",
            status_code=503
        )


class InvalidInputError(AppException):

    def __init__(
        self,
        message: str = "Invalid input"
    ):

        super().__init__(
            message=message,
            error_code="INVALID_INPUT",
            status_code=400
        )


class PredictionError(AppException):

    def __init__(
        self,
        message: str = "Unable to generate prediction"
    ):

        super().__init__(
            message=message,
            error_code="PREDICTION_ERROR",
            status_code=500
        )


class FileTooLargeError(AppException):

    def __init__(
        self,
        message: str = "Uploaded file is too large"
    ):

        super().__init__(
            message=message,
            error_code="FILE_TOO_LARGE",
            status_code=413
        )
