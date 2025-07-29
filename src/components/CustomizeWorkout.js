import React, { useState } from 'react';

const CustomizeWorkout = ({ onStartCustomRoutine, onNavigate }) => {
  const [selectedMuscles, setSelectedMuscles] = useState([]);
  
  // Lista de músculos disponibles
  const muscleGroups = [
    'Pecho',
    'Espalda', 
    'Pierna',
    'Glúteo',
    'Hombro',
    'Tríceps',
    'Bíceps',
    'Abdominales',
    'Cardio'
  ];

  const handleMuscleSelect = (muscle) => {
    if (selectedMuscles.includes(muscle)) {
      // Si ya está seleccionado, lo removemos
      setSelectedMuscles(selectedMuscles.filter(m => m !== muscle));
    } else {
      // Si no está seleccionado y tenemos menos de 2, lo agregamos
      if (selectedMuscles.length < 2) {
        setSelectedMuscles([...selectedMuscles, muscle]);
      }
    }
  };

  const handleStartWorkout = () => {
    if (selectedMuscles.length === 2) {
      onStartCustomRoutine(selectedMuscles);
    }
  };

  const handleGoBack = () => {
    onNavigate('dashboard');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4">
      <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl p-8 max-w-2xl w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Personalizar Entrenamiento</h1>
          <p className="text-gray-600">Selecciona 2 grupos musculares que quieres entrenar hoy</p>
        </div>

        {/* Contador de selecciones */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center space-x-2 bg-blue-100 text-blue-800 px-4 py-2 rounded-full">
            <span className="font-semibold">{selectedMuscles.length}/2</span>
            <span>músculos seleccionados</span>
          </div>
        </div>

        {/* Grid de músculos */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
          {muscleGroups.map((muscle) => {
            const isSelected = selectedMuscles.includes(muscle);
            const isDisabled = selectedMuscles.length >= 2 && !isSelected;
            
            return (
              <button
                key={muscle}
                onClick={() => handleMuscleSelect(muscle)}
                disabled={isDisabled}
                className={`
                  p-4 rounded-xl border-2 transition-all duration-200 font-semibold text-lg
                  ${isSelected 
                    ? 'bg-blue-500 text-white border-blue-500 shadow-lg transform scale-105' 
                    : isDisabled
                    ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
                    : 'bg-white text-gray-700 border-gray-300 hover:bg-blue-50 hover:border-blue-300 hover:scale-105'
                  }
                `}
              >
                {muscle}
              </button>
            );
          })}
        </div>

        {/* Músculos seleccionados */}
        {selectedMuscles.length > 0 && (
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-800 mb-3">Músculos seleccionados:</h3>
            <div className="flex flex-wrap gap-2">
              {selectedMuscles.map((muscle, index) => (
                <div
                  key={muscle}
                  className="bg-blue-500 text-white px-4 py-2 rounded-full font-medium flex items-center space-x-2"
                >
                  <span>{muscle}</span>
                  <button
                    onClick={() => handleMuscleSelect(muscle)}
                    className="text-white hover:text-red-200 transition-colors"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Botones de acción */}
        <div className="flex flex-col sm:flex-row gap-4">
          <button
            onClick={handleGoBack}
            className="flex-1 bg-gray-500 text-white py-3 px-6 rounded-xl font-semibold hover:bg-gray-600 transition-colors"
          >
            Volver
          </button>
          <button
            onClick={handleStartWorkout}
            disabled={selectedMuscles.length !== 2}
            className={`
              flex-1 py-3 px-6 rounded-xl font-semibold transition-all duration-200
              ${selectedMuscles.length === 2
                ? 'bg-green-500 text-white hover:bg-green-600 transform hover:scale-105'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }
            `}
          >
            Comenzar Entrenamiento
          </button>
        </div>
      </div>
    </div>
  );
};

export default CustomizeWorkout; 