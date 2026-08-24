import React from 'react';

export default function LoadingState({ message = 'Processing...' }) {
  return (
    <div className="flex flex-col items-center justify-center p-8 bg-white border border-gray-100 rounded-2xl shadow-sm text-center">
      <div className="relative flex items-center justify-center mb-4">
        {/* Outer Ring */}
        <div className="w-14 h-14 border-4 border-primary-100 rounded-full animate-pulse"></div>
        {/* Spinner Ring */}
        <div className="absolute w-14 h-14 border-4 border-t-primary-600 border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin"></div>
      </div>
      <p className="text-gray-600 font-medium text-lg animate-pulse">{message}</p>
      <p className="text-xs text-gray-400 mt-2">This may take a moment depending on the file size...</p>
    </div>
  );
}
