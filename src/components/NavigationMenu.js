import React from 'react';

const NavigationMenu = ({ currentPage, onNavigate }) => {
  const navItems = [
    { 
      name: 'Inicio', 
      page: 'dashboard',
      icon: '🏠',
      gradient: 'from-green-500 to-emerald-500'
    },
    { 
      name: 'Historial', 
      page: 'history',
      icon: '📊',
      gradient: 'from-purple-500 to-pink-500'
    },
    { 
      name: 'Mis Medidas', 
      page: 'measurements',
      icon: '📏',
      gradient: 'from-orange-500 to-red-500'
    },
    { 
      name: 'Diario de Alimentos', 
      page: 'foodDiary',
      icon: '🍎',
      gradient: 'from-indigo-500 to-purple-500'
    },
    {
      name: 'Suplementos',
      page: 'suplementos',
      icon: '💊',
      gradient: 'from-yellow-400 to-orange-500'
    },
    { 
      name: 'Mi Perfil', 
      page: 'profile',
      icon: '👤',
      gradient: 'from-gray-500 to-gray-700'
    },
  ];

  // Ocultar el menú en la página de Agendar Citas o Login
  if (currentPage === 'schedule') {
    return null;
  }

  // Ocultar visualmente y funcionalmente en login
  const isLogin = currentPage === 'login';

  return (
    <nav
      className={`w-full bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl shadow-2xl p-2 flex justify-around items-center fixed bottom-0 left-0 z-20 border-t-2 border-gray-200/30 dark:border-gray-700/30 transition-all duration-300 ${isLogin ? 'opacity-0 pointer-events-none select-none' : ''}`}
    >
      {navItems.map((item) => {
        const isActive = currentPage === item.page;
        // Si el botón es 'Suplementos', redirige a la URL externa
        if (item.page === 'suplementos') {
          return (
            <button
              key={item.page}
              onClick={() => window.open('https://suplementoshunter.web.app/', '_blank')}
              className={`flex flex-col items-center p-2 rounded-xl transition-all duration-300 transform hover:scale-110 ${
                isActive
                  ? `bg-gradient-to-r ${item.gradient} text-white shadow-lg shadow-blue-500/25`
                  : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100/80 dark:hover:bg-gray-800/80'
              }`}
            >
              {/* Icono con animación */}
              <div className={`text-xl mb-1 transition-all duration-300 ${
                isActive ? 'animate-bounce' : 'hover:scale-110'
              }`}>
                {item.icon}
              </div>
              {/* Texto del botón */}
              <span className={`text-xs font-semibold transition-all duration-300 ${
                isActive ? 'text-white' : 'text-gray-700 dark:text-gray-300'
              }`}>
                {item.name}
              </span>
              {/* Indicador de actividad */}
              {isActive && (
                <div className={`absolute -top-1 w-2 h-2 rounded-full bg-gradient-to-r ${item.gradient} animate-pulse`}></div>
              )}
            </button>
          );
        }
        return (
          <button
            key={item.page}
            onClick={() => onNavigate(item.page)}
            className={`flex flex-col items-center p-2 rounded-xl transition-all duration-300 transform hover:scale-110 ${
              isActive
                ? `bg-gradient-to-r ${item.gradient} text-white shadow-lg shadow-blue-500/25`
                : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100/80 dark:hover:bg-gray-800/80'
            }`}
          >
            {/* Icono con animación */}
            <div className={`text-xl mb-1 transition-all duration-300 ${
              isActive ? 'animate-bounce' : 'hover:scale-110'
            }`}>
              {item.icon}
            </div>
            
            {/* Texto del botón */}
            <span className={`text-xs font-semibold transition-all duration-300 ${
              isActive ? 'text-white' : 'text-gray-700 dark:text-gray-300'
            }`}>
              {item.name}
            </span>
            
            {/* Indicador de actividad */}
            {isActive && (
              <div className={`absolute -top-1 w-2 h-2 rounded-full bg-gradient-to-r ${item.gradient} animate-pulse`}></div>
            )}
          </button>
        );
      })}
    </nav>
  );
};

export default NavigationMenu;