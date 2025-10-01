import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import Papa from 'papaparse';
import { Upload, FileText, AlertCircle } from 'lucide-react';

interface DataUploaderProps {
  onDataUpload: (data: any) => void;
}

const DataUploader: React.FC<DataUploaderProps> = ({ onDataUpload }) => {
  const [error, setError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  
  const processCSV = (file: File) => {
    setIsProcessing(true);
    setError(null);
    
    Papa.parse(file, {
      complete: (results) => {
        if (results.errors.length > 0) {
          setError('Error parsing CSV file. Please check the format.');
          setIsProcessing(false);
          return;
        }
        
        if (!results.data || results.data.length < 2) {
          setError('The CSV file appears to be empty or has insufficient data.');
          setIsProcessing(false);
          return;
        }
        
        // Validate data format
        const headers = results.data[0];
        if (!headers.includes('Patient_ID') && !headers.some(h => h.includes('ECG'))) {
          setError('CSV format appears incorrect. Ensure it has Patient_ID and ECG columns.');
          setIsProcessing(false);
          return;
        }
        
        onDataUpload(results.data);
        setIsProcessing(false);
      },
      error: (error) => {
        setError(`Error processing file: ${error.message}`);
        setIsProcessing(false);
      }
    });
  };
  
  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return;
    
    const file = acceptedFiles[0];
    if (file.type !== 'text/csv' && !file.name.endsWith('.csv')) {
      setError('Please upload a CSV file.');
      return;
    }
    
    processCSV(file);
  }, []);
  
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv']
    },
    multiple: false
  });
  
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-xl font-semibold text-gray-800">Upload ECG Dataset</h2>
        <p className="mt-1 text-sm text-gray-500">
          Upload your CSV file containing patient ECG data for arrhythmia detection
        </p>
      </div>
      
      <div 
        {...getRootProps()} 
        className={`border-2 border-dashed rounded-lg p-10 text-center cursor-pointer transition-colors duration-200 ${
          isDragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'
        }`}
      >
        <input {...getInputProps()} />
        
        <div className="space-y-3">
          <Upload className="mx-auto h-12 w-12 text-gray-400" />
          <div>
            {isDragActive ? (
              <p className="text-blue-500">Drop the CSV file here...</p>
            ) : (
              <>
                <p className="text-gray-600">Drag and drop a CSV file here, or <span className="text-blue-500">click to browse</span></p>
                <p className="text-sm text-gray-500 mt-1">Only CSV files are supported</p>
              </>
            )}
          </div>
        </div>
      </div>
      
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-md p-4 flex items-start">
          <AlertCircle className="h-5 w-5 text-red-500 mr-3 mt-0.5 flex-shrink-0" />
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}
      
      <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
        <div className="flex">
          <FileText className="h-5 w-5 text-blue-500 mr-3 mt-1 flex-shrink-0" />
          <div>
            <h3 className="text-sm font-medium text-blue-700">Expected CSV Format</h3>
            <p className="mt-1 text-sm text-blue-600">
              Your file should include columns for Patient_ID, ECG measurements (ECG_1, ECG_2, etc.), and RR_interval.
            </p>
            <pre className="mt-2 text-xs text-blue-800 bg-blue-100 p-2 rounded overflow-x-auto">
              Patient_ID,ECG_1,ECG_2,...,ECG_100,RR_interval
            </pre>
          </div>
        </div>
      </div>
      
      {isProcessing && (
        <div className="text-center py-4">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-blue-500 border-t-transparent"></div>
          <p className="mt-2 text-sm text-gray-600">Processing your data...</p>
        </div>
      )}
    </div>
  );
};

export default DataUploader;