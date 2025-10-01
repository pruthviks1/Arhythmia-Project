import React from 'react';
import { Heart } from 'lucide-react';

const Header: React.FC = () => {
  return (
    <header className="bg-white border-b border-gray-200 shadow-sm">
      <div className="container mx-auto px-4 py-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Heart className="text-red-500 h-7 w-7" />
            <div>
              <h1 className="text-xl font-bold text-gray-900">Arrhythmia Detection System</h1>
              <p className="text-sm text-gray-500">AI-powered ECG analysis with deep learning</p>
            </div>
          </div>
          <div className="hidden md:flex items-center space-x-2">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-teal-100 text-teal-800">
              Ensemble DL Model
            </span>
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
              90%+ Accuracy
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;