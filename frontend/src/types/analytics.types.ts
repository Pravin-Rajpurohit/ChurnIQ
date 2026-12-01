export interface ModelMetrics {
  Model: string
  Threshold: number
  Accuracy: number
  Precision: number
  Recall: number
  'F1 Score': number
  'ROC-AUC': number
  'Average Precision': number
  brier_score: number
  log_loss: number
  brier_skill_score: number
  expected_calibration_error: number
  confusion_matrix: number[][]
}

export interface ModelMetadata {
  model_name: string
  model_version: string
  classification_threshold: number
  positive_class: number
  negative_class: number
  target_name: string
  original_feature_count: number
  transformed_feature_count: number
  training_samples: number
  testing_samples: number
  calibration_method: string
  created_at: string
  library_versions: Record<string, string>
}

export interface FeatureSchema {
  required_features: string[]
  numerical_features: string[]
  categorical_features: string[]
  data_types: Record<string, string>
  allowed_categories: Record<string, (string | number)[]>
}

// Generic CSV analytics response
export interface AnalyticsTableResponse<T> {
  source: string
  total_records: number
  columns: string[]
  records: T[]
}

// Feature importance
export interface FeatureImportanceRecord {
  Feature: string
  Importance: number
  'Cumulative Importance': number
}

// SHAP importance
export interface ShapImportanceRecord {
  Feature: string
  'Mean Absolute SHAP': number
}

// Importance comparison
export interface ImportanceComparisonRecord {
  Feature: string
  Importance: number
  'Mean Absolute SHAP': number
  'Gain Rank': number
  'SHAP Rank': number
}

export type FeatureImportanceResponse =
  AnalyticsTableResponse<FeatureImportanceRecord>

export type ShapImportanceResponse =
  AnalyticsTableResponse<ShapImportanceRecord>

export type ImportanceComparisonResponse =
  AnalyticsTableResponse<ImportanceComparisonRecord>