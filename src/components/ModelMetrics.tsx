import React from 'react';
import { ModelMetricsType } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import { CheckCircle, Info } from 'lucide-react';

interface ModelMetricsProps {
  metrics: ModelMetricsType;
}

const ModelMetrics: React.FC<ModelMetricsProps> = ({ metrics }) => {
  const { accuracy, precision, recall, f1Score, confusionMatrix } = metrics;
  
  const metricsData = [
    { name: 'Accuracy', value: accuracy },
    { name: 'Precision', value: precision },
    { name: 'Recall', value: recall },
    { name: 'F1 Score', value: f1Score },
  ];
  
  const confusionMatrixData = [
    { name: 'True Positive', value: confusionMatrix.truePositive },
    { name: 'False Positive', value: confusionMatrix.falsePositive },
    { name: 'True Negative', value: confusionMatrix.trueNegative },
    { name: 'False Negative', value: confusionMatrix.falseNegative },
  ];
  
  const getMetricColor = (metric: string) => {
    switch(metric) {
      case 'Accuracy': return '#3b82f6';
      case 'Precision': return '#14b8a6';
      case 'Recall': return '#6366f1';
      case 'F1 Score': return '#8b5cf6';
      case 'True Positive': return '#10b981';
      case 'False Positive': return '#f97316';
      case 'True Negative': return '#22c55e';
      case 'False Negative': return '#ef4444';
      default: return '#6b7280';
    }
  };
  
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-semibold text-gray-800">Model Performance Metrics</h2>
        <p className="mt-1 text-sm text-gray-500">
          Performance metrics of the ensemble deep learning model for arrhythmia detection
        </p>
      </div>
      
      {accuracy >= 0.85 && (
        <div className="bg-green-50 border border-green-200 rounded-md p-4 flex items-start">
          <CheckCircle className="h-5 w-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
          <div>
            <h3 className="text-sm font-medium text-green-800">High Performance Model</h3>
            <p className="mt-1 text-sm text-green-700">
              The model exceeds the required 85% accuracy threshold, achieving {(accuracy * 100).toFixed(1)}% accuracy.
            </p>
          </div>
        </div>
      )}
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-5">
          <h3 className="text-lg font-medium text-gray-800 mb-4">Performance Metrics</h3>
          
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={metricsData}
                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis domain={[0, 1]} tickFormatter={(value) => `${value * 100}%`} />
                <Tooltip formatter={(value) => `${(Number(value) * 100).toFixed(1)}%`} />
                <Legend />
                <Bar dataKey="value" name="Score">
                  {metricsData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={getMetricColor(entry.name)} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          
          <div className="mt-4 grid grid-cols-2 gap-4">
            {metricsData.map(metric => (
              <div key={metric.name} className="bg-gray-50 p-3 rounded-md">
                <div className="text-sm font-medium text-gray-500">{metric.name}</div>
                <div 
                  className="text-xl font-bold"
                  style={{ color: getMetricColor(metric.name) }}
                >
                  {(metric.value * 100).toFixed(1)}%
                </div>
              </div>
            ))}
          </div>
        </div>
        
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-5">
          <h3 className="text-lg font-medium text-gray-800 mb-4">Confusion Matrix</h3>
          
          <div className="grid grid-cols-2 gap-4 mb-6">
            {confusionMatrixData.map(item => (
              <div key={item.name} className="bg-gray-50 p-3 rounded-md">
                <div className="text-sm font-medium text-gray-500">{item.name}</div>
                <div 
                  className="text-xl font-bold"
                  style={{ color: getMetricColor(item.name) }}
                >
                  {item.value}
                </div>
              </div>
            ))}
          </div>
          
          <div className="grid grid-cols-2 gap-2">
            <div className="bg-green-50 border border-green-100 rounded-md p-3">
              <div className="text-sm font-medium text-green-800">True Positive</div>
              <div className="text-xs text-green-600 mt-1">
                Correctly identified arrhythmias
              </div>
            </div>
            
            <div className="bg-orange-50 border border-orange-100 rounded-md p-3">
              <div className="text-sm font-medium text-orange-800">False Positive</div>
              <div className="text-xs text-orange-600 mt-1">
                Normal ECGs incorrectly classified as arrhythmia
              </div>
            </div>
            
            <div className="bg-green-50 border border-green-100 rounded-md p-3">
              <div className="text-sm font-medium text-green-800">True Negative</div>
              <div className="text-xs text-green-600 mt-1">
                Correctly identified normal ECGs
              </div>
            </div>
            
            <div className="bg-red-50 border border-red-100 rounded-md p-3">
              <div className="text-sm font-medium text-red-800">False Negative</div>
              <div className="text-xs text-red-600 mt-1">
                Arrhythmias incorrectly classified as normal
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div className="bg-blue-50 border border-blue-200 rounded-md p-4 flex items-start">
        <Info className="h-5 w-5 text-blue-500 mr-3 mt-0.5 flex-shrink-0" />
        <div>
          <h3 className="text-sm font-medium text-blue-800">About the Ensemble Model</h3>
          <p className="mt-1 text-sm text-blue-700">
            This model combines multiple deep learning approaches including Convolutional Neural Networks 
            (CNNs) and Long Short-Term Memory networks (LSTMs) to analyze ECG patterns. The ensemble 
            technique improves prediction accuracy by leveraging the strengths of different architectures.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ModelMetrics;