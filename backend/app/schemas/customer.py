
from typing import Literal, Self

from pydantic import (
    BaseModel,
    Field,
    ConfigDict,
    model_validator
)


# Reusable categorical types
YesNo = Literal["Yes", "No"]

InternetDependentService = Literal[
    "Yes",
    "No",
    "No internet service"
]


class CustomerInput(BaseModel):

    
    model_config = ConfigDict(
        extra="forbid",
        strict=True,
        allow_inf_nan=False,

        json_schema_extra={
            "examples": [
                {
                    "gender": "Female",
                    "SeniorCitizen": 0,
                    "Partner": "Yes",
                    "Dependents": "No",
                    "tenure": 24,
                    "PhoneService": "Yes",
                    "MultipleLines": "No",
                    "InternetService": "Fiber optic",
                    "OnlineSecurity": "No",
                    "OnlineBackup": "Yes",
                    "DeviceProtection": "No",
                    "TechSupport": "No",
                    "StreamingTV": "Yes",
                    "StreamingMovies": "Yes",
                    "Contract": "Month-to-month",
                    "PaperlessBilling": "Yes",
                    "PaymentMethod": "Electronic check",
                    "MonthlyCharges": 85.50,
                    "TotalCharges": 2052.00
                }
            ]
        }
    )


    # Demographic information
    gender: Literal["Male", "Female"]

    SeniorCitizen: Literal[0, 1]

    Partner: YesNo

    Dependents: YesNo

    # Customer relationship
    tenure: int = Field(
        ge=0,
        le=72,
        description="Customer tenure in months"
    )

    # Phone services
    PhoneService: YesNo

    MultipleLines: Literal[
        "Yes",
        "No",
        "No phone service"
    ]

    # Internet services
    InternetService: Literal[
        "DSL",
        "Fiber optic",
        "No"
    ]

    OnlineSecurity: InternetDependentService

    OnlineBackup: InternetDependentService

    DeviceProtection: InternetDependentService

    TechSupport: InternetDependentService

    StreamingTV: InternetDependentService

    StreamingMovies: InternetDependentService

    # Contract and billing
    Contract: Literal[
        "Month-to-month",
        "One year",
        "Two year"
    ]

    PaperlessBilling: YesNo

    PaymentMethod: Literal[
        "Electronic check",
        "Mailed check",
        "Bank transfer (automatic)",
        "Credit card (automatic)"
    ]

    # Financial information
    MonthlyCharges: float = Field(
        ge=0,
        description="Monthly customer charges"
    )

    TotalCharges: float = Field(
        ge=0,
        description="Total customer charges"
    )

    @model_validator(mode="after")
    def validate_service_consistency(self) -> Self:

        # Phone service validation
        if (
            self.PhoneService == "No"
            and self.MultipleLines != "No phone service"
        ):
            raise ValueError(
                "MultipleLines must be 'No phone service' "
                "when PhoneService is 'No'"
            )

        if (
            self.PhoneService == "Yes"
            and self.MultipleLines == "No phone service"
        ):
            raise ValueError(
                "MultipleLines cannot be 'No phone service' "
                "when PhoneService is 'Yes'"
            )

        # Internet service validation
        internet_services = [
            "OnlineSecurity",
            "OnlineBackup",
            "DeviceProtection",
            "TechSupport",
            "StreamingTV",
            "StreamingMovies"
        ]

        for service in internet_services:

            value = getattr(self, service)

            if (
                self.InternetService == "No"
                and value != "No internet service"
            ):
                raise ValueError(
                    f"{service} must be 'No internet service' "
                    "when InternetService is 'No'"
                )

            if (
                self.InternetService != "No"
                and value == "No internet service"
            ):
                raise ValueError(
                    f"{service} cannot be 'No internet service' "
                    "when internet service is active"
                )

        return self
