import React, { useState } from 'react';
import { motivationalQuotes } from '../utils/helpers';

const DashboardWelcomeCard = ({ userName, userData, onStartRoutine, onNavigate }) => {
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

  const [showQuote, setShowQuote] = useState(false);
  const [currentQuote, setCurrentQuote] = useState('');

  const showRandomQuote = () => {
    const randomIndex = Math.floor(Math.random() * motivationalQuotes.length);
    setCurrentQuote(motivationalQuotes[randomIndex]);
    setShowQuote(true);
    setTimeout(() => {
      setShowQuote(false);
    }, 3000); // Mostrar frase por 3 segundos
  };

    return (
    <div className="flex flex-col items-center justify-center max-w-6xl mx-auto my-8 p-6">
      {/* Tarjeta de Bienvenida */}
      <div className="p-8 bg-gradient-to-br from-blue-500/90 to-purple-600/90 backdrop-blur-sm rounded-xl shadow-lg text-white text-center max-w-md relative overflow-hidden">
        <h2 className="text-3xl font-bold mb-3">¡Bienvenido, {userName}!</h2>
        <p className="text-lg mb-4">Tu objetivo: <span className="font-semibold">{userData?.goal ? getGoalDisplayName(userData.goal) : 'No definido'}</span></p>
        <p className="text-base mb-6">Listo para tu entrenamiento de hoy. ¡Vamos a darle con todo!</p>
        <button
          onClick={() => {
            showRandomQuote();
            onStartRoutine();
          }}
          className="bg-white text-blue-600 py-3 px-8 rounded-full font-bold text-lg shadow-md hover:bg-gray-100 transition-colors transform hover:scale-105 mb-4"
        >
          Comenzar Entrenamiento
        </button>
        <button
          onClick={() => onNavigate('customize')}
          className="bg-transparent border-2 border-white text-white py-3 px-8 rounded-full font-bold text-lg shadow-md hover:bg-white hover:text-blue-600 transition-all transform hover:scale-105 mb-4"
        >
          Personalizar Entrenamiento
        </button>
        
        {/* Botón del Corrector de Ejercicios */}
        <button
          onClick={() => window.open('https://correccionposturasgymhunter.web.app/', '_blank')}
          className="bg-gradient-to-r from-orange-500 to-red-500 text-white py-3 px-8 rounded-full font-bold text-lg shadow-md hover:from-orange-600 hover:to-red-600 transition-all transform hover:scale-105 mb-4"
        >
          🎯 Corrector de Posturas
        </button>

      </div>

      {showQuote && (
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-70">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-4 max-w-sm w-full text-center animate-fade-in-out">
            <p className="text-sm italic text-gray-700 dark:text-gray-300">{currentQuote}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardWelcomeCard;