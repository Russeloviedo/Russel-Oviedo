import React from 'react';

const LayoutHeader = ({ currentPage, onNavigate }) => {
  const buttonClass = (page) =>
    `py-2 px-4 rounded-lg font-semibold transition-colors duration-200 ${
      currentPage === page
        ? 'bg-blue-600 text-white shadow-md'
        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
    }`;

  const handleClick = (page) => {
    onNavigate(page);
  };

  // Determinar si estamos en la sección de rutinas
  const isRoutinesSection = ['loading', 'login', 'onboarding', 'dashboard', 'routine', 'history', 'profile', 'measurements', 'measurementsHistory', 'foodDiary', 'foodDiarySummary'].includes(currentPage);

  return (
    <header className="relative w-full bg-white/90 backdrop-blur-sm shadow-lg p-4 flex flex-col sm:flex-row justify-between items-center rounded-b-2xl overflow-hidden z-20">
      <h1 className="text-2xl font-semibold mb-4 sm:mb-0">
        <span className="text-blue-600">G</span>
        <span className="text-green-600">y</span>
        <span className="text-blue-600">m</span>
        <span className="text-green-600">H</span>
        <span className="text-blue-600">u</span>
        <span className="text-green-600">n</span>
        <span className="text-blue-600">t</span>
        <span className="text-green-600">e</span>
        <span className="text-blue-600">r</span>
      </h1>
      <nav className="flex space-x-2">
        {!isRoutinesSection ? (
          // Botones para sección de agendamiento
          <>
            <button onClick={() => handleClick('home')} className={buttonClass('home')}>
              Inicio
            </button>
            <button onClick={() => handleClick('schedule')} className={buttonClass('schedule')}>
              Agendar Cita
            </button>
            <button onClick={() => handleClick('myAppointments')} className={buttonClass('myAppointments')}>
              Ver Citas
            </button>
            <button onClick={() => handleClick('dashboard')} className="py-2 px-4 rounded-lg font-semibold transition-colors duration-200 bg-orange-500 text-white hover:bg-orange-600 shadow-md">
              Rutinas
            </button>
          </>
        ) : (
          // Botones para sección de rutinas
          <>
            <button onClick={() => handleClick('dashboard')} className={buttonClass('dashboard')}>
              Dashboard
            </button>
            <button onClick={() => handleClick('routine')} className={buttonClass('routine')}>
              Mi Rutina
            </button>
            <button onClick={() => handleClick('history')} className={buttonClass('history')}>
              Historial
            </button>
            <button onClick={() => handleClick('profile')} className={buttonClass('profile')}>
              Perfil
            </button>
            <button onClick={() => handleClick('home')} className="py-2 px-4 rounded-lg font-semibold transition-colors duration-200 bg-orange-500 text-white hover:bg-orange-600 shadow-md">
              ← Agendar Citas
            </button>
          </>
        )}
      </nav>
    </header>
  );
};

export default LayoutHeader;