import React, { useState, useEffect } from 'react';
import { motivationalQuotes } from '../utils/helpers';

const MotivationalQuoteDisplay = ({ onClose }) => {
  const [quote, setQuote] = useState('');

  useEffect(() => {
    const randomIndex = Math.floor(Math.random() * motivationalQuotes.length);
    setQuote(motivationalQuotes[randomIndex]);
  }, []);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
      <div className="bg-white/95 dark:bg-gray-800/95 backdrop-blur-sm rounded-xl shadow-2xl p-8 max-w-md w-full text-center transform transition-all scale-100 opacity-100">
        <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">¡Felicidades!</h3>
        <p className="text-xl italic text-gray-700 dark:text-gray-300 mb-6">"{quote}"</p>
        <button
          onClick={onClose}
          className="bg-blue-600 text-white py-2 px-6 rounded-lg hover:bg-blue-700 transition-colors font-semibold"
        >
          Cerrar
        </button>
      </div>
    </div>
  );
};

export default MotivationalQuoteDisplay;