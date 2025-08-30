import React, { useState, useEffect } from 'react';
import { createCalendarAppointment, subscribeToCalendarAppointments, isCalendarSlotAvailable } from '../services/calendarAppointmentService';
import { incrementGlobalUsageStat } from '../services/statsService';

const AppointmentScheduler = ({ employeeData, onNavigate }) => {
  const [selectedSlots, setSelectedSlots] = useState({});
  const [allAppointments, setAllAppointments] = useState([]);
  const [selectedDay, setSelectedDay] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [currentWeek, setCurrentWeek] = useState([]);

  // Suscribirse a cambios en tiempo real de todas las citas del calendario
  useEffect(() => {
    const unsubscribe = subscribeToCalendarAppointments((appointments) => {
      setAllAppointments(appointments);
    });

    return () => {
      if (unsubscribe && typeof unsubscribe === 'function') {
        unsubscribe();
      }
    };
  }, []);

  // Actualizar la semana automáticamente
  useEffect(() => {
    const updateWeek = () => {
      const week = generateCurrentWeek();
      setCurrentWeek(week);
    };

    // Actualizar la semana inicialmente
    updateWeek();

    // Configurar un intervalo para actualizar la semana cada domingo a las 00:00
    const checkAndUpdateWeek = () => {
      const now = new Date();
      const isSunday = now.getDay() === 0; // 0 = domingo
      const isMidnight = now.getHours() === 0 && now.getMinutes() === 0;
      
      if (isSunday && isMidnight) {
        console.log('🔄 Es domingo a medianoche, actualizando semana...');
        updateWeek();
      }
    };

    // Verificar cada minuto si es domingo a medianoche
    const interval = setInterval(checkAndUpdateWeek, 60000); // 60000 ms = 1 minuto

    return () => clearInterval(interval);
  }, []);

  // Generar la semana actual automáticamente
  const generateCurrentWeek = () => {
    const today = new Date();
    const days = [];
    const dayNames = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
    
    // Calcular el domingo de la semana actual
    const currentDay = today.getDay(); // 0 = domingo, 1 = lunes, etc.
    const daysFromSunday = currentDay; // Cuántos días han pasado desde el domingo
    
    const startDate = new Date(today);
    startDate.setDate(today.getDate() - daysFromSunday); // Retroceder al domingo
    
    // Generar la semana completa (domingo a sábado)
    for (let i = 0; i < 7; i++) {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + i);
      
      days.push({
        date: date,
        dayName: dayNames[date.getDay()],
        fullDate: date.toISOString().split('T')[0],
        fullDateString: date.toLocaleDateString('es-ES', {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        }),
        isToday: date.toDateString() === today.toDateString()
      });
    }
    
    return days;
  };

  const generateTimeSlots = () => {
    const slots = [];
    for (let i = 0; i < 24; i++) {
      const hour = i % 12 === 0 ? 12 : i % 12;
      const ampm = i < 12 ? 'AM' : 'PM';
      
      if (hour === 3 && ampm === 'PM') {
        continue;
      } else if (hour === 1 && ampm === 'PM') {
        slots.push('1:30 PM');
      } else if (hour === 2 && ampm === 'PM') {
        slots.push('2:30 PM');
      } else {
        slots.push(`${hour}:00 ${ampm}`);
      }
    }
    return slots;
  };

  const handleSlotSelect = (dayKey, time) => {
    setSelectedSlots((prevSelectedSlots) => {
      const newSlots = { ...prevSelectedSlots };
      if (newSlots[dayKey] === time) {
        delete newSlots[dayKey];
      } else {
        newSlots[dayKey] = time;
      }
      return newSlots;
    });
  };

  const handleConfirmAppointments = async () => {
    console.log('🔍 INICIO: handleConfirmAppointments ejecutándose...');
    console.log('🔍 employeeData:', employeeData);
    console.log('🔍 selectedSlots:', selectedSlots);
    
    if (!employeeData || !employeeData.employeeNumber || !employeeData.fullName || !employeeData.phoneNumber) {
      console.log('❌ Datos de empleado incompletos');
      setError('Por favor, completa tus datos de empleado primero.');
      return;
    }

    console.log('✅ Datos de empleado válidos, iniciando proceso...');
    setLoading(true);
    setError('');

    try {
      const newAppointmentsToSave = [];
      let conflictsFound = false;

      console.log('🔍 Iniciando verificación de slots...');
      for (const dayKey of Object.keys(selectedSlots)) {
        const time = selectedSlots[dayKey];
        const dayData = availableDays.find(day => day.fullDate === dayKey);
        console.log(`🔍 Verificando slot: ${dayKey} - ${time}`);

        // Verificar si el empleado ya tiene una cita en ese día usando la nueva estructura del calendario
        const employeeAppointmentsForDay = allAppointments.filter(
          (appt) => {
            return appt.employee_number === employeeData.employeeNumber && 
                   appt.day_date === dayData.fullDate && 
                   appt.status === 'confirmed';
          }
        );
        console.log(`🔍 Citas del empleado para ${dayData.dayName}:`, employeeAppointmentsForDay.length);
        
        if (employeeAppointmentsForDay.length > 0) {
          console.log('❌ Conflicto: Empleado ya tiene cita en este día');
          setError('Ya tienes una cita programada para este día.');
          conflictsFound = true;
          break;
        }

        // Verificar si el slot está disponible (por fecha y hora exacta)
        console.log(`🔍 Verificando disponibilidad para ${dayData.fullDate} ${time}...`);
        const isAvailable = await isCalendarSlotAvailable(dayData.fullDate, time);
        console.log(`🔍 Slot disponible: ${isAvailable}`);
        
        if (!isAvailable) {
          console.log('❌ Conflicto: Slot no disponible');
          setError(`El horario ${time} del ${dayData.fullDateString} ya no está disponible.`);
          conflictsFound = true;
          break;
        }

        newAppointmentsToSave.push({
          employeeNumber: employeeData.employeeNumber,
          employeeName: employeeData.fullName,
          dayName: dayData.dayName,
          dayDate: dayData.fullDate,
          timeSlot: time,
          service: 'Entrenamiento',
          notes: `Empleado: ${employeeData.fullName} (${employeeData.employeeNumber})`
        });
      }

      if (!conflictsFound && newAppointmentsToSave.length > 0) {
        console.log('✅ Sin conflictos, procediendo a crear citas...');
        console.log('🔍 Citas a crear:', newAppointmentsToSave);
        
        try {
          // 🌐 MODO ONLINE: Crear todas las citas en Supabase usando el servicio del calendario
          console.log('🔍 Iniciando creación de citas en el calendario...');
          for (const appointment of newAppointmentsToSave) {
            console.log(`🔍 Creando cita del calendario:`, appointment);
            const result = await createCalendarAppointment(appointment);
            console.log(`✅ Cita del calendario creada con resultado:`, result);
            
            if (!result.success) {
              throw new Error(`Error creando cita: ${result.error}`);
            }
          }

          setSelectedSlots({});
          
          // 🔌 MODO OFFLINE: Intentar registrar estadísticas (opcional)
          try {
            const currentUserId = localStorage.getItem('loggedInUser') || 'temp_user';
            await incrementGlobalUsageStat('citas', currentUserId);
          } catch (error) {
            console.log('🔌 Estadísticas no disponibles en modo offline:', error);
          }
          
          // Mostrar mensaje de éxito
          alert(`¡${newAppointmentsToSave.length} cita(s) agendada(s) con éxito!`);
          
          // 🔄 REDIRIGIR AUTOMÁTICAMENTE A "VER CITAS"
          console.log('✅ Citas confirmadas, redirigiendo a ver citas...');
          if (onNavigate) {
            onNavigate('myAppointments');
          }
        } catch (error) {
          console.error('❌ Error al crear citas:', error);
          setError('Error al crear las citas. Por favor, intenta de nuevo.');
        }
      }
    } catch (error) {
      console.error('Error al confirmar citas:', error);
      setError('Error al crear las citas. Por favor, intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  const getDayIcon = (dayName) => {
    const icons = {
      'Lunes': '🌅',
      'Martes': '☀️',
      'Miércoles': '🌤️',
      'Jueves': '⛅',
      'Viernes': '🌅',
      'Sábado': '🎉',
      'Domingo': '😴'
    };
    return icons[dayName] || '📅';
  };

  const isSlotTaken = (fullDate, time) => {
    // Contar cuántas citas hay para esa fecha y hora exacta usando la nueva estructura del calendario
    const count = allAppointments.filter(appt => {
      // Verificar si la cita está en la misma fecha y horario
      return appt.day_date === fullDate && appt.time_slot === time && appt.status === 'confirmed';
    }).length;
    
    return count >= 35; // Máximo 35 personas por horario
  };

  const isSlotSelected = (dayKey, time) => {
    return selectedSlots[dayKey] === time;
  };

  const availableDays = currentWeek.length > 0 ? currentWeek : generateCurrentWeek();

  // Información de la semana actual automática
  const getCurrentWeekInfo = () => {
    const today = new Date();
    
    // Calcular el domingo de la semana actual
    const currentDay = today.getDay(); // 0 = domingo, 1 = lunes, etc.
    const daysFromSunday = currentDay; // Cuántos días han pasado desde el domingo
    
    const startDate = new Date(today);
    startDate.setDate(today.getDate() - daysFromSunday); // Retroceder al domingo
    
    const endDate = new Date(startDate);
    endDate.setDate(startDate.getDate() + 6); // Avanzar al sábado
    
    const startDateStr = startDate.toLocaleDateString('es-ES', { 
      weekday: 'long', 
      day: 'numeric', 
      month: 'long' 
    });
    
    const endDateStr = endDate.toLocaleDateString('es-ES', { 
      weekday: 'long', 
      day: 'numeric', 
      month: 'long' 
    });
    
    return `Semana actual: ${startDateStr} al ${endDateStr}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-800 p-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">🏋️‍♂️ Agendar Cita de Gimnasio</h1>
          <p className="text-blue-100">Selecciona los días y horarios que prefieras</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Panel del Calendario */}
          <div className="bg-gradient-to-br from-blue-500/90 to-purple-600/90 backdrop-blur-sm rounded-xl shadow-lg text-white p-6">
            <div className="text-center mb-6">
              <div className="text-4xl mb-2">📅</div>
              <h2 className="text-2xl font-bold mb-2">Calendario</h2>
              <p className="text-blue-100 mb-1">Semana actual</p>
              <p className="text-sm text-blue-200 mb-2">Selecciona el día y horario que prefieras</p>
              <div className="text-xs text-blue-300 bg-white/10 rounded-lg p-2">
                <p>🔄 {getCurrentWeekInfo()}</p>
                <p>📅 Semana: Domingo a Sábado</p>
              </div>
            </div>

            {/* Lista de días */}
            <div className="space-y-3 mb-6">
              {availableDays.map((day) => (
                <button
                  key={day.fullDate}
                  onClick={() => setSelectedDay(day.fullDate)}
                  className={`w-full p-4 rounded-lg transition-all duration-200 text-left ${
                    selectedDay === day.fullDate
                      ? 'bg-purple-600 text-white shadow-lg'
                      : 'bg-white/20 text-white hover:bg-white/30'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-bold text-lg">{day.dayName}</div>
                      <div className="text-sm opacity-90">{day.fullDateString}</div>
                    </div>
                    <div className="text-2xl">{getDayIcon(day.dayName)}</div>
                  </div>
                </button>
              ))}
            </div>

            {/* Botón de Confirmar */}
            <button
              onClick={handleConfirmAppointments}
              disabled={Object.keys(selectedSlots).length === 0 || loading}
              className={`w-full py-3 px-8 rounded-lg font-bold text-lg shadow-md transition-colors ${
                Object.keys(selectedSlots).length > 0 && !loading
                  ? 'bg-white text-blue-600 hover:bg-gray-100'
                  : 'bg-gray-400 text-gray-600 cursor-not-allowed'
              }`}
            >
              {loading ? 'Confirmando...' : 
               Object.keys(selectedSlots).length > 0 
                 ? `Confirmar ${Object.keys(selectedSlots).length} Cita${Object.keys(selectedSlots).length > 1 ? 's' : ''}`
                 : 'Selecciona horarios'
              }
            </button>

            {/* Resumen de Selecciones */}
            {Object.keys(selectedSlots).length > 0 && (
              <div className="mt-6 bg-white/20 backdrop-blur-sm rounded-lg p-4">
                <h3 className="text-lg font-bold mb-3">📋 Citas Seleccionadas</h3>
                <div className="space-y-2">
                  {Object.entries(selectedSlots).map(([dayKey, time]) => {
                    const dayData = availableDays.find(day => day.fullDate === dayKey);
                    return (
                      <div key={dayKey} className="flex items-center justify-between bg-white/20 rounded-lg p-2">
                        <div className="flex items-center space-x-2">
                          <span className="text-xl">{getDayIcon(dayData.dayName)}</span>
                          <span className="font-medium">{dayData.dayName}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="text-sm">{time}</span>
                          <button
                            onClick={() => handleSlotSelect(dayKey, time)}
                            className="bg-red-500 text-white p-1 rounded text-xs hover:bg-red-600"
                          >
                            ✕
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
                
                {/* 🔌 BOTÓN CONFIRMAR CITAS */}
                <div className="mt-4 pt-4 border-t border-white/20">
                  <button
                    onClick={handleConfirmAppointments}
                    disabled={loading}
                    className={`w-full py-3 px-6 rounded-lg font-bold text-lg transition-all duration-300 ${
                      loading
                        ? 'bg-gray-500 cursor-not-allowed'
                        : 'bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 hover:scale-105 shadow-lg'
                    } text-white`}
                  >
                    {loading ? (
                      <span className="flex items-center justify-center space-x-2">
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                        <span>Confirmando...</span>
                      </span>
                    ) : (
                      <span className="flex items-center justify-center space-x-2">
                        <span>✅</span>
                        <span>Confirmar {Object.keys(selectedSlots).length} Cita(s)</span>
                      </span>
                    )}
                  </button>
                  
                  {/* 🔌 Mostrar errores si los hay */}
                  {error && (
                    <div className="mt-3 p-3 bg-red-500/20 border border-red-500/30 rounded-lg">
                      <p className="text-red-200 text-sm">{error}</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Panel de Horarios */}
          <div className="max-w-4xl w-full">
            {selectedDay ? (
              <div className="bg-gradient-to-br from-blue-500/90 to-purple-600/90 backdrop-blur-sm rounded-xl shadow-lg text-white p-6">
                <div className="text-center mb-6">
                  <h3 className="text-2xl font-bold mb-2">
                    {getDayIcon(availableDays.find(day => day.fullDate === selectedDay)?.dayName)} 
                    {availableDays.find(day => day.fullDate === selectedDay)?.fullDateString}
                  </h3>
                  <p className="text-blue-100">Selecciona el horario que prefieras</p>
                </div>

                {/* Grid de horarios en 6 columnas */}
                <div className="grid grid-cols-6 gap-3 max-h-96 overflow-y-auto">
                  {generateTimeSlots().map((time) => {
                    const dayData = availableDays.find(day => day.fullDate === selectedDay);
                    const isTaken = isSlotTaken(dayData.fullDate, time);
                    const isSelected = isSlotSelected(selectedDay, time);
                    const isEmployeeAppointment = allAppointments.some(
                      appt => appt.employeeNumber === employeeData?.employeeNumber && 
                             appt.day === dayData.dayName && appt.time === time
                    );
                    
                    return (
                      <button
                        key={`${selectedDay}-${time}`}
                        onClick={() => !isTaken && handleSlotSelect(selectedDay, time)}
                        disabled={isTaken && !isEmployeeAppointment}
                        className={`py-3 px-2 rounded-lg transition-all duration-300 font-medium text-sm ${
                          isSelected
                            ? 'bg-white text-blue-600 shadow-lg scale-105'
                            : isTaken
                            ? isEmployeeAppointment
                              ? 'bg-green-500/50 text-green-200 cursor-pointer'
                              : 'bg-red-500/50 text-red-200 cursor-not-allowed opacity-50'
                            : 'bg-white/20 text-white hover:bg-white/30 border border-white/20 hover:scale-105'
                        }`}
                      >
                        {isSelected ? 'Seleccionado' : 
                         isTaken ? (isEmployeeAppointment ? 'Tu cita' : 'Ocupado') : time}
                      </button>
                    );
                  })}
                </div>

                {/* Información adicional */}
                <div className="mt-6 text-center text-sm text-blue-100">
                  <p>• Horarios disponibles en blanco</p>
                  <p>• Horarios ocupados en rojo</p>
                  <p>• Tu cita en verde</p>
                  <p>• Solo puedes seleccionar un horario por día</p>
                  <p>• Las citas se sincronizan en tiempo real</p>
                </div>
              </div>
            ) : (
              <div className="bg-gradient-to-br from-blue-500/90 to-purple-600/90 backdrop-blur-sm rounded-xl shadow-lg text-white p-8 text-center">
                <div className="text-6xl mb-4">📅</div>
                <h3 className="text-2xl font-bold mb-2">Selecciona un día</h3>
                <p className="text-blue-100">Haz clic en cualquier día del calendario para ver los horarios disponibles</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AppointmentScheduler;