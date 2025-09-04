import React, { useState, useEffect } from 'react';

const RoutineHistory = ({ history, onGoHome }) => {
  // Navegación a RUTINAS
  const goToHome = () => {
    if (onGoHome) {
      onGoHome();
    } else {
      window.location.reload();
    }
  };
  const [currentChartIndex, setCurrentChartIndex] = useState(0);
  const [chartData, setChartData] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    console.log('RoutineHistory - history prop:', history);
    console.log('RoutineHistory - history length:', history?.length);
    console.log('RoutineHistory - history type:', typeof history);
    console.log('RoutineHistory - history is array:', Array.isArray(history));
    
    if (history && Array.isArray(history) && history.length > 0) {
      const processedData = history.map((entry, index) => {
        console.log('Processing entry:', entry);
        
        const date = new Date(entry.date);
        const muscleScores = entry.muscleScores || [];
        
        return {
          id: index,
          date: date.toLocaleDateString(),
          overallScore: entry.overallScore || 0,
          muscleScores: muscleScores,
          routine: entry.routine || [],
          fullDate: date
        };
      }).sort((a, b) => b.fullDate - a.fullDate); // Ordenar por fecha más reciente

      console.log('Processed data:', processedData);
      setChartData(processedData);
      setIsLoaded(true);
    } else {
      console.log('No history data available or invalid format');
      setChartData([]);
      setIsLoaded(true);
    }
  }, [history]);

  const nextChart = () => {
    if (currentChartIndex < chartData.length - 1) {
      setCurrentChartIndex(currentChartIndex + 1);
    }
  };

  const prevChart = () => {
    if (currentChartIndex > 0) {
      setCurrentChartIndex(currentChartIndex - 1);
    }
  };

  const goToChart = (index) => {
    setCurrentChartIndex(index);
  };

  const renderProgressBar = (percentage, color = 'blue') => {
    const colorClasses = {
      blue: 'bg-blue-500',
      green: 'bg-green-500',
      purple: 'bg-purple-500',
      orange: 'bg-orange-500',
      red: 'bg-red-500'
    };

    return (
      <div className="w-full bg-gray-200 rounded-full h-3 mb-2">
        <div 
          className={`${colorClasses[color]} h-3 rounded-full`}
          style={{ width: `${percentage}%` }}
        ></div>
      </div>
    );
  };

  const renderRadialProgress = (percentage, size = 'md') => {
    const sizeClasses = {
      sm: 'w-16 h-16',
      md: 'w-24 h-24',
      lg: 'w-32 h-32'
    };

    const strokeWidth = size === 'lg' ? 8 : 4;
    const radius = size === 'lg' ? 56 : size === 'md' ? 40 : 28;
    const circumference = 2 * Math.PI * radius;
    const strokeDasharray = circumference;
    const strokeDashoffset = circumference - (percentage / 100) * circumference;

    return (
      <div className={`${sizeClasses[size]} relative`}>
        <svg className="w-full h-full transform -rotate-90">
          <circle
            cx="50%"
            cy="50%"
            r={radius}
            stroke="currentColor"
            strokeWidth={strokeWidth}
            fill="transparent"
            className="text-gray-200"
          />
          <circle
            cx="50%"
            cy="50%"
            r={radius}
            stroke="currentColor"
            strokeWidth={strokeWidth}
            fill="transparent"
            strokeDasharray={strokeDasharray}
            strokeDashoffset={strokeDashoffset}
            className="text-blue-500"
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-sm font-bold text-gray-700">{percentage}%</span>
        </div>
      </div>
    );
  };

  const renderMuscleGroupChart = (muscleScores) => {
    
    return (
      <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
        <h4 className="text-lg font-semibold text-gray-800 mb-4 text-center">Calificación por Grupo Muscular</h4>
        <div className="space-y-4">
          {muscleScores.map((muscle, index) => (
            <div key={index} className="flex items-center space-x-4">
              <div className="flex-1">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm font-medium text-gray-700">{muscle.muscle}</span>
                  <span className="text-sm font-bold text-gray-800">{muscle.score}%</span>
                </div>
                {renderProgressBar(muscle.score, ['blue', 'green', 'purple', 'orange', 'red', 'pink'][index % 6])}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderExerciseDetails = (routine) => {
    return (
      <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
        <h4 className="text-lg font-semibold text-gray-800 mb-4 text-center">Detalles de Ejercicios</h4>
        <div className="space-y-4 max-h-64 overflow-y-auto">
          {routine.map((group, gIndex) => (
            <div key={gIndex} className="border-l-4 border-blue-500 pl-4">
              <h5 className="font-semibold text-gray-800 mb-2">{group.muscle}</h5>
              <div className="space-y-2">
                {group.exercises.map((exercise, eIndex) => (
                  <div key={eIndex} className="bg-gray-50 p-3 rounded">
                    <p className="text-sm font-medium text-gray-700">{exercise.name}</p>
                    <div className="flex justify-between text-xs text-gray-600 mt-1">
                      <span>Sugerido: {exercise.suggestedSets}×{exercise.suggestedReps}</span>
                      <span>Realizado: {exercise.actualSets}×{exercise.actualReps}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  if (!isLoaded) {
    return (
      <div className="p-6 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-xl shadow-xl max-w-4xl mx-auto my-8">
        <div className="text-center py-16">
          <div className="w-8 h-8 mx-auto mb-4 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-600 dark:text-gray-300">Cargando historial...</p>
        </div>
      </div>
    );
  }

  // Cambiar la condición para mostrar historial vacío
  if (!history || !Array.isArray(history) || history.length === 0) {
    

    
    return (
      <div className="p-6 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-xl shadow-xl max-w-4xl mx-auto my-8">
        {/* Botón de completar arriba */}
        <div className="flex justify-end mb-4">
          <button
            onClick={goToHome}
            className="bg-green-600 text-white px-6 py-2 rounded-lg font-semibold shadow-md hover:bg-green-700 transition-colors"
          >
            Completar
          </button>
        </div>
        <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-6 text-center">Historial de Rutinas</h2>
        <div className="text-center py-16">
          <div className="w-24 h-24 mx-auto mb-6 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center">
            <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <p className="text-gray-600 dark:text-gray-300 text-lg">Aún no tienes rutinas completadas</p>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-2">¡Es hora de empezar tu entrenamiento!</p>
          
          {/* Información de depuración */}

        </div>
      </div>
    );
  }

  const currentEntry = chartData[currentChartIndex];

  if (!currentEntry) {
    return (
      <div className="p-6 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-xl shadow-xl max-w-4xl mx-auto my-8">
        <div className="text-center py-16">
          <p className="text-gray-600 dark:text-gray-300">No hay datos disponibles</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-xl shadow-xl max-w-6xl mx-auto my-8">
      <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-6 text-center">Historial de Rutinas</h2>
      
      {/* Indicador de progreso */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm text-gray-600 dark:text-gray-300">
            Entrenamiento {currentChartIndex + 1} de {chartData.length}
          </span>
          <span className="text-sm text-gray-600 dark:text-gray-300">
            {Math.round(((currentChartIndex + 1) / chartData.length) * 100)}% del historial
          </span>
        </div>
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
          <div 
            className="bg-blue-600 h-2 rounded-full"
            style={{ width: `${((currentChartIndex + 1) / chartData.length) * 100}%` }}
          ></div>
        </div>
      </div>

      {/* Carrusel de gráficas */}
      <div className="relative">
        {/* Botones de navegación */}
        <button
          onClick={prevChart}
          disabled={currentChartIndex === 0}
          className="absolute left-0 top-1/2 transform -translate-y-1/2 z-10 bg-blue-600 text-white p-3 rounded-full shadow-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          ←
        </button>
        
        <button
          onClick={nextChart}
          disabled={currentChartIndex === chartData.length - 1}
          className="absolute right-0 top-1/2 transform -translate-y-1/2 z-10 bg-blue-600 text-white p-3 rounded-full shadow-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          →
        </button>

        {/* Contenido del carrusel */}
        <div className="mx-12">
          {/* Header con fecha y score general */}
          <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg p-6 text-white mb-6">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-2xl font-bold mb-2">Entrenamiento del {currentEntry.date}</h3>
                <p className="text-blue-100">¡Excelente trabajo!</p>
              </div>
              <div className="text-center">
                {renderRadialProgress(currentEntry.overallScore, 'lg')}
                <p className="text-sm mt-2 text-blue-100">Calificación General</p>
              </div>
            </div>
          </div>

          {/* Gráficas y detalles */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Gráfica de grupos musculares */}
            {renderMuscleGroupChart(currentEntry.muscleScores)}
            
            {/* Detalles de ejercicios */}
            {renderExerciseDetails(currentEntry.routine)}
          </div>
        </div>
      </div>

      {/* Indicadores de navegación */}
      <div className="flex justify-center mt-8 space-x-2">
        {chartData.map((_, index) => (
          <button
            key={index}
            onClick={() => goToChart(index)}
            className={`w-3 h-3 rounded-full ${
              index === currentChartIndex 
                ? 'bg-blue-600' 
                : 'bg-gray-300 dark:bg-gray-600 hover:bg-gray-400 dark:hover:bg-gray-500'
            }`}
          />
        ))}
      </div>

      {/* Estadísticas generales */}
      <div className="mt-8 bg-gray-50 dark:bg-gray-700 rounded-lg p-6">
        <h4 className="text-lg font-semibold text-gray-800 dark:text-white mb-4 text-center">Estadísticas Generales</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{chartData.length}</div>
            <div className="text-sm text-gray-600 dark:text-gray-300">Entrenamientos</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {Math.round(chartData.reduce((sum, entry) => sum + entry.overallScore, 0) / chartData.length)}%
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-300">Promedio</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">
              {Math.max(...chartData.map(entry => entry.overallScore))}%
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-300">Mejor Score</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-orange-600">
              {new Date(Math.max(...chartData.map(entry => entry.fullDate))).toLocaleDateString()}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-300">Último Entreno</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoutineHistory;