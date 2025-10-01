import React, { useState } from 'react';
import { Patient } from '../types';
import { HeartPulse, Heart } from 'lucide-react';

interface ResultsDisplayProps {
  patients: Patient[];
}

const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ patients }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState<'id' | 'prediction' | 'confidence'>('id');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  
  const patientsPerPage = 10;
  
  const sortedPatients = [...patients].sort((a, b) => {
    if (sortBy === 'id') {
      return sortOrder === 'asc'
        ? a.id.localeCompare(b.id)
        : b.id.localeCompare(a.id);
    } else if (sortBy === 'prediction') {
      return sortOrder === 'asc'
        ? a.prediction.localeCompare(b.prediction)
        : b.prediction.localeCompare(a.prediction);
    } else {
      return sortOrder === 'asc'
        ? a.confidence - b.confidence
        : b.confidence - a.confidence;
    }
  });
  
  const totalPages = Math.ceil(sortedPatients.length / patientsPerPage);
  const currentPatients = sortedPatients.slice(
    (currentPage - 1) * patientsPerPage,
    currentPage * patientsPerPage
  );
  
  const toggleSort = (column: 'id' | 'prediction' | 'confidence') => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortOrder('asc');
    }
  };
  
  const getSortIcon = (column: 'id' | 'prediction' | 'confidence') => {
    if (sortBy !== column) return null;
    
    return sortOrder === 'asc' ? '↑' : '↓';
  };
  
  const arrhythmiaCount = patients.filter(p => p.prediction === 'Arrhythmia').length;
  const normalCount = patients.filter(p => p.prediction === 'Normal').length;
  
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h2 className="text-xl font-semibold text-gray-800">Analysis Results</h2>
        
        <div className="flex flex-wrap gap-3">
          <div className="inline-flex items-center px-4 py-2 rounded-md bg-red-50 text-red-700">
            <HeartPulse className="h-5 w-5 mr-2" />
            <span className="font-semibold">{arrhythmiaCount}</span>
            <span className="ml-1">Arrhythmia</span>
          </div>
          
          <div className="inline-flex items-center px-4 py-2 rounded-md bg-green-50 text-green-700">
            <Heart className="h-5 w-5 mr-2" />
            <span className="font-semibold">{normalCount}</span>
            <span className="ml-1">Normal</span>
          </div>
        </div>
      </div>
      
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white divide-y divide-gray-200 shadow-sm rounded-lg">
          <thead className="bg-gray-50">
            <tr>
              <th 
                scope="col" 
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                onClick={() => toggleSort('id')}
              >
                Patient ID {getSortIcon('id')}
              </th>
              <th 
                scope="col" 
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                onClick={() => toggleSort('prediction')}
              >
                Prediction {getSortIcon('prediction')}
              </th>
              <th 
                scope="col" 
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                onClick={() => toggleSort('confidence')}
              >
                Confidence {getSortIcon('confidence')}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {currentPatients.map((patient) => (
              <tr 
                key={patient.id}
                className="hover:bg-gray-50 transition-colors duration-150"
              >
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {patient.id}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  <span 
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      patient.prediction === 'Arrhythmia' 
                        ? 'bg-red-100 text-red-800' 
                        : 'bg-green-100 text-green-800'
                    }`}
                  >
                    {patient.prediction === 'Arrhythmia' 
                      ? <HeartPulse className="h-3 w-3 mr-1" /> 
                      : <Heart className="h-3 w-3 mr-1" />
                    }
                    {patient.prediction}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  <div className="w-full bg-gray-200 rounded-full h-2.5 max-w-[150px]">
                    <div 
                      className={`h-2.5 rounded-full ${
                        patient.prediction === 'Arrhythmia' ? 'bg-red-500' : 'bg-green-500'
                      }`}
                      style={{ width: `${patient.confidence * 100}%` }}
                    ></div>
                  </div>
                  <span className="text-xs ml-2">{Math.round(patient.confidence * 100)}%</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center mt-6">
          <nav className="inline-flex rounded-md shadow">
            <button
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="px-3 py-1 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={`px-3 py-1 border border-gray-300 text-sm font-medium ${
                  currentPage === page
                    ? 'bg-blue-50 text-blue-600 border-blue-500 z-10'
                    : 'bg-white text-gray-500 hover:bg-gray-50'
                }`}
              >
                {page}
              </button>
            ))}
            <button
              onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              className="px-3 py-1 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </nav>
        </div>
      )}
    </div>
  );
};

export default ResultsDisplay;