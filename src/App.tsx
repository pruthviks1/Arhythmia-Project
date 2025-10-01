import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import DataUploader from './components/DataUploader';
import ResultsDisplay from './components/ResultsDisplay';
import PatientSearch from './components/PatientSearch';
import ModelMetrics from './components/ModelMetrics';
import LoadingState from './components/LoadingState';
import { Patient, ModelMetricsType } from './types';

function App() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [searchedPatient, setSearchedPatient] = useState<Patient | null>(null);
  const [loading, setLoading] = useState(false);
  const [modelMetrics, setModelMetrics] = useState<ModelMetricsType | null>(null);
  const [activeTab, setActiveTab] = useState('upload');

  const handleDataUpload = (data: any) => {
    setLoading(true);
    // In a real app, send to backend for processing
    // For demo, simulate a network request
    setTimeout(() => {
      const mockPatients = processMockResults(data);
      setPatients(mockPatients);
      
      const mockMetrics = {
        accuracy: 0.92,
        precision: 0.94,
        recall: 0.89,
        f1Score: 0.91,
        confusionMatrix: {
          truePositive: 45,
          falsePositive: 3,
          trueNegative: 47,
          falseNegative: 5
        }
      };
      setModelMetrics(mockMetrics);
      setLoading(false);
      setActiveTab('results');
    }, 2000);
  };

  const handlePatientSearch = (patientId: string) => {
    const patient = patients.find(p => p.id === patientId);
    setSearchedPatient(patient || null);
  };

  // This is a mock function to simulate backend processing
  // In the real app, this would come from the backend API
  const processMockResults = (data: any): Patient[] => {
    // Extract headers and data rows
    const headers = data[0];
    const rows = data.slice(1);
    
    // Convert to patient objects
    return rows.map((row: any, index: number) => {
      const hasArrhythmia = Math.random() > 0.5; // Random for demonstration
      return {
        id: row[0] || `P${String(index+1).padStart(4, '0')}`,
        ecgData: row.slice(1, -1).map(Number),
        rrInterval: Number(row[row.length - 1]),
        prediction: hasArrhythmia ? 'Arrhythmia' : 'Normal',
        confidence: Math.round(Math.random() * 30 + 70) / 100 // Random 0.7-1.0
      };
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="mb-6 border-b border-gray-200">
            <nav className="flex space-x-8">
              <button
                onClick={() => setActiveTab('upload')}
                className={`pb-4 px-1 font-medium text-sm ${activeTab === 'upload' 
                  ? 'border-b-2 border-blue-500 text-blue-600' 
                  : 'text-gray-500 hover:text-gray-700'}`}
                aria-current={activeTab === 'upload' ? 'page' : undefined}
              >
                Upload Dataset
              </button>
              <button
                onClick={() => setActiveTab('results')}
                className={`pb-4 px-1 font-medium text-sm ${activeTab === 'results' 
                  ? 'border-b-2 border-blue-500 text-blue-600' 
                  : 'text-gray-500 hover:text-gray-700'}`}
                disabled={patients.length === 0}
                aria-current={activeTab === 'results' ? 'page' : undefined}
              >
                Results
              </button>
              <button
                onClick={() => setActiveTab('metrics')}
                className={`pb-4 px-1 font-medium text-sm ${activeTab === 'metrics' 
                  ? 'border-b-2 border-blue-500 text-blue-600' 
                  : 'text-gray-500 hover:text-gray-700'}`}
                disabled={!modelMetrics}
                aria-current={activeTab === 'metrics' ? 'page' : undefined}
              >
                Model Metrics
              </button>
            </nav>
          </div>

          {loading ? (
            <LoadingState />
          ) : (
            <>
              {activeTab === 'upload' && (
                <DataUploader onDataUpload={handleDataUpload} />
              )}
              
              {activeTab === 'results' && patients.length > 0 && (
                <div className="space-y-8">
                  <PatientSearch 
                    patients={patients} 
                    onSearch={handlePatientSearch} 
                    searchedPatient={searchedPatient}
                  />
                  <ResultsDisplay patients={patients} />
                </div>
              )}
              
              {activeTab === 'metrics' && modelMetrics && (
                <ModelMetrics metrics={modelMetrics} />
              )}
            </>
          )}
        </div>
      </main>
      
      <footer className="bg-white border-t border-gray-200 py-4">
        <div className="container mx-auto px-4 text-center text-gray-500 text-sm">
          © {new Date().getFullYear()} Arrhythmia Detection System • Powered by Deep Learning
        </div>
      </footer>
    </div>
  );
}

export default App;