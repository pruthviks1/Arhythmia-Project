export interface Patient {
  id: string;
  ecgData: number[];
  rrInterval: number;
  prediction: 'Normal' | 'Arrhythmia';
  confidence: number;
}

export interface ConfusionMatrix {
  truePositive: number;
  falsePositive: number;
  trueNegative: number;
  falseNegative: number;
}

export interface ModelMetricsType {
  accuracy: number;
  precision: number;
  recall: number;
  f1Score: number;
  confusionMatrix: ConfusionMatrix;
}