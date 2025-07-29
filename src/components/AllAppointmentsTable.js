import React, { useState, useEffect } from 'react';
import { subscribeToAllAppointments } from '../services/appointmentService';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

const AllAppointmentsTable = ({ isDarkMode }) => {
  const [allAppointments, setAllAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterEmployeeNumber, setFilterEmployeeNumber] = useState('');
  const [filterName, setFilterName] = useState('');
  const [sortOrder, setSortOrder] = useState('asc');
  const [selectedWeek, setSelectedWeek] = useState(null); // Semana seleccionada

  const daysOfWeek = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

  // Función para alternar el orden de clasificación por número de empleado
  const toggleSortOrder = () => {
    setSortOrder(prevOrder => prevOrder === 'asc' ? 'desc' : 'asc');
  };

  // Suscribirse a cambios en tiempo real de todas las citas
  useEffect(() => {
    console.log('Iniciando suscripción a todas las citas...');
    const unsubscribe = subscribeToAllAppointments((appointments) => {
      console.log('Citas recibidas de Firebase:', appointments.length);
      console.log('Primeras 3 citas:', appointments.slice(0, 3));
      
      // Verificar que las citas tienen la estructura correcta
      const validAppointments = appointments.filter(appt => 
        appt.employeeNumber && appt.fullName && appt.day && appt.time
      );
      
      console.log('Citas válidas:', validAppointments.length);
      setAllAppointments(validAppointments);
      setLoading(false);
    });
    
    return () => {
      console.log('Desuscribiendo de Firebase...');
      unsubscribe();
    };
  }, []);

  // Función para obtener citas del localStorage como respaldo (solo para compatibilidad)
  const getLocalStorageAppointments = () => {
    try {
      const storedAppointments = JSON.parse(localStorage.getItem('appointments')) || [];
      return storedAppointments;
    } catch (error) {
      console.error('Error al leer citas del localStorage:', error);
      return [];
    }
  };

  // Función para calcular la semana de una fecha (domingo a sábado)
  const getWeekOfDate = (date) => {
    const targetDate = new Date(date);
    const startDate = new Date(2025, 6, 27); // Domingo 27 de julio
    
    // Calcular cuántas semanas han pasado desde el domingo 27 de julio
    const timeDiff = targetDate.getTime() - startDate.getTime();
    const daysDiff = Math.floor(timeDiff / (1000 * 3600 * 24));
    const weeksPassed = Math.floor(daysDiff / 7);
    
    // Calcular el domingo de la semana de la fecha
    const weekSunday = new Date(startDate);
    weekSunday.setDate(startDate.getDate() + (weeksPassed * 7));
    
    // Calcular el sábado de la semana
    const weekSaturday = new Date(weekSunday);
    weekSaturday.setDate(weekSunday.getDate() + 6);
    
    return {
      weekStart: weekSunday,
      weekEnd: weekSaturday,
      weekNumber: weeksPassed
    };
  };

  // Función para agrupar citas por semana
  const groupAppointmentsByWeek = (appointments) => {
    const weekGroups = {};
    
    appointments.forEach(appointment => {
      // Usar la fecha de la cita o la fecha de creación
      let appointmentDate;
      if (appointment.fullDate) {
        appointmentDate = new Date(appointment.fullDate);
      } else if (appointment.date) {
        appointmentDate = new Date(appointment.date);
      } else {
        appointmentDate = new Date(); // Fecha actual como fallback
      }
      
      const weekInfo = getWeekOfDate(appointmentDate);
      const weekKey = `${weekInfo.weekStart.toISOString().split('T')[0]}_${weekInfo.weekEnd.toISOString().split('T')[0]}`;
      
      if (!weekGroups[weekKey]) {
        weekGroups[weekKey] = {
          weekStart: weekInfo.weekStart,
          weekEnd: weekInfo.weekEnd,
          weekNumber: weekInfo.weekNumber,
          appointments: []
        };
      }
      
      weekGroups[weekKey].appointments.push(appointment);
    });
    
    return weekGroups;
  };

  // Función para generar el label de la semana
  const getWeekLabel = (weekStart, weekEnd) => {
    const startStr = weekStart.toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'long'
    });
    const endStr = weekEnd.toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'long'
    });
    
    return `Semana del ${startStr} al ${endStr}`;
  };

  // Combinar citas de Firebase y localStorage (Firebase tiene prioridad)
  useEffect(() => {
    const combineAppointments = () => {
      // Obtener citas de localStorage solo como respaldo
      const localAppointments = getLocalStorageAppointments();
      
      // Firebase tiene prioridad, localStorage solo como respaldo para citas muy antiguas
      const combinedAppointments = [...allAppointments, ...localAppointments];
      
      // Eliminar duplicados basándose en employeeNumber, day y time
      // Firebase tiene prioridad sobre localStorage
      const uniqueAppointments = combinedAppointments.filter((appointment, index, self) => {
        const firstIndex = self.findIndex(a => 
          a.employeeNumber === appointment.employeeNumber && 
          a.day === appointment.day && 
          a.time === appointment.time
        );
        // Si es de Firebase (tiene id), tiene prioridad
        if (appointment.id) {
          return index === firstIndex;
        }
        // Si es de localStorage, solo incluir si no hay una versión de Firebase
        return index === firstIndex && !self.some(a => 
          a.id && a.employeeNumber === appointment.employeeNumber && 
          a.day === appointment.day && 
          a.time === appointment.time
        );
      });
      
      setAllAppointments(uniqueAppointments);
    };

    combineAppointments();
  }, [allAppointments]);

  // Agrupar citas por semana
  const weekGroups = groupAppointmentsByWeek(allAppointments);
  
  // Ordenar las semanas por fecha (más reciente primero)
  const sortedWeekKeys = Object.keys(weekGroups).sort((a, b) => {
    const weekA = weekGroups[a];
    const weekB = weekGroups[b];
    return weekB.weekNumber - weekA.weekNumber;
  });

  // Filtrar citas por semana seleccionada
  const filteredAppointments = selectedWeek 
    ? weekGroups[selectedWeek]?.appointments || []
    : allAppointments;

  // Función para obtener la fecha de agendamiento (cuándo se creó la cita)
  const getAppointmentDate = (appointments) => {
    if (!appointments || appointments.length === 0) return '-';
    const schedulingDates = [];
    appointments.forEach(appt => {
      if (appt.date) {
        schedulingDates.push(appt.date);
      } else if (appt.createdAt) {
        try {
          const createdDate = new Date(appt.createdAt);
          if (!isNaN(createdDate.getTime())) {
            schedulingDates.push(createdDate.toLocaleDateString('es-ES', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric'
            }));
          }
        } catch {}
      } else if (appt.timestamp) {
        try {
          const timestampDate = new Date(appt.timestamp);
          if (!isNaN(timestampDate.getTime())) {
            schedulingDates.push(timestampDate.toLocaleDateString('es-ES', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric'
            }));
          }
        } catch {}
      } else if (appt.id) {
        try {
          if (appt.id.length > 20) {
            const timestampStr = appt.id.slice(-10);
            const timestamp = parseInt(timestampStr, 16);
            if (!isNaN(timestamp)) {
              const inferredDate = new Date(timestamp * 1000);
              if (!isNaN(inferredDate.getTime())) {
                const formattedDate = inferredDate.toLocaleDateString('es-ES', {
                  day: '2-digit',
                  month: '2-digit',
                  year: 'numeric'
                });
                schedulingDates.push(formattedDate);
              }
            }
          }
        } catch {}
      }
    });
    if (schedulingDates.length === 0) {
      return new Date().toLocaleDateString('es-ES', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });
    }
    try {
      const parsedDates = schedulingDates.map(d => new Date(d)).filter(d => !isNaN(d.getTime()));
      if (parsedDates.length === 0) {
        return new Date().toLocaleDateString('es-ES', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric'
        });
      }
      const latestDate = new Date(Math.max(...parsedDates));
      return latestDate.toLocaleDateString('es-ES', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });
    } catch {
      return new Date().toLocaleDateString('es-ES', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });
    }
  };

  // Agrupar citas filtradas por empleado
  const groupedAppointments = filteredAppointments.reduce((acc, appt) => {
    const employeeKey = `${appt.employeeNumber}-${appt.fullName}`;
    if (!acc[employeeKey]) {
      acc[employeeKey] = {
        employeeNumber: appt.employeeNumber,
        fullName: appt.fullName,
        appointments: [],
        days: {}
      };
    }
    acc[employeeKey].appointments.push(appt);
    acc[employeeKey].days[appt.day] = appt.time;
    return acc;
  }, {});

  // Convertir a array y ordenar por número de empleado
  const employeeRows = Object.values(groupedAppointments)
    .filter(employee => {
      const matchesEmployee = filterEmployeeNumber ? 
        employee.employeeNumber.includes(filterEmployeeNumber) : true;
      const matchesName = filterName ? 
        employee.fullName.toLowerCase().includes(filterName.toLowerCase()) : true;
      return matchesEmployee && matchesName;
    })
    .sort((a, b) => {
      const numA = parseInt(a.employeeNumber) || 0;
      const numB = parseInt(b.employeeNumber) || 0;
      return sortOrder === 'asc' ? numA - numB : numB - numA;
    });

  // Función para exportar la tabla a Excel
  const handleExportExcel = () => {
    const headers = [
      'Fecha de Agendamiento',
      'Número de Empleado',
      'Nombre',
      ...daysOfWeek
    ];
    const data = employeeRows.map(employee => [
      getAppointmentDate(employee.appointments),
      employee.employeeNumber,
      employee.fullName,
      ...daysOfWeek.map(day => employee.days[day] || '-')
    ]);
    const ws = XLSX.utils.aoa_to_sheet([headers, ...data]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Citas');
    const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
    saveAs(blob, 'citas_agendadas.xlsx');
  };

  if (loading) {
    return (
      <div className={`p-6 rounded-2xl shadow-lg max-w-2xl mx-auto mt-8 animate-slide-in ${isDarkMode ? 'glass-effect-dark text-white' : 'glass-effect text-gray-800'}`}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p>Cargando citas...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`p-6 rounded-2xl shadow-lg max-w-full mx-auto mt-8 overflow-x-auto animate-slide-in ${isDarkMode ? 'glass-effect-dark text-white' : 'glass-effect text-gray-800'}`}>
      <h2 className="text-2xl font-semibold mb-6 text-center">Todas las Citas Agendadas</h2>
      
      {/* Información de sincronización */}
      <div className={`mb-4 p-3 rounded-lg text-center text-sm ${isDarkMode ? 'bg-blue-900/50 text-blue-200' : 'bg-blue-100 text-blue-800'}`}>
        <p>🔄 Sincronizado en tiempo real con todos los dispositivos</p>
        <p>📊 Mostrando {allAppointments.length} citas de todos los usuarios</p>
        {loading && <p>⏳ Cargando citas...</p>}
      </div>
      
      {/* Botones de semanas */}
      <div className="mb-4 flex flex-wrap gap-3 justify-center">
        {sortedWeekKeys.map((weekKey, idx) => (
          <button
            key={weekKey}
            onClick={() => setSelectedWeek(weekKey)}
            className={`px-4 py-2 rounded-lg font-semibold transition-all duration-200 shadow-md hover:shadow-lg border-2 ${
              selectedWeek === weekKey
                ? isDarkMode
                  ? 'bg-green-600 border-green-700 text-white'
                  : 'bg-green-500 border-green-600 text-white'
                : isDarkMode
                  ? 'bg-gray-700 border-gray-500 text-white'
                  : 'bg-gray-100 border-gray-300 text-gray-800'
            }`}
          >
            {getWeekLabel(weekGroups[weekKey].weekStart, weekGroups[weekKey].weekEnd)}
            <span className="ml-2 text-xs">
              ({weekGroups[weekKey].appointments.length} citas)
            </span>
          </button>
        ))}
        {selectedWeek && (
          <button
            onClick={() => setSelectedWeek(null)}
            className={`px-4 py-2 rounded-lg font-semibold transition-all duration-200 shadow-md hover:shadow-lg border-2 ${
              isDarkMode
                ? 'bg-red-600 border-red-700 text-white'
                : 'bg-red-500 border-red-600 text-white'
            }`}
          >
            Mostrar Todas ({allAppointments.length} citas)
          </button>
        )}
      </div>

      {/* Botón de ordenamiento y exportar */}
      <div className="mb-4 flex flex-col sm:flex-row justify-center gap-4">
        <button
          onClick={toggleSortOrder}
          className={`px-6 py-3 rounded-lg font-semibold transition-all duration-200 flex items-center gap-2 shadow-md hover:shadow-lg ${
            isDarkMode 
              ? 'bg-blue-600 hover:bg-blue-700 text-white' 
              : 'bg-blue-500 hover:bg-blue-600 text-white'
          }`}
        >
          <span>Ordenar por No. Empleado</span>
          <span className="text-lg">
            {sortOrder === 'asc' ? '↑' : '↓'}
          </span>
        </button>
        <button
          onClick={handleExportExcel}
          className={`px-6 py-3 rounded-lg font-semibold transition-all duration-200 flex items-center gap-2 shadow-md hover:shadow-lg ${
            isDarkMode 
              ? 'bg-green-600 hover:bg-green-700 text-white' 
              : 'bg-green-500 hover:bg-green-600 text-white'
          }`}
        >
          <span>Descargar Excel</span>
          <span className="text-lg">📥</span>
        </button>
      </div>
      
      <p className="text-center text-sm mb-4 opacity-70">
        📊 Tabla ordenada por número de empleado ({sortOrder === 'asc' ? 'ascendente' : 'descendente'})
      </p>
      
      {/* Filtros */}
      <div className="mb-6 flex flex-col sm:flex-row gap-4">
        <input
          type="text"
          placeholder="Filtrar por No. Empleado"
          value={filterEmployeeNumber}
          onChange={(e) => setFilterEmployeeNumber(e.target.value)}
          className={`w-full sm:flex-grow px-4 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 transition ${
            isDarkMode 
              ? 'bg-gray-700 border-gray-600 text-white focus:ring-blue-400' 
              : 'bg-gray-50 border-gray-300 text-gray-800 focus:ring-blue-500'
          }`}
        />
        <input
          type="text"
          placeholder="Filtrar por Nombre"
          value={filterName}
          onChange={(e) => setFilterName(e.target.value)}
          className={`w-full sm:flex-grow px-4 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 transition ${
            isDarkMode 
              ? 'bg-gray-700 border-gray-600 text-white focus:ring-blue-400' 
              : 'bg-gray-50 border-gray-300 text-gray-800 focus:ring-blue-500'
          }`}
        />
      </div>

      {/* Tabla */}
      {employeeRows.length > 0 ? (
        <div className="overflow-x-auto">
          <table className={`min-w-full border rounded-lg overflow-hidden ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
            <thead className={`${isDarkMode ? 'bg-gray-700' : 'bg-gray-100'}`}>
              <tr>
                <th className={`py-3 px-4 text-left text-sm font-medium uppercase tracking-wider border-b ${isDarkMode ? 'border-gray-600 text-gray-300' : 'border-gray-200 text-gray-600'} sticky left-0 ${isDarkMode ? 'bg-gray-700' : 'bg-gray-100'} z-10`}>
                  Fecha de Agendamiento
                </th>
                <th className={`py-3 px-4 text-left text-sm font-medium uppercase tracking-wider border-b ${isDarkMode ? 'border-gray-600 text-gray-300' : 'border-gray-200 text-gray-600'} sticky left-32 ${isDarkMode ? 'bg-gray-700' : 'bg-gray-100'} z-10`}>
                  Número de Empleado
                </th>
                <th className={`py-3 px-4 text-left text-sm font-medium uppercase tracking-wider border-b ${isDarkMode ? 'border-gray-600 text-gray-300' : 'border-gray-200 text-gray-600'} sticky left-56 ${isDarkMode ? 'bg-gray-700' : 'bg-gray-100'} z-10`}>
                  Nombre
                </th>
                {daysOfWeek.map((day) => (
                  <th
                    key={day}
                    className={`py-3 px-4 text-left text-sm font-medium uppercase tracking-wider border-b ${isDarkMode ? 'border-gray-600 text-gray-300' : 'border-gray-200 text-gray-600'}`}
                  >
                    {day}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className={`divide-y ${isDarkMode ? 'divide-gray-700' : 'divide-gray-200'}`}>
              {employeeRows.map((employee, index) => (
                <tr key={index} className={`${isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-50'} transition-colors duration-200`}>
                  <td className={`py-3 px-4 whitespace-nowrap text-sm ${isDarkMode ? 'text-white' : 'text-gray-800'} sticky left-0 ${isDarkMode ? 'bg-gray-800' : 'bg-white'} z-10`}>
                    {getAppointmentDate(employee.appointments)}
                  </td>
                  <td className={`py-3 px-4 whitespace-nowrap text-sm font-medium ${isDarkMode ? 'text-white' : 'text-gray-800'} sticky left-32 ${isDarkMode ? 'bg-gray-800' : 'bg-white'} z-10`}>
                    {employee.employeeNumber}
                  </td>
                  <td className={`py-3 px-4 whitespace-nowrap text-sm ${isDarkMode ? 'text-white' : 'text-gray-800'} sticky left-56 ${isDarkMode ? 'bg-gray-800' : 'bg-white'} z-10`}>
                    {employee.fullName}
                  </td>
                  {daysOfWeek.map((day) => (
                    <td key={day} className={`py-3 px-4 whitespace-nowrap text-sm ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                      {employee.days[day] || '-'}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="text-center py-8">
          <p className="text-lg mb-2">No se encontraron citas</p>
          <p className="text-sm opacity-70">
            {filterEmployeeNumber || filterName 
              ? 'Intenta ajustar los filtros de búsqueda' 
              : 'No hay citas agendadas en el sistema'
            }
          </p>
        </div>
      )}

      {/* Información adicional */}
      <div className="mt-6 text-center text-sm opacity-70">
        <p>• La tabla muestra todas las citas agendadas en tiempo real</p>
        <p>• La columna "Fecha de Agendamiento" muestra cuándo el empleado reservó sus citas</p>
        <p>• Usa los filtros para buscar empleados específicos</p>
        <p>• Haz clic en "Ordenar por No. Empleado" para cambiar entre ascendente (↑) y descendente (↓)</p>
        <p>• Haz clic en "Descargar Excel" para exportar la tabla</p>
        <p>• Haz clic en los botones de semana para filtrar por semana</p>
        <p>• Los datos se actualizan automáticamente desde todos los dispositivos</p>
      </div>
    </div>
  );
};

export default AllAppointmentsTable;