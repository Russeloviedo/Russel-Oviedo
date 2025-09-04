import React from 'react';

const RoutinesPage = ({ onNavigate, onStartRoutine, userData, currentUserId }) => {
  const handleStartRoutine = () => {
    if (onStartRoutine) {
      onStartRoutine();
    }
  };

  const handleCustomizeWorkout = () => {
    onNavigate('customize');
  };

  const handlePostureCorrector = () => {
    // Función para el corrector de posturas (puedes implementar la funcionalidad que necesites)
    console.log('Corrector de posturas activado');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      {/* Fondo con formas geométricas suaves */}
      <div className="fixed inset-0 bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        {/* Formas geométricas difusas */}
        <div className="absolute top-20 left-10 w-32 h-32 bg-green-200 rounded-full blur-3xl opacity-30"></div>
        <div className="absolute bottom-20 right-10 w-40 h-40 bg-blue-200 rounded-full blur-3xl opacity-30"></div>
        <div className="absolute top-1/2 left-1/4 w-24 h-24 bg-purple-200 rounded-full blur-2xl opacity-40"></div>
        
        {/* Texto "Gym" difuso en el fondo */}
        <div className="absolute inset-0 flex items-center justify-center">
          <h1 className="text-9xl font-black text-white/10 select-none">Gym</h1>
        </div>
      </div>

      {/* Tarjeta principal */}
      <div className="relative z-10 max-w-2xl w-full">
        <div className="bg-gradient-to-b from-purple-500 to-orange-500 rounded-3xl p-8 shadow-2xl border border-white/20">
          
          {/* Mensaje de bienvenida */}
          <div className="text-center mb-8">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              ¡Bienvenido, {userData?.firstName || `Empleado ${currentUserId}`}!
            </h2>
            <p className="text-xl text-white/90 mb-2">
              Tu objetivo: {userData?.goal === 'muscle_gain' ? 'Ganar Masa Muscular' : 
                           userData?.goal === 'weight_loss' ? 'Perder Peso' : 
                           userData?.goal === 'strength' ? 'Ganar Fuerza' : 
                           userData?.goal === 'endurance' ? 'Mejorar Resistencia' : 'Fitness General'}
            </p>
            <p className="text-lg text-white/80">
              Listo para tu entrenamiento de hoy. ¡Vamos a darle con todo!
            </p>
          </div>

          {/* Botones de acción */}
          <div className="space-y-6">
            {/* Botón Comenzar Entrenamiento */}
            <button
              onClick={handleStartRoutine}
              className="w-full py-4 px-8 bg-white text-blue-600 rounded-2xl font-bold text-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 active:scale-95"
            >
              💪 Comenzar Entrenamiento
            </button>

            {/* Botón Personalizar Entrenamiento */}
            <button
              onClick={handleCustomizeWorkout}
              className="w-full py-4 px-8 bg-blue-600 text-white rounded-2xl font-bold text-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 active:scale-95"
            >
              🎯 Personalizar Entrenamiento
            </button>

            {/* Botón Corrector de Posturas */}
            <button
              onClick={handlePostureCorrector}
              className="w-full py-4 px-8 bg-orange-500 text-white rounded-2xl font-bold text-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 active:scale-95 flex items-center justify-center space-x-2"
            >
              <span>👤↗️</span>
              <span>Corrector de Posturas</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoutinesPage;

