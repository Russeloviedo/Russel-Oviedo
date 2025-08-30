import React, { useState, useEffect } from 'react';
import { subscribeToCalendarAppointments, deleteCalendarAppointment } from '../services/calendarAppointmentService';

const SecretAppointmentsManager = ({ isVisible, onClose }) => {
  const [realAppointments, setRealAppointments] = useState([]);
  const [deletingAppointmentId, setDeletingAppointmentId] = useState(null);
  const [unsubscribeRef, setUnsubscribeRef] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  // Cargar citas reales cuando se muestra el componente
  useEffect(() => {
    if (isVisible) {
      loadRealAppointments();
    } else {
      // Limpiar suscripción cuando se cierra el componente
      if (unsubscribeRef && typeof unsubscribeRef === 'function') {
        unsubscribeRef();
        setUnsubscribeRef(null);
      }
    }

    // Cleanup cuando el componente se desmonta
    return () => {
      if (unsubscribeRef && typeof unsubscribeRef === 'function') {
        unsubscribeRef();
      }
    };
  }, [isVisible]);

  const loadRealAppointments = async () => {
    try {
      setIsLoading(true);
      console.log('🔍 Cargando citas del espacio secreto...');
      
      // Primero cargar citas desde localStorage
      const localAppointments = loadLocalAppointments();
      console.log('📱 Citas locales cargadas:', localAppointments);
      
      if (localAppointments && localAppointments.length > 0) {
        console.log('✅ Usando citas locales:', localAppointments.length);
        setRealAppointments(localAppointments);
        setIsLoading(false);
      } else {
        console.log('📱 No hay citas locales, intentando cargar desde Supabase...');
        
        // Si no hay citas locales, intentar cargar desde Supabase
        const unsubscribe = subscribeToCalendarAppointments((appointments) => {
          console.log('📊 Citas de Supabase cargadas:', appointments);
          
          if (appointments && appointments.length > 0) {
            // Guardar en localStorage para uso futuro
            saveLocalAppointments(appointments);
            setRealAppointments(appointments);
          } else {
            setRealAppointments([]);
          }
          setIsLoading(false);
        });

        // Guardar la función de limpieza
        setUnsubscribeRef(() => unsubscribe);
      }

    } catch (error) {
      console.error('❌ Error cargando citas:', error);
      // En caso de error, intentar cargar desde localStorage
      const localAppointments = loadLocalAppointments();
      setRealAppointments(localAppointments || []);
      setIsLoading(false);
    }
  };

  const handleDeleteAppointment = async (appointmentId) => {
    try {
      console.log('🗑️ Eliminando cita con ID:', appointmentId);
      setDeletingAppointmentId(appointmentId);
      
      // Primero eliminar localmente
      removeLocalAppointment(appointmentId);
      
      // Luego intentar eliminar desde Supabase (opcional)
      try {
        const result = await deleteCalendarAppointment(appointmentId);
        if (result.success) {
          console.log('✅ Cita eliminada exitosamente desde Supabase');
        } else {
          console.log('⚠️ Cita eliminada localmente pero no desde Supabase:', result.error);
        }
      } catch (supabaseError) {
        console.log('⚠️ Cita eliminada localmente pero error en Supabase:', supabaseError.message);
      }
      
    } catch (error) {
      console.error('❌ Error en eliminación:', error);
      alert(`Error eliminando cita: ${error.message}`);
    } finally {
      setDeletingAppointmentId(null);
    }
  };

  // Función para cargar citas desde localStorage
  const loadLocalAppointments = () => {
    try {
      const stored = localStorage.getItem('secret_space_appointments');
      if (stored) {
        const appointments = JSON.parse(stored);
        console.log('📱 Citas cargadas desde localStorage:', appointments.length);
        return appointments;
      }
      return [];
    } catch (error) {
      console.error('❌ Error cargando citas locales:', error);
      return [];
    }
  };

  // Función para guardar citas en localStorage
  const saveLocalAppointments = (appointments) => {
    try {
      localStorage.setItem('secret_space_appointments', JSON.stringify(appointments));
      console.log('💾 Citas guardadas en localStorage:', appointments.length);
    } catch (error) {
      console.error('❌ Error guardando citas locales:', error);
    }
  };

  // Función para agregar una nueva cita localmente
  const addLocalAppointment = (newAppointment) => {
    try {
      const currentAppointments = loadLocalAppointments();
      const updatedAppointments = [...currentAppointments, newAppointment];
      saveLocalAppointments(updatedAppointments);
      setRealAppointments(updatedAppointments);
      console.log('➕ Nueva cita agregada localmente:', newAppointment);
    } catch (error) {
      console.error('❌ Error agregando cita local:', error);
    }
  };

  // Función para eliminar una cita localmente
  const removeLocalAppointment = (appointmentId) => {
    try {
      const currentAppointments = loadLocalAppointments();
      const updatedAppointments = currentAppointments.filter(apt => apt.id !== appointmentId);
      saveLocalAppointments(updatedAppointments);
      setRealAppointments(updatedAppointments);
      console.log('🗑️ Cita eliminada localmente:', appointmentId);
    } catch (error) {
      console.error('❌ Error eliminando cita local:', error);
    }
  };

  const handleRefreshAppointments = () => {
    console.log('🔄 Actualizando citas manualmente...');
    loadRealAppointments();
  };

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-3xl p-8 max-w-6xl w-full shadow-2xl border border-gray-200">
        {/* Header del modal */}
        <div className="text-center mb-6">
          <div className="text-6xl mb-4">🔐</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            Espacio Secreto - Gestión de Citas
          </h2>
          <p className="text-gray-600">
            Administra todas las citas programadas del sistema
          </p>
          <p className="text-sm text-gray-500 mt-1">
            💡 Las citas se guardan localmente para acceso rápido
          </p>
          <div className="mt-2 flex gap-2">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
              <span className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></span>
              Sincronizado en tiempo real
            </span>
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
              realAppointments && realAppointments.length > 0 
                ? 'bg-blue-100 text-blue-800' 
                : 'bg-gray-100 text-gray-800'
            }`}>
              📊 {realAppointments ? realAppointments.length : 0} citas
            </span>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
              💾 Almacenamiento Local
            </span>
          </div>
        </div>

        {/* Tabla de Citas */}
        <div className="mt-8">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold text-gray-800">
              📊 Todas las Citas Programadas
            </h3>
            <div className="flex gap-2">
              <button
                onClick={handleRefreshAppointments}
                disabled={isLoading}
                className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors flex items-center gap-2 disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {isLoading ? '⏳ Cargando...' : '🔄 Actualizar'}
              </button>
              <button
                onClick={() => {
                  console.log('🧪 Estado actual de citas:', realAppointments);
                  console.log('🧪 Estado de carga:', isLoading);
                  console.log('🧪 Estado de suscripción:', unsubscribeRef);
                }}
                className="bg-yellow-500 text-white px-4 py-2 rounded-lg hover:bg-yellow-600 transition-colors flex items-center gap-2"
              >
                🧪 Debug
              </button>
              <button
                onClick={async () => {
                  console.log('🔄 Sincronizando con Supabase...');
                  try {
                    const unsubscribe = subscribeToCalendarAppointments((appointments) => {
                      if (appointments && appointments.length > 0) {
                        saveLocalAppointments(appointments);
                        setRealAppointments(appointments);
                        console.log('✅ Sincronización exitosa con Supabase');
                      }
                    });
                    if (unsubscribe) {
                      setUnsubscribeRef(() => unsubscribe);
                    }
                  } catch (error) {
                    console.error('❌ Error sincronizando con Supabase:', error);
                  }
                }}
                className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors flex items-center gap-2"
              >
                🔄 Sincronizar
              </button>
              <button
                onClick={() => {
                  const testAppointment = {
                    id: Date.now().toString(),
                    employee_name: 'Empleado de Prueba',
                    employee_number: 'TEST001',
                    day_name: 'lunes',
                    day_date: new Date().toISOString().split('T')[0],
                    time_slot: '09:00',
                    status: 'confirmed',
                    created_at: new Date().toISOString()
                  };
                  addLocalAppointment(testAppointment);
                  console.log('🧪 Cita de prueba agregada:', testAppointment);
                }}
                className="bg-purple-500 text-white px-4 py-2 rounded-lg hover:bg-purple-600 transition-colors flex items-center gap-2"
              >
                🧪 Agregar Cita de Prueba
              </button>
            </div>
          </div>
          
          {/* Indicador de carga */}
          {isLoading && (
            <div className="text-center py-8">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
              <p className="mt-2 text-gray-600">Cargando citas...</p>
            </div>
          )}

          {/* Tabla de citas */}
          {!isLoading && (
            <div className="overflow-x-auto bg-white rounded-lg border border-gray-200 p-4" style={{backgroundColor: 'white'}}>
              <table className="min-w-full bg-white border border-gray-200 rounded-lg shadow-lg" style={{backgroundColor: 'white'}}>
                <thead className="bg-gray-100 border-b-2 border-gray-300" style={{backgroundColor: '#f3f4f6'}}>
                  <tr style={{backgroundColor: '#f3f4f6'}}>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider border-b border-gray-300 bg-gray-100" style={{backgroundColor: '#f3f4f6'}}>
                      Fecha de Registro
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider border-b border-gray-300 bg-gray-100" style={{backgroundColor: '#f3f4f6'}}>
                      Empleado
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider border-b border-gray-300 bg-gray-100" style={{backgroundColor: '#f3f4f6'}}>
                      Fecha de Cita
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider border-b border-gray-300 bg-gray-100" style={{backgroundColor: '#f3f4f6'}}>
                      Horario
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider border-b border-gray-300 bg-gray-100" style={{backgroundColor: '#f3f4f6'}}>
                      Servicio
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider border-b border-gray-300 bg-gray-100" style={{backgroundColor: '#f3f4f6'}}>
                      Estado
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider border-b border-gray-300 bg-gray-100" style={{backgroundColor: '#f3f4f6'}}>
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200" style={{backgroundColor: 'white'}}>
                  {realAppointments && realAppointments.length > 0 ? (
                    realAppointments.map((appointment, index) => (
                      <tr key={appointment.id || index} className="hover:bg-gray-50 bg-white" style={{backgroundColor: 'white'}}>
                        <td className="px-4 py-4 whitespace-nowrap bg-white" style={{backgroundColor: 'white'}}>
                          <div className="text-sm text-gray-900">
                            {appointment.created_at ? new Date(appointment.created_at).toLocaleDateString('es-ES') : 'N/A'}
                          </div>
                          <div className="text-sm text-gray-500">
                            {appointment.created_at ? new Date(appointment.created_at).toLocaleTimeString('es-ES', {hour: '2-digit', minute: '2-digit'}) : 'N/A'}
                          </div>
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap bg-white" style={{backgroundColor: 'white'}}>
                          <div className="text-sm font-medium text-gray-900">
                            {appointment.employee_name || appointment.employeeName || 'N/A'}
                          </div>
                          <div className="text-sm text-gray-500">
                            #{appointment.employee_number || appointment.employeeNumber || 'N/A'}
                          </div>
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap bg-white" style={{backgroundColor: 'white'}}>
                          <div className="text-sm text-gray-900">
                            {appointment.day_name || appointment.dayName || 'N/A'}
                          </div>
                          <div className="text-sm text-gray-500">
                            {appointment.day_date || appointment.dayDate ? new Date(appointment.day_date || appointment.dayDate).toLocaleDateString('es-ES') : 'N/A'}
                          </div>
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900 bg-white" style={{backgroundColor: 'white'}}>
                          {appointment.time_slot || appointment.timeSlot || 'N/A'}
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900 bg-white" style={{backgroundColor: 'white'}}>
                          Entrenamiento
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900 bg-white" style={{backgroundColor: 'white'}}>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            (appointment.status || 'confirmed') === 'confirmed' 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            {appointment.status || 'confirmed'}
                          </span>
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900 bg-white" style={{backgroundColor: 'white'}}>
                          <button
                            onClick={() => handleDeleteAppointment(appointment.id)}
                            disabled={deletingAppointmentId === appointment.id}
                            className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                              deletingAppointmentId === appointment.id
                                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                : 'bg-red-500 text-white hover:bg-red-600 hover:scale-105'
                            }`}
                            title="Eliminar cita"
                          >
                            {deletingAppointmentId === appointment.id ? '🗑️...' : '🗑️'}
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr className="bg-white" style={{backgroundColor: 'white'}}>
                      <td colSpan="7" className="px-4 py-8 text-center text-gray-500 bg-white" style={{backgroundColor: 'white'}}>
                        <div className="text-sm">
                          No hay citas programadas aún
                        </div>
                        <div className="text-xs mt-1">
                          Las citas aparecerán aquí cuando los usuarios las programen
                        </div>
                        <div className="mt-2">
                          <button
                            onClick={handleRefreshAppointments}
                            className="bg-blue-500 text-white px-3 py-1 rounded text-xs hover:bg-blue-600"
                          >
                            🔄 Intentar de nuevo
                          </button>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
          
          {/* Estadísticas de citas */}
          {!isLoading && realAppointments && realAppointments.length > 0 && (
            <div className="text-center py-6 text-gray-600 border-t border-gray-200 mt-6">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <div className="text-2xl font-bold text-blue-600">
                    {realAppointments.length}
                  </div>
                  <div className="text-xs text-gray-500">Total Citas</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-green-600">
                    {realAppointments.filter(apt => apt.status === 'confirmed').length}
                  </div>
                  <div className="text-xs text-gray-500">Confirmadas</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-purple-600">
                    {realAppointments.length > 0 ? 
                      new Set(realAppointments.map(apt => apt.employee_number || apt.employeeNumber)).size : 0
                    }
                  </div>
                  <div className="text-xs text-gray-500">Empleados</div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Botón de cerrar */}
        <div className="mt-6 text-center">
          <button
            onClick={onClose}
            className="bg-gray-600 text-white py-3 px-8 rounded-xl font-semibold hover:bg-gray-700 transition-all transform hover:scale-105"
          >
            ❌ Cerrar Espacio Secreto
          </button>
        </div>

        {/* Indicador de seguridad */}
        <div className="mt-6 text-center">
          <p className="text-xs text-gray-500">
            ⚠️ Este espacio es confidencial
          </p>
        </div>
      </div>
    </div>
  );
};

export default SecretAppointmentsManager;
