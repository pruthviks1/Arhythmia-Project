import React, { useState } from 'react';
import { Patient } from '../types';
import { Search, User, Heart, HeartPulse } from 'lucide-react';

interface PatientSearchProps {
  patients: Patient[];
  onSearch: (patientId: string) => void;
  searchedPatient: Patient | null;
}

const PatientSearch: React.FC<PatientSearchProps> = ({ 
  patients, 
  onSearch,
  searchedPatient
}) => {
  const [searchInput, setSearchInput] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchInput(value);
    
    if (value.length > 0) {
      const filteredSuggestions = patients
        .map(p => p.id)
        .filter(id => id.toLowerCase().includes(value.toLowerCase()))
        .slice(0, 5);
      setSuggestions(filteredSuggestions);
    } else {
      setSuggestions([]);
    }
  };
  
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      onSearch(searchInput);
      setSuggestions([]);
    }
  };
  
  const selectSuggestion = (suggestion: string) => {
    setSearchInput(suggestion);
    onSearch(suggestion);
    setSuggestions([]);
  };
  
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium text-gray-800">Search Patient</h3>
        <p className="mt-1 text-sm text-gray-500">
          Find a specific patient by ID to view their arrhythmia prediction
        </p>
      </div>
      
      <div className="relative">
        <form onSubmit={handleSearchSubmit} className="flex">
          <div className="relative flex-grow">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              value={searchInput}
              onChange={handleSearchChange}
              className="block w-full pl-10 pr-12 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              placeholder="Enter patient ID (e.g. P0001)"
            />
          </div>
          <button
            type="submit"
            className="ml-3 inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            Search
          </button>
        </form>
        
        {suggestions.length > 0 && (
          <div className="absolute z-10 mt-1 w-full bg-white shadow-lg rounded-md">
            <ul className="max-h-60 rounded-md py-1 text-base ring-1 ring-black ring-opacity-5 overflow-auto focus:outline-none sm:text-sm">
              {suggestions.map((suggestion) => (
                <li
                  key={suggestion}
                  onClick={() => selectSuggestion(suggestion)}
                  className="cursor-pointer hover:bg-gray-50 py-2 px-3 flex items-center"
                >
                  <User className="h-4 w-4 text-gray-400 mr-2" />
                  {suggestion}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      
      {searchedPatient && (
        <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
          <div className="px-4 py-5 sm:px-6 bg-gray-50 border-b border-gray-200">
            <div className="flex items-center">
              <User className="h-5 w-5 text-gray-400 mr-2" />
              <h3 className="text-lg leading-6 font-medium text-gray-900">
                Patient {searchedPatient.id}
              </h3>
            </div>
          </div>
          <div className="px-4 py-5 sm:px-6">
            <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-gray-500">Prediction</dt>
                <dd className="mt-1 flex items-center">
                  {searchedPatient.prediction === 'Arrhythmia' ? (
                    <>
                      <HeartPulse className="h-5 w-5 text-red-500 mr-1" />
                      <span className="text-red-600 font-medium">Arrhythmia Detected</span>
                    </>
                  ) : (
                    <>
                      <Heart className="h-5 w-5 text-green-500 mr-1" />
                      <span className="text-green-600 font-medium">Normal</span>
                    </>
                  )}
                </dd>
              </div>
              
              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-gray-500">Confidence</dt>
                <dd className="mt-1 text-sm text-gray-900">
                  <div className="w-full bg-gray-200 rounded-full h-2.5">
                    <div 
                      className={`h-2.5 rounded-full ${
                        searchedPatient.prediction === 'Arrhythmia' ? 'bg-red-500' : 'bg-green-500'
                      }`}
                      style={{ width: `${searchedPatient.confidence * 100}%` }}
                    ></div>
                  </div>
                  <span className="text-xs mt-1 inline-block">
                    {Math.round(searchedPatient.confidence * 100)}% confidence
                  </span>
                </dd>
              </div>
              
              <div className="sm:col-span-2">
                <dt className="text-sm font-medium text-gray-500">ECG Data Preview</dt>
                <dd className="mt-1">
                  <div className="bg-gray-50 p-3 rounded-md overflow-x-auto">
                    <div className="flex space-x-1 h-24">
                      {searchedPatient.ecgData.slice(0, 30).map((value, index) => (
                        <div 
                          key={index} 
                          className="w-2 bg-blue-500 rounded-sm"
                          style={{ 
                            height: `${Math.abs(value * 10)}%`,
                            maxHeight: '100%',
                            marginTop: value < 0 ? `${Math.abs(value * 10)}%` : '50%'
                          }}
                        ></div>
                      ))}
                    </div>
                    <div className="text-xs text-gray-500 mt-1 text-center">
                      ECG waveform preview (first 30 samples)
                    </div>
                  </div>
                </dd>
              </div>
            </dl>
          </div>
        </div>
      )}
    </div>
  );
};

export default PatientSearch;