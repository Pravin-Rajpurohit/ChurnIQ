
import logging
import csv

from io import StringIO

import numpy as np
import pandas as pd

from pydantic import ValidationError

from backend.app.core.config import settings

from backend.app.core.model_loader import (
    ModelLoader,
    model_loader
)

from backend.app.schemas.customer import CustomerInput

from backend.app.schemas.prediction import PredictionResponse

from backend.app.schemas.batch import (
    BatchPredictionItem,
    BatchValidationError,
    BatchSummary,
    BatchPredictionResponse
)

from backend.app.services.prediction_service import (
    PredictionService
)


logger = logging.getLogger(__name__)


class BatchInputError(ValueError):
    pass


class BatchService:

    def __init__(self, loader: ModelLoader):

        self.loader = loader

    def _read_csv(
        self,
        file_content: bytes
    ) -> pd.DataFrame:

        if not file_content:

            raise BatchInputError(
                "Uploaded file is empty"
            )

        try:

            text = file_content.decode("utf-8-sig")

            reader = csv.reader(
                StringIO(text),
                strict=True
            )

           # Skip empty lines before the CSV header
            header = next(
                (
                    row for row in reader
                    if any(cell.strip() for cell in row)
                ),
                None
            )

            if header is None:
                raise BatchInputError(
                    "CSV file does not contain a valid header"
                )

            if len(header) != len(set(header)):

                raise BatchInputError(
                    "Duplicate CSV columns detected"
                )

            records = []

            for row in reader:

                if not row:
                    continue

                if len(row) != len(header):

                    raise BatchInputError(
                        "Inconsistent number of CSV columns"
                    )

                records.append(row)

                if len(records) > settings.max_batch_rows:

                    raise BatchInputError(
                        f"Maximum {settings.max_batch_rows} "
                        "customer records allowed"
                    )

            df = pd.DataFrame(
                records,
                columns=header
            )

        except BatchInputError:
            raise

        except (
            UnicodeDecodeError,
            csv.Error,
            StopIteration
        ) as exc:

            raise BatchInputError(
                "Unable to read CSV file"
            ) from exc

        if df.empty:

            raise BatchInputError(
                "CSV contains no customer records"
            )

        return df

    def _validate_columns(
        self,
        df: pd.DataFrame
    ) -> None:

        required = set(
            self.loader.required_features
        )

        received = set(df.columns)

        missing = required - received

        unexpected = received - required - {
            "customerID"
        }

        if missing:

            raise BatchInputError(
                f"Missing required columns: "
                f"{sorted(missing)}"
            )

        if unexpected:

            raise BatchInputError(
                f"Unexpected columns: "
                f"{sorted(unexpected)}"
            )

    @staticmethod
    def _convert_numeric_fields(
        data: dict
    ) -> dict:

        data["tenure"] = int(data["tenure"])

        data["SeniorCitizen"] = int(
            data["SeniorCitizen"]
        )

        data["MonthlyCharges"] = float(
            data["MonthlyCharges"]
        )

        data["TotalCharges"] = float(
            data["TotalCharges"]
        )

        return data

    def predict_batch(
        self,
        file_content: bytes,
        filename: str
    ) -> BatchPredictionResponse:

        model = self.loader.get_model()

        df = self._read_csv(file_content)

        self._validate_columns(df)

        valid_customers = []

        validation_errors = []

        # Validate every customer
        for index, row in df.iterrows():

            row_number = int(index) + 1

            customer_id = (
                row.get("customerID") or None
            )

            customer_data = {
                feature: row[feature]
                for feature in self.loader.required_features
            }

            try:

                customer_data = (
                    self._convert_numeric_fields(
                        customer_data
                    )
                )

                customer = CustomerInput(
                    **customer_data
                )

                valid_customers.append(
                    (
                        row_number,
                        customer_id,
                        customer.model_dump()
                    )
                )

            except ValidationError as exc:

                errors = [
                    f"{'.'.join(map(str, error['loc']))}: "
                    f"{error['msg']}"
                    for error in exc.errors()
                ]

                validation_errors.append(
                    BatchValidationError(
                        row_number=row_number,
                        customer_id=customer_id,
                        errors=errors
                    )
                )

            except (ValueError, TypeError) as exc:

                validation_errors.append(
                    BatchValidationError(
                        row_number=row_number,
                        customer_id=customer_id,
                        errors=[str(exc)]
                    )
                )

        predictions = []

        risk_distribution = {
            "Low": 0,
            "Medium": 0,
            "High": 0,
            "Very High": 0
        }

        threshold = self.loader.threshold

        # Predict all valid customers together
        if valid_customers:

            input_df = pd.DataFrame(
                [
                    item[2]
                    for item in valid_customers
                ],
                columns=self.loader.required_features
            )

            probabilities = model.predict_proba(
                input_df
            )[:, 1]

            if (
                len(probabilities) != len(valid_customers)
                or not np.isfinite(probabilities).all()
                or np.any(probabilities < 0)
                or np.any(probabilities > 1)
            ):

                raise RuntimeError(
                    "Invalid batch model output"
                )

            for customer, probability in zip(
                valid_customers,
                probabilities
            ):

                row_number, customer_id, _ = customer

                probability = float(probability)

                prediction = int(
                    probability >= threshold
                )

                risk_level = (
                    PredictionService._get_risk_level(
                        probability,
                        threshold
                    )
                )

                risk_distribution[risk_level] += 1

                result = PredictionResponse(
                    churn_probability=probability,
                    classification_threshold=threshold,
                    prediction=prediction,
                    prediction_label=(
                        "Churn"
                        if prediction == 1
                        else "No Churn"
                    ),
                    risk_level=risk_level,
                    model_name=(
                        self.loader.metadata["model_name"]
                    ),
                    model_version=(
                        self.loader.metadata["model_version"]
                    )
                )

                predictions.append(
                    BatchPredictionItem(
                        row_number=row_number,
                        customer_id=customer_id,
                        prediction=result
                    )
                )

        successful = len(predictions)

        churn_count = sum(
            item.prediction.prediction
            for item in predictions
        )

        average_probability = (
            sum(
                item.prediction.churn_probability
                for item in predictions
            ) / successful
            if successful
            else 0.0
        )

        summary = BatchSummary(
            total_customers=len(df),
            successful_predictions=successful,
            failed_predictions=len(validation_errors),
            predicted_churn=churn_count,
            predicted_no_churn=successful - churn_count,
            predicted_churn_rate=(
                churn_count / successful
                if successful
                else 0.0
            ),
            average_churn_probability=average_probability,
            risk_distribution=risk_distribution
        )

        logger.info(
            "Batch completed: total=%s, successful=%s, failed=%s",
            len(df),
            successful,
            len(validation_errors)
        )

        return BatchPredictionResponse(
            filename=filename,
            summary=summary,
            predictions=predictions,
            validation_errors=validation_errors
        )


batch_service = BatchService(model_loader)
