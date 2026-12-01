import type {
  CustomerFormValues,
} from '../../schemas/customer.schema'

export const defaultCustomerValues: CustomerFormValues = {
  gender: 'Female',
  SeniorCitizen: 0,
  Partner: 'Yes',
  Dependents: 'No',

  tenure: 24,

  PhoneService: 'Yes',
  MultipleLines: 'No',

  InternetService: 'Fiber optic',
  OnlineSecurity: 'No',
  OnlineBackup: 'Yes',
  DeviceProtection: 'No',
  TechSupport: 'No',
  StreamingTV: 'Yes',
  StreamingMovies: 'Yes',

  Contract: 'Month-to-month',
  PaperlessBilling: 'Yes',
  PaymentMethod: 'Electronic check',

  MonthlyCharges: 85.5,
  TotalCharges: 2052,
}