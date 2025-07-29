import React from 'react';

const SuplementosPedir = ({ onBack, uid }) => {
  return (
    <div className="max-w-4xl mx-auto p-8 bg-white rounded-xl shadow-lg mt-8 text-center">
      <button
        className="mb-4 px-4 py-2 bg-gray-300 text-gray-800 rounded hover:bg-gray-400 transition"
        onClick={onBack}
      >
        ← Regresar
      </button>
      <h2 className="text-2xl font-bold mb-6">Sección de Suplementos</h2>
      <p>Esta sección está vacía por el momento.</p>
    </div>
  );
};

export default SuplementosPedir; 