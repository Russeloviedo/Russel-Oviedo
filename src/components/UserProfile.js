import React from 'react';

const UserProfile = ({ userData, onDeleteData, onLogout, onNavigate }) => {

  if (!userData) {
    return (
      <div className="p-6 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-xl shadow-xl max-w-md mx-auto my-8 text-center">
        <div className="text-6xl mb-4">👤</div>
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">No hay datos de perfil</h2>
        <p className="text-gray-600 dark:text-gray-300 mb-6">
          Parece que no tienes datos de perfil guardados. Completa el formulario inicial para crear tu perfil.
        </p>
        
        <div className="space-y-3">
          <button
            onClick={() => window.location.reload()}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors mr-3"
          >
            Ir a RUTINAS
          </button>
          <button
            onClick={() => {
              localStorage.clear();
              window.location.reload();
            }}
            className="bg-red-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-red-700 transition-colors"
          >
            Limpiar Datos
          </button>
        </div>
      </div>
    );
  }

  const getGoalDisplayName = (goal) => {
    const goalNames = {
      'muscle_gain': 'Ganar Masa Muscular',
      'weight_loss': 'Perder Peso',
      'strength': 'Aumentar Fuerza',
      'endurance': 'Mejorar Resistencia',
      'general_fitness': 'Fitness General'
    };
    return goalNames[goal] || goal;
  };

  const getGenderDisplayName = (gender) => {
    return gender === 'male' ? 'Hombre' : gender === 'female' ? 'Mujer' : gender;
  };



  return (
    <div className="p-6 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-xl shadow-xl max-w-md mx-auto my-8">
      <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-6 text-center">Mi Perfil</h2>
      <div className="space-y-4 text-gray-700 dark:text-gray-200 text-lg">
        <div className="flex justify-between items-center border-b pb-2 border-gray-200 dark:border-gray-600">
          <span className="font-semibold">Nombre:</span>
          <span>{userData.firstName} {userData.lastName}</span>
        </div>
        <div className="flex justify-between items-center border-b pb-2 border-gray-200 dark:border-gray-600">
          <span className="font-semibold">Peso:</span>
          <span>{userData.weight} kg</span>
        </div>
        <div className="flex justify-between items-center border-b pb-2 border-gray-200 dark:border-gray-600">
          <span className="font-semibold">Altura:</span>
          <span>{userData.height} cm</span>
        </div>
        <div className="flex justify-between items-center border-b pb-2 border-gray-200 dark:border-gray-600">
          <span className="font-semibold">Edad:</span>
          <span>{userData.age} años</span>
        </div>
        <div className="flex justify-between items-center border-b pb-2 border-gray-200 dark:border-gray-600">
          <span className="font-semibold">Género:</span>
          <span>{getGenderDisplayName(userData.gender)}</span>
        </div>
        <div className="flex justify-between items-center border-b pb-2 border-gray-200 dark:border-gray-600">
          <span className="font-semibold">Objetivo:</span>
          <span>{getGoalDisplayName(userData.goal)}</span>
        </div>
        {userData.bodyType && (
          <div className="flex justify-between items-center pt-4">
            <span className="font-semibold">Complexión:</span>
            <span className="text-blue-600 dark:text-blue-400 font-bold">{userData.bodyType}</span>
          </div>
        )}
      </div>
      <div className="space-y-4 mt-8">
        <button
          onClick={onLogout}
          className="w-full bg-gradient-to-r from-red-500 to-red-600 text-white py-4 rounded-xl hover:from-red-600 hover:to-red-700 transition-all duration-300 font-bold text-lg shadow-lg transform hover:scale-105 flex items-center justify-center space-x-2"
        >
          <span>🚪</span>
          <span>Cerrar Sesión</span>
        </button>
        <button
          onClick={onDeleteData}
          className="w-full bg-gray-600 text-white py-3 rounded-lg hover:bg-gray-700 transition-colors font-semibold text-lg shadow-md transform hover:scale-105"
        >
          Borrar mis datos y reiniciar
        </button>
        <button
          onClick={() => onNavigate('statistics')}
          className="w-full bg-blue-500 text-white py-3 rounded-lg hover:bg-blue-600 transition-colors font-semibold text-lg shadow-md transform hover:scale-105"
        >
          Ver estadísticas
        </button>
      </div>
    </div>
  );
};

export default UserProfile;