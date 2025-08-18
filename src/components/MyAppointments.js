import React, { useState, useEffect } from 'react';
import { getUserAppointments, deleteAppointment, subscribeToEmployeeAppointments } from '../services/supabaseAppointmentService';

const MyAppointments = ({ employeeData, isDarkMode }) => {
  const [appointments, setAppointments] = useState([]); // eslint-disable-line no-unused-vars
  const [inputEmployeeNumber, setInputEmployeeNumber] = useState('');
  const [filteredAppointments, setFilteredAppointments] = useState([]);
  const [localAppointments, setLocalAppointments] = useState([]); // Citas del calendario local

  const [searchError, setSearchError] = useState('');
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  



  // Función para cargar citas del localStorage
  const loadLocalAppointments = () => {
    try {
      const storedAppointments = localStorage.getItem('gymHunterAppointments');
      if (storedAppointments) {
        const parsedAppointments = JSON.parse(storedAppointments);
        setLocalAppointments(parsedAppointments);
        console.log('🔍 Citas locales cargadas:', parsedAppointments);
      }
    } catch (error) {
      console.error('❌ Error cargando citas locales:', error);
    }
  };

  // Función para filtrar citas locales por número de empleado
  const getFilteredLocalAppointments = () => {
    if (!inputEmployeeNumber.trim()) {
      return []; // No mostrar citas si no hay número de empleado
    }
    
    return localAppointments.filter(appt => 
      appt.employeeNumber && 
      appt.employeeNumber.toString().toLowerCase() === inputEmployeeNumber.trim().toLowerCase()
    );
  };

  // Función para eliminar cita local
  const handleDeleteLocalAppointment = (appointmentId) => {
    if (!window.confirm('¿Estás seguro de que quieres eliminar esta cita?')) {
      return;
    }

    try {
      const updatedLocalAppointments = localAppointments.filter(
        appt => appt.id !== appointmentId
      );
      
      // Actualizar localStorage
      localStorage.setItem('gymHunterAppointments', JSON.stringify(updatedLocalAppointments));
      
      // Actualizar estado
      setLocalAppointments(updatedLocalAppointments);
      
      alert('✅ Cita eliminada exitosamente');
    } catch (error) {
      console.error('❌ Error eliminando cita local:', error);
      alert('❌ Error al eliminar la cita');
    }
  };

  // Función para limpiar todas las citas locales
  const handleClearAllLocalAppointments = () => {
    if (!window.confirm('¿Estás seguro de que quieres eliminar TODAS las citas del calendario? Esta acción no se puede deshacer.')) {
      return;
    }

    try {
      // Limpiar localStorage
      localStorage.removeItem('gymHunterAppointments');
      
      // Limpiar estado
      setLocalAppointments([]);
      
      alert('✅ Todas las citas del calendario han sido eliminadas');
    } catch (error) {
      console.error('❌ Error limpiando citas locales:', error);
      alert('❌ Error al limpiar las citas');
    }
  };

  // Cargar citas locales al montar el componente
  useEffect(() => {
    loadLocalAppointments();
    
    // Listener para detectar cambios en localStorage
    const handleStorageChange = (e) => {
      if (e.key === 'gymHunterAppointments') {
        console.log('🔍 Cambio detectado en localStorage, recargando citas...');
        loadLocalAppointments();
      }
    };
    
    // Escuchar cambios en localStorage
    window.addEventListener('storage', handleStorageChange);
    
    // También escuchar cambios en el mismo tab
    const originalSetItem = localStorage.setItem;
    localStorage.setItem = function(key, value) {
      if (key === 'gymHunterAppointments') {
        // Disparar evento personalizado
        window.dispatchEvent(new CustomEvent('localStorageChange', { 
          detail: { key, value } 
        }));
      }
      return originalSetItem.apply(this, arguments);
    };
    
    // Escuchar evento personalizado
    const handleCustomStorageChange = (e) => {
      if (e.detail.key === 'gymHunterAppointments') {
        console.log('🔍 Cambio local detectado, recargando citas...');
        loadLocalAppointments();
      }
    };
    
    window.addEventListener('localStorageChange', handleCustomStorageChange);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('localStorageChange', handleCustomStorageChange);
      // Restaurar función original
      localStorage.setItem = originalSetItem;
    };
  }, []);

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

      return () => {
        if (unsubscribe && typeof unsubscribe === 'function') {
          unsubscribe();
        }
      };
    }
  }, [employeeData?.employeeNumber, inputEmployeeNumber]);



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
      // Usar el servicio de Supabase para obtener las citas del usuario
      console.log('🔍 Buscando citas para usuario...');
      const result = await getUserAppointments();
      
      if (result.success) {
        console.log('🔍 Citas encontradas:', result.appointments);
        setFilteredAppointments(result.appointments);
        
        if (result.appointments.length === 0) {
          setSearchError('No se encontraron citas para este usuario.');
        } else {
          console.log('✅ Citas cargadas exitosamente:', result.appointments.length);
        }
      } else {
        console.error('❌ Error obteniendo citas:', result.error);
        setSearchError(`Error al obtener citas: ${result.error}`);
        setFilteredAppointments([]);
      }
    } catch (error) {
      console.error('❌ Error al buscar citas:', error);
      setSearchError('Error al buscar citas. Por favor, intenta de nuevo.');
      setFilteredAppointments([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelAppointment = async (appointmentId) => {
    console.log('🔍 INICIO: Cancelando cita con ID:', appointmentId);
    


    if (!window.confirm('¿Estás seguro de que quieres cancelar esta cita?')) {
      console.log('❌ Usuario canceló la operación');
      return;
    }

    console.log('✅ Usuario confirmó cancelación, procediendo...');
    setDeletingId(appointmentId);
    
    try {
      // 🔌 MODO OFFLINE: Eliminar cita del localStorage
      console.log('🔍 Eliminando cita del localStorage...');
      await deleteAppointment(appointmentId);
      console.log('✅ Cita eliminada exitosamente del localStorage');
      
      // 🔄 ACTUALIZAR LA UI INMEDIATAMENTE (modo offline)
      console.log('🔄 Actualizando lista de citas...');
      const updatedAppointments = filteredAppointments.filter(
        appt => appt.id !== appointmentId
      );
      setFilteredAppointments(updatedAppointments);
      
      // 🔄 ACTUALIZAR TAMBIÉN LA LISTA PRINCIPAL
      const updatedMainAppointments = appointments.filter(
        appt => appt.id !== appointmentId
      );
      setAppointments(updatedMainAppointments);
      
      console.log('✅ UI actualizada, cita removida de la lista');
      
      // Mostrar mensaje de éxito
      alert('✅ Cita cancelada exitosamente');
      
    } catch (error) {
      console.error('❌ Error al cancelar cita:', error);
      alert('❌ Error al cancelar la cita. Por favor, intenta de nuevo.');
    } finally {
      setDeletingId(null);
    }
  };





  return (
    <div className={`p-6 rounded-2xl shadow-lg max-w-2xl mx-auto mt-8 animate-slide-in ${isDarkMode ? 'glass-effect-dark text-white' : 'glass-effect text-gray-800'}`}>
      <h2 className="text-2xl font-semibold mb-6 text-center">Mis Citas</h2>

      {/* Sección de Citas del Calendario Local */}
      {inputEmployeeNumber.trim() && getFilteredLocalAppointments().length > 0 ? (
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold flex items-center gap-2">
              📅 Citas del Calendario - Empleado {inputEmployeeNumber.trim()}
            </h3>
            <div className="flex items-center gap-2">
              <span className="text-sm px-3 py-1 bg-blue-100 text-blue-800 rounded-full">
                {getFilteredLocalAppointments().length} cita(s)
              </span>
              <button
                onClick={loadLocalAppointments}
                className="p-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors"
                title="Recargar citas"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
                </svg>
              </button>
              <button
                onClick={handleClearAllLocalAppointments}
                className="p-2 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                title="Limpiar todas las citas"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                </svg>
              </button>
            </div>
          </div>
          
          <div className="space-y-3">
            {getFilteredLocalAppointments().map((appt) => (
              <div 
                key={appt.id} 
                className={`appointment-card group relative overflow-hidden rounded-xl border-0 shadow-md hover:shadow-lg transform hover:scale-[1.01] active:scale-[0.99] transition-all duration-300 ease-out cursor-pointer ${
                  isDarkMode 
                    ? 'bg-gradient-to-br from-purple-800/80 via-purple-700/80 to-blue-800/80 hover:from-purple-700 hover:via-purple-600 hover:to-blue-700' 
                    : 'bg-gradient-to-br from-purple-100 via-blue-50 to-purple-100 hover:from-purple-200 hover:via-blue-100 hover:to-purple-200'
                }`}
                style={{
                  backdropFilter: 'blur(10px)',
                  border: isDarkMode ? '1px solid rgba(147, 51, 234, 0.3)' : '1px solid rgba(147, 51, 234, 0.2)'
                }}
              >
                {/* Efecto de brillo en hover */}
                <div className={`absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out ${
                  isDarkMode ? 'via-white/5' : 'via-purple-500/10'
                }`}></div>
                
                {/* Contenido principal */}
                <div className="relative p-4">
                  <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-3">
                    {/* Información de la cita */}
                    <div className="flex-1 space-y-2">
                      {/* Header con tipo de cita */}
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-purple-500 animate-pulse"></div>
                        <h3 className={`text-lg font-bold ${
                          isDarkMode ? 'text-white' : 'text-gray-800'
                        }`}>
                          Cita del Calendario
                        </h3>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                          isDarkMode 
                            ? 'bg-purple-600 text-purple-200' 
                            : 'bg-purple-100 text-purple-700'
                        }`}>
                          {appt.status || 'Confirmada'}
                        </span>
                      </div>
                      
                      {/* Detalles de la cita */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-2">
                            <svg className="w-3 h-3 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 002 2z"></path>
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
                            <svg className="w-3 h-3 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                            </svg>
                            <span className={`text-xs ${
                              isDarkMode ? 'text-gray-400' : 'text-gray-500'
                            }`}>
                              Fecha: {appt.date}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <svg className="w-3 h-3 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                            </svg>
                            <span className={`text-xs ${
                              isDarkMode ? 'text-gray-400' : 'text-gray-500'
                            }`}>
                              Cita confirmada
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    {/* Botón de eliminar */}
                    <div className="flex-shrink-0">
                      <button
                        onClick={() => handleDeleteLocalAppointment(appt.id)}
                        className={`group/btn relative overflow-hidden px-4 py-2 rounded-lg font-semibold text-white transition-all duration-300 transform hover:scale-105 active:scale-95 shadow-md hover:shadow-lg ${
                          isDarkMode 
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
                          <span className="text-sm">Eliminar</span>
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : inputEmployeeNumber.trim() ? (
        <div className="mb-8 p-6 bg-gradient-to-br from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 rounded-xl border border-purple-200 dark:border-purple-700/30">
          <div className="text-center">
            <div className="text-4xl mb-3">📅</div>
            <h3 className="text-lg font-semibold mb-2">No hay citas del calendario para el empleado {inputEmployeeNumber.trim()}</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
              No se encontraron citas asociadas a este número de empleado
            </p>
            <div className="text-xs text-gray-500 dark:text-gray-500 space-y-1">
              <p>💡 Verifica que el número de empleado sea correcto</p>
              <p>📱 O haz clic en &quot;Citas&quot; para agendar nuevas citas</p>
              <p>🔄 Las citas se guardan con el número de empleado ingresado</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="mb-8 p-6 bg-gradient-to-br from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 rounded-xl border border-purple-200 dark:border-purple-700/30">
          <div className="text-center">
            <div className="text-4xl mb-3">📅</div>
            <h3 className="text-lg font-semibold mb-2">Citas del Calendario Ocultas</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
              Las citas del calendario solo se muestran cuando ingresas un número de empleado
            </p>
            <div className="text-xs text-gray-500 dark:text-gray-500 space-y-1">
              <p>💡 Ingresa tu número de empleado arriba para ver tus citas</p>
              <p>📱 Las citas se guardan con tu número de empleado</p>
              <p>🔒 Solo tú puedes ver las citas asociadas a tu número</p>
            </div>
          </div>
        </div>
      )}

      {/* Separador visual */}
      {inputEmployeeNumber.trim() && getFilteredLocalAppointments().length > 0 && (
        <div className="mb-6">
          <div className="flex items-center">
            <div className="flex-1 h-px bg-gray-300 dark:bg-gray-600"></div>
            <span className="px-4 text-sm text-gray-500 dark:text-gray-400">Otras Citas</span>
            <div className="flex-1 h-px bg-gray-300 dark:bg-gray-600"></div>
          </div>
        </div>
      )}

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
          {filteredAppointments.map((appt, index) => {
            // Extraer información de date_time
            let appointmentDay = 'N/A';
            let appointmentTime = 'N/A';
            let appointmentDate = 'N/A';
            
            if (appt.date_time) {
              const dateTime = new Date(appt.date_time);
              appointmentDay = dateTime.toLocaleDateString('es-ES', { weekday: 'long' });
              appointmentTime = dateTime.toLocaleTimeString('es-ES', { 
                hour: '2-digit', 
                minute: '2-digit',
                hour12: true 
              });
              appointmentDate = dateTime.toLocaleDateString('es-ES');
            }
            
            return (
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
                          appt.service === 'Entrenamiento' ? 'bg-green-500' : 'bg-blue-500'
                        } animate-pulse`}></div>
                        <h3 className={`text-lg font-bold ${
                          isDarkMode ? 'text-white' : 'text-gray-800'
                        }`}>
                          {appt.service || 'Cita'}
                        </h3>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                          isDarkMode 
                            ? 'bg-gray-600 text-gray-200' 
                            : 'bg-blue-100 text-blue-700'
                        }`}>
                          {appt.status || 'Confirmada'}
                        </span>
                      </div>
                      
                      {/* Detalles de la cita */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-2">
                            <svg className="w-3 h-3 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 002 2z"></path>
                            </svg>
                            <span className={`text-sm font-medium ${
                              isDarkMode ? 'text-gray-300' : 'text-gray-600'
                            }`}>
                              {appointmentDay}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <svg className="w-3 h-3 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                            </svg>
                            <span className={`text-sm font-medium ${
                              isDarkMode ? 'text-gray-300' : 'text-gray-600'
                            }`}>
                              {appointmentTime}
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
                              Usuario: {appt.user_id ? appt.user_id.substring(0, 8) + '...' : 'N/A'}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <svg className="w-3 h-3 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                            </svg>
                            <span className={`text-xs ${
                              isDarkMode ? 'text-gray-400' : 'text-gray-500'
                            }`}>
                              Agendado: {appointmentDate}
                            </span>
                          </div>
                        </div>
                      </div>
                      
                      {/* Notas si existen */}
                      {appt.notes && (
                        <div className="mt-2 p-2 bg-gray-100 dark:bg-gray-700 rounded-lg">
                          <p className={`text-xs ${
                            isDarkMode ? 'text-gray-300' : 'text-gray-600'
                          }`}>
                            {appt.notes}
                          </p>
                        </div>
                      )}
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
            );
          })}
        </div>
      ) : (
        <p className="text-center text-lg">
          Ingresa un número de empleado para ver sus citas.
        </p>
      )}


      

      

    </div>
  );
};

export default MyAppointments;