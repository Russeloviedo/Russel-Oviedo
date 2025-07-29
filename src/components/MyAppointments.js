import React, { useState, useEffect } from 'react';
import { getAppointmentsByEmployee, deleteAppointment, subscribeToEmployeeAppointments } from '../services/appointmentService';

const MyAppointments = ({ employeeData, onShowAllAppointments, isDarkMode }) => {
  const [appointments, setAppointments] = useState([]); // eslint-disable-line no-unused-vars
  const [inputEmployeeNumber, setInputEmployeeNumber] = useState('');
  const [filteredAppointments, setFilteredAppointments] = useState([]);

  const [searchError, setSearchError] = useState('');
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  
  // Estados para la autenticación con contraseña
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [password, setPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Suscribirse a cambios en tiempo real de las citas del empleado actual
  useEffect(() => {
    if (employeeData?.employeeNumber) {
      const unsubscribe = subscribeToEmployeeAppointments(employeeData.employeeNumber, (appointments) => {
        setAppointments(appointments);
        // Si hay un número de empleado en el input, actualizar también los filtrados
        if (inputEmployeeNumber) {
          const filtered = appointments.filter(
            (appt) => appt.employeeNumber === inputEmployeeNumber
          );
          setFilteredAppointments(filtered);
        }
      });

      return () => unsubscribe();
    }
  }, [employeeData?.employeeNumber, inputEmployeeNumber]);

  // Función para buscar citas en localStorage como respaldo
  const searchLocalStorageAppointments = (employeeNumber) => {
    try {
      const storedAppointments = JSON.parse(localStorage.getItem('appointments')) || [];
      const employeeAppointments = storedAppointments.filter(
        (appt) => appt.employeeNumber === employeeNumber
      );
      return employeeAppointments;
    } catch (error) {
      console.error('Error al leer citas del localStorage:', error);
      return [];
    }
  };

  const handleSearchAppointments = async () => {
    setSearchError('');
    setLoading(true);
    
    if (!inputEmployeeNumber) {
      setSearchError('Por favor, ingresa un número de empleado.');
      setFilteredAppointments([]);
      setLoading(false);
      return;
    }

    try {
      // Intentar obtener citas de Firebase primero
      const employeeAppointments = await getAppointmentsByEmployee(inputEmployeeNumber);
      
      // Si no hay citas en Firebase, buscar en localStorage
      if (employeeAppointments.length === 0) {
        const localAppointments = searchLocalStorageAppointments(inputEmployeeNumber);
        setFilteredAppointments(localAppointments);
        
        if (localAppointments.length === 0) {
          setSearchError('No se encontraron citas para este número de empleado.');
        }
      } else {
        setFilteredAppointments(employeeAppointments);
      }
    } catch (error) {
      console.error('Error al buscar citas en Firebase:', error);
      
      // Si falla Firebase, buscar en localStorage
      const localAppointments = searchLocalStorageAppointments(inputEmployeeNumber);
      setFilteredAppointments(localAppointments);
      
      if (localAppointments.length === 0) {
        setSearchError('No se encontraron citas para este número de empleado.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCancelAppointment = async (appointmentId, event) => {
    // Obtener la posición de la tarjeta completa para el efecto de burbuja
    const cardElement = event.currentTarget.closest('.appointment-card');
    const rect = cardElement ? cardElement.getBoundingClientRect() : event.currentTarget.getBoundingClientRect();
    const position = {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
      width: rect.width,
      height: rect.height
    };
    


    if (!window.confirm('¿Estás seguro de que quieres cancelar esta cita?')) {
      return;
    }

    setDeletingId(appointmentId);
    
    try {
      await deleteAppointment(appointmentId);
      // La suscripción en tiempo real actualizará automáticamente la lista
    } catch (error) {
      console.error('Error al cancelar cita:', error);
      alert('Error al cancelar la cita. Por favor, intenta de nuevo.');
    } finally {
      setDeletingId(null);
    }
  };

  // Función para manejar el clic en "Ver Todas las Citas (Tablas)"
  const handleShowAllAppointments = () => {
    setShowPasswordModal(true);
    setPassword('');
    setPasswordError('');
  };

  // Función para verificar la contraseña
  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    setPasswordError('');
    
    if (password === '123') {
      setIsAuthenticated(true);
      setShowPasswordModal(false);
      setPassword('');
      // Llamar a la función original para mostrar todas las citas
      onShowAllAppointments();
    } else {
      setPasswordError('Contraseña incorrecta. Intenta de nuevo.');
      setPassword('');
    }
  };

  // Función para cerrar el modal
  const handleCloseModal = () => {
    setShowPasswordModal(false);
    setPassword('');
    setPasswordError('');
  };

  return (
    <div className={`p-6 rounded-2xl shadow-lg max-w-2xl mx-auto mt-8 animate-slide-in ${isDarkMode ? 'glass-effect-dark text-white' : 'glass-effect text-gray-800'}`}>
      <h2 className="text-2xl font-semibold mb-6 text-center">Mis Citas</h2>

      <div className="mb-6 flex flex-col sm:flex-row items-center gap-4">
        <input
          type="text"
          placeholder="Número de empleado"
          value={inputEmployeeNumber}
          onChange={(e) => setInputEmployeeNumber(e.target.value)}
          className={`w-full sm:flex-grow px-4 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 transition ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white focus:ring-blue-400' : 'bg-gray-50 border-gray-300 text-gray-800 focus:ring-blue-500'}`}
        />
        <button
          onClick={handleSearchAppointments}
          disabled={loading}
          className={`w-full sm:w-auto py-2 px-6 rounded-lg font-semibold transition-colors shadow-md ${
            loading
              ? 'bg-gray-400 cursor-not-allowed'
              : 'bg-blue-600 hover:bg-blue-700 text-white'
          }`}
        >
          {loading ? 'Buscando...' : 'Buscar Citas'}
        </button>
      </div>

      {searchError && (
        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg text-center">
          {searchError}
        </div>
      )}

      {filteredAppointments.length > 0 ? (
        <div className="space-y-4">
          {filteredAppointments.map((appt, index) => (
            <div 
              key={index} 
              className={`appointment-card group relative overflow-hidden rounded-xl border-0 shadow-md hover:shadow-lg transform hover:scale-[1.01] active:scale-[0.99] transition-all duration-300 ease-out cursor-pointer ${
                isDarkMode 
                  ? 'bg-gradient-to-br from-gray-800 via-gray-700 to-gray-800 hover:from-gray-700 hover:via-gray-600 hover:to-gray-700' 
                  : 'bg-gradient-to-br from-white via-gray-50 to-white hover:from-blue-50 hover:via-white hover:to-blue-50'
              }`}
              style={{
                backdropFilter: 'blur(10px)',
                border: isDarkMode ? '1px solid rgba(75, 85, 99, 0.3)' : '1px solid rgba(229, 231, 235, 0.5)'
              }}
            >
              {/* Efecto de brillo en hover */}
              <div className={`absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out ${
                isDarkMode ? 'via-white/5' : 'via-blue-500/10'
              }`}></div>
              
              {/* Contenido principal */}
              <div className="relative p-4">
                <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-3">
                  {/* Información de la cita */}
                  <div className="flex-1 space-y-2">
                    {/* Header con tipo de cita */}
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${
                        appt.type === 'Gimnasio' ? 'bg-green-500' : 'bg-blue-500'
                      } animate-pulse`}></div>
                      <h3 className={`text-lg font-bold ${
                        isDarkMode ? 'text-white' : 'text-gray-800'
                      }`}>
                        {appt.type || 'Cita'}
                      </h3>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                        isDarkMode 
                          ? 'bg-gray-600 text-gray-200' 
                          : 'bg-blue-100 text-blue-700'
                      }`}>
                        Confirmada
                      </span>
                    </div>
                    
                    {/* Detalles de la cita */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2">
                          <svg className="w-3 h-3 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                          </svg>
                          <span className={`text-sm font-medium ${
                            isDarkMode ? 'text-gray-300' : 'text-gray-600'
                          }`}>
                            {appt.day}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <svg className="w-3 h-3 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                          </svg>
                          <span className={`text-sm font-medium ${
                            isDarkMode ? 'text-gray-300' : 'text-gray-600'
                          }`}>
                            {appt.time}
                          </span>
                        </div>
                      </div>
                      
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2">
                          <svg className="w-3 h-3 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                          </svg>
                          <span className={`text-xs ${
                            isDarkMode ? 'text-gray-400' : 'text-gray-500'
                          }`}>
                            Empleado: {appt.employeeNumber}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <svg className="w-3 h-3 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                          </svg>
                          <span className={`text-xs ${
                            isDarkMode ? 'text-gray-400' : 'text-gray-500'
                          }`}>
                            Agendado: {appt.date}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Botón de cancelar */}
                  <div className="flex-shrink-0">
                    <button
                      onClick={(e) => handleCancelAppointment(appt.id, e)}
                      disabled={deletingId === appt.id}
                      className={`group/btn relative overflow-hidden px-4 py-2 rounded-lg font-semibold text-white transition-all duration-300 transform hover:scale-105 active:scale-95 shadow-md hover:shadow-lg ${
                        deletingId === appt.id
                          ? 'bg-gray-400 cursor-not-allowed'
                          : isDarkMode 
                            ? 'bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700' 
                            : 'bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700'
                      }`}
                    >
                      {/* Efecto de brillo en el botón */}
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent transform -skew-x-12 -translate-x-full group-hover/btn:translate-x-full transition-transform duration-500 ease-out"></div>
                      
                      <span className="relative flex items-center gap-1.5">
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                        </svg>
                        <span className="text-sm">{deletingId === appt.id ? 'Cancelando...' : 'Cancelar'}</span>
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-center text-lg">
          Ingresa un número de empleado para ver sus citas.
        </p>
      )}

      <div className="mt-8 text-center">
        <button
          onClick={handleShowAllAppointments}
          className="bg-green-600 text-white py-2 px-6 rounded-lg font-semibold hover:bg-green-700 transition-colors shadow-md"
        >
          Ver Todas las Citas (Tablas) 🔒
        </button>
      </div>
      
      {/* Modal de contraseña */}
      {showPasswordModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className={`p-6 rounded-2xl shadow-lg max-w-md w-full mx-4 ${isDarkMode ? 'bg-gray-800 text-white' : 'bg-white text-gray-800'}`}>
            <h3 className="text-xl font-semibold mb-4 text-center">🔐 Acceso Restringido</h3>
            <p className="text-center mb-6 text-sm opacity-80">
              Esta sección requiere autorización. Ingresa la contraseña para continuar.
            </p>
            
            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <div>
                <label htmlFor="password" className="block text-sm font-medium mb-2">
                  Contraseña:
                </label>
                <input
                  type="password"
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`w-full px-4 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 transition ${
                    isDarkMode 
                      ? 'bg-gray-700 border-gray-600 text-white focus:ring-blue-400' 
                      : 'bg-gray-50 border-gray-300 text-gray-800 focus:ring-blue-500'
                  }`}
                  placeholder="Ingresa la contraseña"
                  autoFocus
                />
              </div>
              
              {passwordError && (
                <p className="text-red-500 text-sm text-center">{passwordError}</p>
              )}
              
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className={`flex-1 py-2 px-4 rounded-lg font-semibold transition-colors ${
                    isDarkMode 
                      ? 'bg-gray-600 text-white hover:bg-gray-700' 
                      : 'bg-gray-300 text-gray-700 hover:bg-gray-400'
                  }`}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 px-4 rounded-lg font-semibold bg-green-600 text-white hover:bg-green-700 transition-colors"
                >
                  Acceder
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      

    </div>
  );
};

export default MyAppointments;