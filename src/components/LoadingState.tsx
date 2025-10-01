import React from 'react';

const LoadingState: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center py-12">
      <div className="relative">
        <div className="h-24 w-24 rounded-full border-t-4 border-b-4 border-blue-500 animate-spin"></div>
        <div className="absolute inset-0 flex items-center justify-center">
          <svg 
            className="h-12 w-12 text-blue-500" 
            xmlns="http://www.w3.org/2000/svg" 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="2"
            strokeLinecap="round" 
            strokeLinejoin="round"
          >
            <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
          </svg>
        </div>
      </div>
      <div className="mt-6 text-center">
        <h3 className="text-lg font-medium text-gray-900">Processing Your Data</h3>
        <p className="mt-2 text-sm text-gray-500">
          Our ensemble deep learning model is analyzing the ECG patterns. This may take a moment...
        </p>
      </div>
      
      <div className="mt-8 max-w-md text-center">
        <div className="space-y-3">
          <div className="relative pt-1">
            <div className="overflow-hidden h-2 text-xs flex rounded bg-blue-100">
              <div className="animate-pulse w-full h-full bg-blue-500 rounded"></div>
            </div>
          </div>
          
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span>Preprocessing</span>
            <span>Feature Extraction</span>
            <span>Prediction</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoadingState;