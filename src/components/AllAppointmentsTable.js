import React, { useState, useEffect } from 'react';
import { getAllCalendarAppointments, syncLocalAppointmentsWithSupabase } from '../services/calendarAppointmentService';

const AllAppointmentsTable = ({ onClose, isDarkMode }) => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortOrder, setSortOrder] = useState('asc'); // 'asc' o 'desc'
  const [syncStatus, setSyncStatus] = useState('idle'); // 'idle', 'syncing', 'success', 'error'
  const [supabaseStatus, setSupabaseStatus] = useState('checking');

  // Cargar citas del localStorage
  const loadAppointments = async () => {
    try {
      setLoading(true);
      console.log('📖 Cargando citas del calendario...');
      
      const result = await getAllCalendarAppointments();
      
      if (result.success) {
        setAppointments(result.appointments);
        setSupabaseStatus(result.source === 'supabase+local' ? 'connected' : 'disconnected');
        console.log(`✅ Citas cargadas: ${result.appointments.length} total, ${result.supabaseCount} de Supabase, ${result.localCount} locales`);
      } else {
        console.error('❌ Error cargando citas:', result.error);
        setAppointments([]);
        setSupabaseStatus('disconnected');
      }
    } catch (error) {
      console.error('❌ Error en carga de citas:', error);
      setAppointments([]);
      setSupabaseStatus('disconnected');
    } finally {
      setLoading(false);
    }
  };

  // Función para sincronizar citas locales con Supabase
  const handleSyncAppointments = async () => {
    try {
      setSyncStatus('syncing');
      console.log('🔄 Iniciando sincronización...');
      
      const result = await syncLocalAppointmentsWithSupabase();
      
      if (result.success) {
        setSyncStatus('success');
        console.log(`✅ Sincronización completada: ${result.synced}/${result.total} citas sincronizadas`);
        
        // Recargar citas después de la sincronización
        setTimeout(() => {
          loadAppointments();
          setSyncStatus('idle');
        }, 2000);
      } else {
        setSyncStatus('error');
        console.error('❌ Error en sincronización:', result.error);
        
        setTimeout(() => {
          setSyncStatus('idle');
        }, 3000);
      }
    } catch (error) {
      console.error('❌ Error en sincronización:', error);
      setSyncStatus('error');
      
      setTimeout(() => {
        setSyncStatus('idle');
      }, 3000);
    }
  };

  // Escuchar cambios en localStorage
  useEffect(() => {
    loadAppointments();

    // Escuchar cambios en localStorage
    const handleStorageChange = () => {
      loadAppointments();
    };
    
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('localStorageChange', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('localStorageChange', handleStorageChange);
    };
  }, []);

  const handleSortOrderChange = () => {
    const newOrder = sortOrder === 'asc' ? 'desc' : 'asc';
    setSortOrder(newOrder);
    
    // Reordenar las citas
    const sortedAppointments = [...appointments].sort((a, b) => {
      const numA = parseInt(a.employeeNumber) || 0;
      const numB = parseInt(b.employeeNumber) || 0;
      return newOrder === 'asc' ? numA - numB : numB - numA;
    });
    
    setAppointments(sortedAppointments);
  };

  // Procesar citas para mostrar en la tabla
  const processedAppointments = appointments.reduce((acc, appointment) => {
    const employeeNumber = appointment.employee_number || appointment.employeeNumber;
    const employeeName = appointment.employee_name || appointment.fullName;
    const dayName = appointment.day_name || appointment.day;
    const timeSlot = appointment.time_slot || appointment.time;
    
    if (!acc[employeeNumber]) {
      acc[employeeNumber] = {
        employeeNumber,
        fullName: employeeName,
        appointments: {
          domingo: [],
          lunes: [],
          martes: [],
          miércoles: [],
          jueves: [],
          viernes: [],
          sábado: []
        }
      };
    }
    
    // Mapear días en español
    const dayMapping = {
      'domingo': 'domingo',
      'lunes': 'lunes',
      'martes': 'martes',
      'miércoles': 'miércoles',
      'jueves': 'jueves',
      'viernes': 'viernes',
      'sábado': 'sábado'
    };
    
    const mappedDay = dayMapping[dayName.toLowerCase()];
    if (mappedDay && timeSlot) {
      acc[employeeNumber].appointments[mappedDay].push({
        time: timeSlot,
        date: appointment.day_date || appointment.date,
        id: appointment.id
      });
    }
    
      return acc;
    }, {});

  // Convertir a array y ordenar
  const sortedAppointments = Object.values(processedAppointments).sort((a, b) => {
        const numA = parseInt(a.employeeNumber) || 0;
        const numB = parseInt(b.employeeNumber) || 0;
        return sortOrder === 'asc' ? numA - numB : numB - numA;
      });

  // Filtrar por término de búsqueda
  const filteredAppointments = sortedAppointments.filter(appointment => {
    const searchText = searchTerm.toLowerCase();
    return (
      appointment.employeeNumber.toString().includes(searchText) ||
      appointment.fullName.toLowerCase().includes(searchText)
    );
  });



  return (
    <div 
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[9999] p-4" 
      onClick={onClose}
    >
      <div 
        className={`max-w-7xl w-full max-h-[95vh] overflow-y-auto p-6 rounded-2xl shadow-2xl animate-slide-in transform transition-all duration-300 ${
          isDarkMode ? 'glass-effect-dark text-white' : 'glass-effect text-gray-800'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header con estadísticas */}
        <div className="mb-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="text-2xl font-bold mb-2">📊 Tabla de Todas las Citas</h2>
              <div className="flex flex-wrap gap-4 text-sm">
                <span className="flex items-center gap-2">
                  👥 <strong>{filteredAppointments.length}</strong> empleados
                </span>
                <span className="flex items-center gap-2">
                  📅 <strong>{appointments.length}</strong> citas totales
                </span>
                <span className="flex items-center gap-2">
                  🔢 <strong>{Math.max(...filteredAppointments.map(a => parseInt(a.employeeNumber) || 0), 0)}</strong> número más alto
                </span>
                <span className="flex items-center gap-2">
                  🔢 <strong>{Math.min(...filteredAppointments.map(a => parseInt(a.employeeNumber) || 0), 999999)}</strong> número más bajo
            </span>
              </div>
      </div>

            {/* Botón de sincronización */}
            <div className="flex flex-col items-end gap-2">
        <button
                onClick={handleSyncAppointments}
                disabled={syncStatus === 'syncing'}
                className={`px-4 py-2 rounded-lg font-semibold transition-colors duration-200 ${
                  syncStatus === 'syncing' 
                    ? 'bg-gray-400 cursor-not-allowed' 
              : 'bg-blue-500 hover:bg-blue-600 text-white'
                } shadow-md`}
              >
                {syncStatus === 'syncing' ? '🔄 Sincronizando...' : '🔄 Sincronizar'}
              </button>
              
              {/* Indicador de estado de Supabase */}
              <div className="flex items-center gap-2 text-xs">
                <span className={`w-2 h-2 rounded-full ${
                  supabaseStatus === 'connected' ? 'bg-green-500' : 
                  supabaseStatus === 'checking' ? 'bg-yellow-500' : 'bg-red-500'
                }`}></span>
                <span className={
                  supabaseStatus === 'connected' ? 'text-green-600 dark:text-green-400' :
                  supabaseStatus === 'checking' ? 'text-yellow-600 dark:text-yellow-400' :
                  'text-red-600 dark:text-red-400'
                }>
                  {supabaseStatus === 'connected' ? '🌐 Conectado' :
                   supabaseStatus === 'checking' ? '⏳ Verificando...' :
                   '🔌 Offline'}
          </span>
              </div>
            </div>
          </div>
      </div>
      
        {/* Controles de filtro y ordenamiento */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6 p-4 bg-white/10 rounded-lg">
          {/* Filtro de búsqueda */}
          <div className="flex-1">
            <label className="block text-sm font-medium mb-2">
              🔍 Buscar por número o nombre:
            </label>
        <input
          type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar empleado..."
              className={`w-full px-3 py-2 rounded-lg border-2 transition-colors ${
            isDarkMode 
                  ? 'bg-white/20 border-white/30 text-white placeholder-white/50 focus:border-blue-400' 
                  : 'bg-white/80 border-gray-300 text-gray-800 placeholder-gray-500 focus:border-blue-500'
              } focus:outline-none`}
        />
      </div>

          {/* Ordenamiento */}
          <div className="flex flex-col sm:flex-row gap-2">
            <label className="block text-sm font-medium mb-2">
              📈 Ordenar por número:
            </label>
            <button
              onClick={handleSortOrderChange}
              className={`px-4 py-2 rounded-lg font-semibold transition-colors duration-200 ${
                sortOrder === 'asc'
                  ? 'bg-green-500 text-white hover:bg-green-600'
                  : 'bg-red-500 text-white hover:bg-red-600'
              } shadow-md`}
            >
              {sortOrder === 'asc' ? '⬆️ Menor a Mayor' : '⬇️ Mayor a Menor'}
            </button>
          </div>
        </div>

        {/* Contenido principal */}
        <div className="flex-1 overflow-auto">
          {/* Indicador de carga */}
          {loading && (
            <div className="flex items-center justify-center py-8">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-2"></div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Cargando citas...</p>
              </div>
            </div>
          )}

          {/* Tabla de citas */}
          {!loading && filteredAppointments.length > 0 && (
        <div className="overflow-x-auto">
              <table className="w-full min-w-full">
                <thead className="sticky top-0 z-10">
                  <tr className={`border-b-2 ${
                    isDarkMode ? 'border-gray-600 bg-gray-800/50' : 'border-gray-300 bg-gray-50'
                  }`}>
                    <th className="px-4 py-3 text-left font-semibold">Número de Empleado</th>
                    <th className="px-4 py-3 text-left font-semibold">Nombre</th>
                    <th className="px-4 py-3 text-center font-semibold">Domingo</th>
                    <th className="px-4 py-3 text-center font-semibold">Lunes</th>
                    <th className="px-4 py-3 text-center font-semibold">Martes</th>
                    <th className="px-4 py-3 text-center font-semibold">Miércoles</th>
                    <th className="px-4 py-3 text-center font-semibold">Jueves</th>
                    <th className="px-4 py-3 text-center font-semibold">Viernes</th>
                    <th className="px-4 py-3 text-center font-semibold">Sábado</th>
              </tr>
            </thead>
                <tbody>
                  {filteredAppointments.map((employee) => (
                    <tr key={employee.employeeNumber} className={`border-b ${
                      isDarkMode ? 'border-gray-700 hover:bg-gray-800/50' : 'border-gray-200 hover:bg-gray-50'
                    } transition-colors duration-150`}>
                      <td className="px-4 py-3 font-mono font-semibold">{employee.employeeNumber}</td>
                      <td className="px-4 py-3 font-medium">{employee.fullName}</td>
                      {['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'].map(day => (
                        <td key={day} className="px-2 py-3 text-center">
                          {employee.appointments[day].length > 0 ? (
                            <div className="space-y-1">
                              {employee.appointments[day].map((appointment, apptIndex) => (
                                <div key={apptIndex} className={`text-xs px-2 py-1 rounded ${
                                  isDarkMode 
                                    ? 'bg-blue-900/30 text-blue-200 border border-blue-700/30' 
                                    : 'bg-blue-100 text-blue-800 border border-blue-200'
                                }`}>
                                  {appointment.time}
                                </div>
                              ))}
                            </div>
                          ) : (
                            <span className="text-gray-400 dark:text-gray-500">-</span>
                          )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
          )}

          {/* Estado vacío */}
          {!loading && filteredAppointments.length === 0 && (
            <div className="text-center py-12">
              <div className="text-4xl mb-4">📝</div>
              <p className="text-gray-500 dark:text-gray-400 italic mb-2">
                {searchTerm ? 'No se encontraron empleados con ese criterio' : 'No hay citas programadas'}
              </p>
              <p className="text-xs text-gray-400 dark:text-gray-500">
                {searchTerm ? 'Intenta con otro término de búsqueda' : 'Las citas aparecerán aquí una vez que se programen'}
              </p>
            </div>
          )}
        </div>

        {/* Estadísticas */}
        {filteredAppointments.length > 0 && (
          <div className="mt-6 p-4 bg-white/10 rounded-lg">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-blue-500">
                  {filteredAppointments.length}
                </div>
                <div className="text-sm opacity-75">Total Empleados</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-green-500">
                  {filteredAppointments.reduce((total, emp) => 
                    total + Object.values(emp.appointments).flat().length, 0
                  )}
                </div>
                <div className="text-sm opacity-75">Total Citas</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-purple-500">
                  {Math.max(...filteredAppointments.map(emp => parseInt(emp.employeeNumber) || 0))}
                </div>
                <div className="text-sm opacity-75">Número Mayor</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-orange-500">
                  {Math.min(...filteredAppointments.map(emp => parseInt(emp.employeeNumber) || 0))}
                </div>
                <div className="text-sm opacity-75">Número Menor</div>
              </div>
            </div>
        </div>
      )}

        {/* Botón de cerrar */}
        <div className="mt-6 text-center">
          <button
            onClick={onClose}
            className="py-3 px-8 rounded-lg font-semibold transition-colors duration-200 bg-gray-500 text-white hover:bg-gray-600 shadow-md"
          >
            Cerrar Tabla
          </button>
        </div>
      </div>
    </div>
  );
};

export default AllAppointmentsTable;