import React from 'react';

const LoadingSpinner = () => {
  return (
    <div className="flex justify-center items-center h-screen">
      <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-xl p-8 flex flex-col items-center">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-blue-500 mb-4"></div>
        <p className="text-xl text-gray-700">Cargando...</p>
      </div>
    </div>
  );
};

export default LoadingSpinner;