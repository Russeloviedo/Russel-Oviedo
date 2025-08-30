import React from 'react';

const SuplementosAdmins = ({ onBack }) => {
  return (
    <div className="max-w-3xl mx-auto p-8 bg-white rounded-xl shadow-lg text-center mt-8">
      <button
        className="mb-4 px-4 py-2 bg-gray-300 text-gray-800 rounded hover:bg-gray-400 transition"
        onClick={onBack}
      >
        ← Regresar
      </button>
      <h2 className="text-2xl font-bold mb-4">Tabla de Suplementos (Admins)</h2>
      <p>Aquí se mostrará la tabla de suplementos como la imagen proporcionada.</p>
    </div>
  );
};

export default SuplementosAdmins; 