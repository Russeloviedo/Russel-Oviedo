import React, { useState } from 'react';
import WeeklyCalendar from './WeeklyCalendar';
import AllAppointmentsTable from './AllAppointmentsTable';

const LayoutHeader = ({ currentPage, onNavigate, isDarkMode, employeeData }) => {
  const [showCalendar, setShowCalendar] = useState(false);
  const [showAllAppointmentsTable, setShowAllAppointmentsTable] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [password, setPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [logoClickCount, setLogoClickCount] = useState(0);
  const [logoClickTimer, setLogoClickTimer] = useState(null);

  const buttonClass = (page) =>
    `py-2 px-4 rounded-lg font-semibold transition-colors duration-200 ${
      currentPage === page
        ? 'bg-blue-600 text-white shadow-md'
        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
    }`;

  const handleClick = (page) => {
    onNavigate(page);
  };

  const handleCalendarClick = () => {
    console.log('🔍 Botón Citas clickeado - Mostrando calendario');
    setShowCalendar(true);
  };

  const handleCloseCalendar = () => {
    setShowCalendar(false);
  };



  const handleCloseAllAppointmentsTable = () => {
    setShowAllAppointmentsTable(false);
  };

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    
    if (password === '10335') {
      setShowPasswordModal(false);
      setShowAllAppointmentsTable(true);
      setPassword('');
      setPasswordError('');
    } else {
      setPasswordError('Contraseña incorrecta');
      setPassword('');
    }
  };

  const handleClosePasswordModal = () => {
    setShowPasswordModal(false);
    setPassword('');
    setPasswordError('');
  };

  const handleLogoClick = () => {
    setLogoClickCount(prev => prev + 1);
    
    // Limpiar el timer anterior si existe
    if (logoClickTimer) {
      clearTimeout(logoClickTimer);
    }
    
    // Si es el tercer clic, solicitar contraseña
    if (logoClickCount === 2) {
      console.log('🎯 Triple clic detectado en el logo - Solicitando contraseña');
      setShowPasswordModal(true);
      setPassword('');
      setPasswordError('');
      setLogoClickCount(0);
      return;
    }
    
    // Configurar un timer para resetear el contador después de 1 segundo
    const timer = setTimeout(() => {
      setLogoClickCount(0);
    }, 1000);
    
    setLogoClickTimer(timer);
  };

  // Abrir automáticamente el calendario cuando se navegue a "citas"
  React.useEffect(() => {
    if (currentPage === 'citas') {
      setShowCalendar(true);
    }
  }, [currentPage]);

  // Limpiar el timer cuando el componente se desmonte
  React.useEffect(() => {
    return () => {
      if (logoClickTimer) {
        clearTimeout(logoClickTimer);
      }
    };
  }, [logoClickTimer]);

  // Determinar si estamos en la sección de rutinas
  const isRoutinesSection = ['loading', 'login', 'onboarding', 'dashboard', 'routine', 'history', 'profile', 'measurements', 'measurementsHistory', 'foodDiary', 'foodDiarySummary'].includes(currentPage);

  return (
    <>
      <header className="relative w-full bg-white/90 backdrop-blur-sm shadow-lg p-4 flex flex-col sm:flex-row justify-between items-center rounded-b-2xl overflow-hidden z-20">
        <h1 
          className="text-2xl font-semibold mb-4 sm:mb-0 cursor-pointer select-none transition-all duration-200 hover:scale-105 active:scale-95"
          onClick={handleLogoClick}
          title="Triple clic + contraseña para acceder a todas las citas"
        >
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
              <button onClick={handleCalendarClick} className="py-2 px-4 rounded-lg font-semibold transition-colors duration-200 bg-green-500 text-white hover:bg-green-600 shadow-md">
                Citas
              </button>
              <button onClick={() => handleClick('myAppointments')} className={buttonClass('myAppointments')}>
                Ver Citas
              </button>

              <button onClick={() => handleClick('dashboard')} className="py-2 px-4 rounded-lg font-semibold transition-colors duration-200 bg-orange-500 text-white hover:bg-orange-600 shadow-md">
                Rutinas
              </button>
              <button onClick={() => handleClick('firebaseTest')} className="py-2 px-4 rounded-lg font-semibold transition-colors duration-200 bg-red-500 text-white hover:bg-red-600 shadow-md">
                🔥 Probar Firebase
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
              <button onClick={() => handleClick('firebaseTest')} className="py-2 px-4 rounded-lg font-semibold transition-colors duration-200 bg-red-500 text-white hover:bg-red-600 shadow-md">
                🔥 Probar Firebase
              </button>
            </>
          )}
        </nav>
      </header>
      
      {/* Calendario renderizado fuera del header */}
      {showCalendar && <WeeklyCalendar onClose={handleCloseCalendar} isDarkMode={isDarkMode} employeeData={employeeData} />}
      
      {/* Tabla de todas las citas renderizada fuera del header */}
      {showAllAppointmentsTable && <AllAppointmentsTable onClose={handleCloseAllAppointmentsTable} isDarkMode={isDarkMode} />}

      {/* Modal de contraseña */}
      {showPasswordModal && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[9999] p-4" 
          onClick={handleClosePasswordModal}
        >
          <div 
            className={`max-w-md w-full p-6 rounded-2xl shadow-2xl animate-slide-in transform transition-all duration-300 ${
              isDarkMode ? 'glass-effect-dark text-white' : 'glass-effect text-gray-800'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="text-center mb-6">
              <div className="text-4xl mb-2">🔐</div>
              <h2 className="text-2xl font-bold mb-2">Acceso Secreto</h2>
              <p className="text-sm opacity-90 mb-1">Triple clic + contraseña detectado</p>
              <p className="text-xs opacity-75 mb-2">Ingresa la contraseña para acceder a todas las citas</p>
            </div>

            {/* Formulario */}
            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Contraseña:
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Ingresa la contraseña"
                  className={`w-full px-3 py-2 rounded-lg border-2 transition-colors ${
                    isDarkMode 
                      ? 'bg-white/20 border-white/30 text-white placeholder-white/50 focus:border-blue-400' 
                      : 'bg-white/80 border-gray-300 text-gray-800 placeholder-gray-500 focus:border-blue-500'
                  } focus:outline-none`}
                  autoFocus
                />
                {passwordError && (
                  <p className="mt-2 text-sm text-red-500 dark:text-red-400">
                    {passwordError}
                  </p>
                )}
              </div>

              {/* Botones */}
              <div className="flex gap-3">
                <button
                  type="submit"
                  className="flex-1 py-3 px-6 rounded-lg font-semibold transition-colors duration-200 bg-blue-500 text-white hover:bg-blue-600 shadow-md"
                >
                  🔓 Ingresar
                </button>
                <button
                  type="button"
                  onClick={handleClosePasswordModal}
                  className="flex-1 py-3 px-6 rounded-lg font-semibold transition-colors duration-200 bg-gray-500 text-white hover:bg-gray-600 shadow-md"
                >
                  ❌ Cancelar
                </button>
              </div>
            </form>

            {/* Información adicional */}
            <div className="mt-4 text-xs text-center opacity-75">
              <p>🎯 Acceso secreto activado por triple clic en el logo</p>
              <p>🔒 Solo personal autorizado puede acceder a todas las citas</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default LayoutHeader;