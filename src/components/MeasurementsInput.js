import React, { useState } from 'react';

const MeasurementsInput = ({ onSaveMeasurements, onShowHistory }) => {
  const [measurements, setMeasurements] = useState({
    weight: '',
    bodyFat: '',
    muscleMass: '',
    abdomen: '',
    glute: '',
    arm: '',
    leg: '',
    calf: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setMeasurements({ ...measurements, [name]: value });
  };

  const handleSave = () => {
    onSaveMeasurements({ ...measurements, date: new Date().toISOString() });
    // Opcional: limpiar el formulario después de guardar
    setMeasurements({
      weight: '', bodyFat: '', muscleMass: '', abdomen: '',
      glute: '', arm: '', leg: '', calf: '',
    });
  };

  return (
    <div className="p-6 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-xl shadow-xl max-w-md mx-auto my-8">
      <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-6 text-center">Mis Medidas</h2>
      <div className="space-y-4">
        <input type="number" name="weight" placeholder="Peso (kg)" value={measurements.weight} onChange={handleChange} className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition dark:text-white" />
        <input type="number" name="bodyFat" placeholder="% Grasa Corporal" value={measurements.bodyFat} onChange={handleChange} className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition dark:text-white" />
        <input type="number" name="muscleMass" placeholder="% Masa Muscular" value={measurements.muscleMass} onChange={handleChange} className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition dark:text-white" />
        <input type="number" name="abdomen" placeholder="Abdomen (cm)" value={measurements.abdomen} onChange={handleChange} className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition dark:text-white" />
        <input type="number" name="glute" placeholder="Glúteo (cm)" value={measurements.glute} onChange={handleChange} className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition dark:text-white" />
        <input type="number" name="arm" placeholder="Brazo (cm)" value={measurements.arm} onChange={handleChange} className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition dark:text-white" />
        <input type="number" name="leg" placeholder="Pierna (cm)" value={measurements.leg} onChange={handleChange} className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition dark:text-white" />
        <input type="number" name="calf" placeholder="Pantorrilla (cm)" value={measurements.calf} onChange={handleChange} className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition dark:text-white" />
        
        <button
          onClick={handleSave}
          className="w-full mt-6 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors font-semibold text-lg shadow-md"
        >
          Guardar Medidas
        </button>
        <button
          onClick={onShowHistory}
          className="w-full mt-3 bg-gray-600 text-white py-3 rounded-lg hover:bg-gray-700 transition-colors font-semibold text-lg shadow-md"
        >
          Ver Mis Datos
        </button>
      </div>
    </div>
  );
};

export default MeasurementsInput;