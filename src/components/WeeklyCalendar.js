import React, { useState, useEffect } from 'react';
import { testSupabaseConnection } from '../services/calendarAppointmentService';

const WeeklyCalendar = ({ isDarkMode, onClose, employeeData }) => {
  const [currentWeek, setCurrentWeek] = useState([]);
  const [selectedDay, setSelectedDay] = useState(null);
  const [selectedSlots, setSelectedSlots] = useState({});
  const [showTimeSelection, setShowTimeSelection] = useState(false);
  const [supabaseStatus, setSupabaseStatus] = useState('checking'); // 'checking', 'connected', 'disconnected'
  // Eliminar el estado employeeNumber ya que se tomará de employeeData

  // Horarios disponibles
  const availableTimeSlots = [
    '12:00 AM', '1:00 AM', '2:00 AM', '3:00 AM', '4:00 AM', '5:00 AM',
    '6:00 AM', '7:00 AM', '8:00 AM', '9:00 AM', '10:00 AM', '11:00 AM',
    '12:00 PM', '1:30 PM', '2:30 PM', '4:00 PM', '5:00 PM', '6:00 PM',
    '7:00 PM', '8:00 PM', '9:00 PM', '10:00 PM', '11:00 PM'
  ];

  // Función para generar la semana actual automáticamente
  const generateCurrentWeek = () => {
    try {
      const today = new Date();
      
      // Calcular el domingo de la semana actual
      const currentDay = today.getDay(); // 0 = domingo, 1 = lunes, etc.
      const daysFromSunday = currentDay; // Cuántos días han pasado desde el domingo
      
      const startDate = new Date(today);
      startDate.setDate(today.getDate() - daysFromSunday); // Retroceder al domingo
      
      // Validar que la fecha sea válida
      if (isNaN(startDate.getTime())) {
        console.error('❌ Fecha inválida en generateCurrentWeek');
        return [];
      }
      
      // Generar los 7 días de la semana (domingo a sábado)
      const weekDays = [];
      for (let i = 0; i < 7; i++) {
        const dayDate = new Date(startDate);
        dayDate.setDate(startDate.getDate() + i);
        
        const dayNames = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
        const dayName = dayNames[dayDate.getDay()];
        
        // Validar que el día se generó correctamente
        if (!dayName) {
          console.error('❌ Error generando nombre del día para índice:', i);
          continue;
        }
        
        weekDays.push({
          fullDate: dayDate,
          dayName: dayName,
          fullDateString: dayDate.toLocaleDateString('es-ES', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric'
          }),
          dayKey: dayDate.toISOString().split('T')[0]
        });
      }
      
      // Validar que se generaron exactamente 7 días
      if (weekDays.length !== 7) {
        console.error('❌ No se generaron 7 días, solo:', weekDays.length);
        return [];
      }
      
      console.log('✅ Semana actual generada correctamente:', weekDays.map(d => `${d.dayName} ${d.fullDate.getDate()}`));
      return weekDays;
      
    } catch (error) {
      console.error('❌ Error en generateCurrentWeek:', error);
      return [];
    }
  };

  // Función para obtener el icono del día
  const getDayIcon = (dayName) => {
    // Validación de seguridad
    if (!dayName || typeof dayName !== 'string') {
      console.warn('⚠️ dayName inválido en getDayIcon:', dayName);
      return '📅';
    }
    
    const icons = {
      'Domingo': '😴', // Cara cansada
      'Lunes': '🌅', // Amanecer
      'Martes': '☀️', // Sol brillante
      'Miércoles': '⛅', // Sol con nube
      'Jueves': '⛅', // Sol con nube
      'Viernes': '🌇', // Atardecer
      'Sábado': '🎉' // Fiesta
    };
    return icons[dayName] || '📅';
  };

  // Función para obtener información de la semana actual automática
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

  // Función para seleccionar un día
  const handleDaySelect = (day) => {
    if (day && day.dayKey && day.dayName) {
      console.log('📅 Día seleccionado:', day);
      setSelectedDay(day);
      setShowTimeSelection(true);
    } else {
      console.error('❌ Día inválido en handleDaySelect:', day);
    }
  };

  // Función para seleccionar un horario
  const handleTimeSelect = (time) => {
    console.log('🔍 handleTimeSelect llamado con:', { time, selectedDay });
    
    if (selectedDay && selectedDay.dayKey && selectedDay.dayName) {
      const dayKey = selectedDay.dayKey;
      
      console.log('⏰ Seleccionando horario:', { day: selectedDay.dayName, time, dayKey });
      
      // Solo permitir un horario por día
      setSelectedSlots(prev => {
        console.log('🔍 Estado previo de selectedSlots:', prev);
        
        const newSlots = {
          ...prev,
          [dayKey]: {
            day: selectedDay,
            time: time
          }
        };
        
        console.log('🔄 Nuevos selectedSlots:', newSlots);
        console.log('🔍 Slot específico para', dayKey, ':', newSlots[dayKey]);
        
        return newSlots;
      });
    } else {
      console.error('❌ selectedDay inválido en handleTimeSelect:', selectedDay);
    }
  };

  // Función para limpiar slots malformados
  const cleanInvalidSlots = (slots) => {
    const cleaned = {};
    Object.entries(slots).forEach(([dayKey, slot]) => {
      // Solo mantener slots con estructura correcta
      if (slot && typeof slot === 'object' && slot.day && slot.time) {
        cleaned[dayKey] = slot;
      } else {
        console.warn('🧹 Limpiando slot malformado:', { dayKey, slot });
      }
    });
    return cleaned;
  };

  // useEffect para limpiar slots malformados de manera segura
  useEffect(() => {
    const cleanedSlots = cleanInvalidSlots(selectedSlots);
    if (JSON.stringify(cleanedSlots) !== JSON.stringify(selectedSlots)) {
      console.log('🧹 Limpiando slots malformados automáticamente');
      setSelectedSlots(cleanedSlots);
    }
  }, [selectedSlots]);

  // Función para remover una cita seleccionada
  const handleRemoveAppointment = (dayKey) => {
    const newSelectedSlots = { ...selectedSlots };
    delete newSelectedSlots[dayKey];
    setSelectedSlots(newSelectedSlots);
  };

  // Función para confirmar citas
  const handleConfirmAppointments = async () => {
    // Validar que existan datos del empleado
    if (!employeeData || !employeeData.employeeNumber) {
              alert('⚠️ No se encontraron datos del empleado. Por favor, ve a &quot;Inicio&quot; y completa tus datos primero.');
      return;
    }

    // Validar que se hayan seleccionado citas
    if (Object.keys(selectedSlots).length === 0) {
      alert('⚠️ Por favor selecciona al menos una cita antes de confirmar');
      return;
    }

    try {
      console.log('💾 Confirmando citas seleccionadas...');
      console.log('🔍 selectedSlots actual:', selectedSlots);
      console.log('🔍 currentWeek actual:', currentWeek);
      
      // Convertir selectedSlots a formato de citas
      const appointmentsToSave = Object.entries(selectedSlots).map(([dayKey, slot]) => {
        console.log(`🔍 Procesando slot para dayKey ${dayKey}:`, slot);
        
        // Validar que slot tenga la estructura correcta
        if (!slot || !slot.day || !slot.time) {
          console.error('❌ Slot inválido encontrado:', slot);
          return null;
        }
        
        const dayData = currentWeek.find(day => day.dayKey === dayKey);
        if (!dayData) {
          console.error('❌ Día no encontrado para dayKey:', dayKey);
          return null;
        }
        
        const appointmentData = {
          employeeNumber: employeeData.employeeNumber,
          fullName: employeeData.fullName,
          day: dayData.dayName,
          date: dayData.fullDate,
          time: slot.time,
          dayKey: dayKey
        };
        
        console.log(`✅ Datos de cita preparados para ${dayKey}:`, appointmentData);
        return appointmentData;
      }).filter(Boolean); // Filtrar elementos null
      
      console.log('📋 Citas a guardar:', appointmentsToSave);

      // Guardar citas en localStorage
      const existingAppointments = JSON.parse(localStorage.getItem('gymHunterAppointments') || '[]');
      const newAppointments = [...existingAppointments, ...appointmentsToSave];
      localStorage.setItem('gymHunterAppointments', JSON.stringify(newAppointments));
      
      console.log('✅ Citas guardadas en localStorage:', newAppointments.length);

      // Mostrar resultado
      const message = `✅ Se han confirmado ${appointmentsToSave.length} cita(s) para el empleado ${employeeData.employeeNumber}`;
      alert(message);
      
      // Limpiar selección y cerrar
      setSelectedSlots({});
      setShowTimeSelection(false);
      onClose();

    } catch (error) {
      console.error('❌ Error confirmando citas:', error);
      alert('❌ Error al confirmar las citas. Por favor, intenta de nuevo.');
    }
  };

  // Cargar citas existentes
  const loadExistingAppointments = () => {
    try {
      // Usar la nueva clave del localStorage para las citas del calendario
      const existingAppointments = JSON.parse(localStorage.getItem('gymHunterAppointments') || '[]');
      
      // Filtrar citas del empleado actual
      const employeeAppointments = existingAppointments.filter(appt => 
        appt.employeeNumber === employeeData?.employeeNumber
      );
      
      // Convertir a formato de selectedSlots (estructura correcta)
      const slots = {};
      employeeAppointments.forEach(appt => {
        if (appt.dayKey && appt.time) {
          // Buscar el día correspondiente en currentWeek
          const dayData = currentWeek.find(day => day.dayKey === appt.dayKey);
          if (dayData) {
            slots[appt.dayKey] = {
              day: dayData,
              time: appt.time
            };
          }
        }
      });
      
      setSelectedSlots(slots);
      console.log(`✅ Cargadas ${Object.keys(slots).length} citas existentes del empleado ${employeeData?.employeeNumber}`);
    } catch (error) {
      console.error('❌ Error cargando citas existentes:', error);
    }
  };

  // Actualizar la semana cuando se monta el componente y automáticamente cada domingo
  useEffect(() => {
    const updateWeek = () => {
      console.log('🔍 WeeklyCalendar montado - Generando semana actual');
      try {
        const weekDays = generateCurrentWeek();
        console.log('📅 Días generados:', weekDays);
        
        // Validar que los días se generaron correctamente
        if (weekDays && weekDays.length === 7) {
          setCurrentWeek(weekDays);
          console.log('✅ Semana actual generada correctamente');
        } else {
          console.error('❌ Error generando semana:', weekDays);
          setCurrentWeek([]);
        }
      } catch (error) {
        console.error('❌ Error en generateCurrentWeek:', error);
        setCurrentWeek([]);
      }
    };

    // Actualizar la semana inicialmente
    updateWeek();
    
    // Cargar citas existentes
    loadExistingAppointments();

    // Configurar un intervalo para actualizar la semana cada domingo a las 00:00
    const checkAndUpdateWeek = () => {
      const now = new Date();
      const isSunday = now.getDay() === 0; // 0 = domingo
      const isMidnight = now.getHours() === 0 && now.getMinutes() === 0;
      
      if (isSunday && isMidnight) {
        console.log('🔄 Es domingo a medianoche, actualizando semana en WeeklyCalendar...');
        updateWeek();
      }
    };

    // Verificar cada minuto si es domingo a medianoche
    const interval = setInterval(checkAndUpdateWeek, 60000); // 60000 ms = 1 minuto

    return () => clearInterval(interval);
  }, []);

  // Verificar conexión con Supabase al cargar el componente
  useEffect(() => {
    const checkSupabaseConnection = async () => {
      try {
        const result = await testSupabaseConnection();
        setSupabaseStatus(result.success ? 'connected' : 'disconnected');
        console.log('🔗 Estado de Supabase:', result.message);
      } catch (error) {
        console.error('❌ Error verificando conexión con Supabase:', error);
        setSupabaseStatus('disconnected');
      }
    };

    checkSupabaseConnection();
  }, []);

  // Si no hay día seleccionado, mostrar la vista del calendario
  if (!showTimeSelection) {
    // Validación adicional para asegurar que currentWeek esté cargado
    if (!currentWeek || currentWeek.length === 0) {
      return (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[9999] p-4" 
          onClick={onClose}
        >
          <div 
            className={`max-w-md w-full max-h-[90vh] overflow-y-auto p-6 rounded-2xl shadow-2xl animate-slide-in transform transition-all duration-300 ${
              isDarkMode ? 'glass-effect-dark text-white' : 'glass-effect text-gray-800'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-center py-8">
              <div className="text-4xl mb-4">⏳</div>
              <p className="text-lg font-medium mb-2">Cargando calendario...</p>
              <p className="text-sm opacity-75">Por favor espera un momento</p>
              <button 
                onClick={() => {
                  console.log('🔄 Reintentando generar semana actual...');
                  const weekDays = generateCurrentWeek();
                  setCurrentWeek(weekDays);
                }}
                className="mt-4 px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
              >
                Reintentar
              </button>
            </div>
          </div>
        </div>
      );
    }
    
    return (
      <div 
        className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[9999] p-4" 
        onClick={onClose}
      >
        <div 
          className={`max-w-md w-full max-h-[90vh] overflow-y-auto p-6 rounded-2xl shadow-2xl animate-slide-in transform transition-all duration-300 ${
            isDarkMode ? 'glass-effect-dark text-white' : 'glass-effect text-gray-800'
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="text-center mb-6">
            <div className="text-4xl mb-2">📅</div>
            <h2 className="text-2xl font-bold mb-2 text-white">Calendario</h2>

            <p className="text-xs opacity-75 mb-2 text-white">Selecciona el día y horario que prefieras</p>
            
            {/* Información del empleado */}
            {employeeData && employeeData.employeeNumber ? (
              <div className="mt-4 mb-4 p-3 bg-green-100 dark:bg-green-900/30 rounded-lg border border-green-200 dark:border-green-700/30">
                <div className="text-sm font-medium text-green-800 dark:text-green-200">
                  👤 Empleado: {employeeData.fullName}
                </div>
                <div className="text-xs text-green-600 dark:text-green-300">
                  🆔 Número: {employeeData.employeeNumber}
                </div>
                {/* Indicador de estado de Supabase */}
                <div className="text-xs mt-2 flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${
                    supabaseStatus === 'connected' ? 'bg-green-500' : 
                    supabaseStatus === 'checking' ? 'bg-yellow-500' : 'bg-red-500'
                  }`}></span>
                  <span className={
                    supabaseStatus === 'connected' ? 'text-green-600 dark:text-green-400' :
                    supabaseStatus === 'checking' ? 'text-yellow-600 dark:text-yellow-400' :
                    'text-red-600 dark:text-red-400'
                  }>
                    {supabaseStatus === 'connected' ? '🌐 Conectado a la base de datos' :
                     supabaseStatus === 'checking' ? '⏳ Verificando conexión...' :
                     '🔌 Modo offline - Solo almacenamiento local'}
                  </span>
                </div>
              </div>
            ) : (
              <div className="mt-4 mb-4 p-3 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg border border-yellow-200 dark:border-yellow-700/30">
                <div className="text-sm font-medium text-yellow-800 dark:text-yellow-200">
                  ⚠️ Datos del empleado no encontrados
                </div>
                <div className="text-xs text-yellow-600 dark:text-yellow-300">
                  Ve a &quot;Inicio&quot; para completar tus datos primero
                </div>
              </div>
            )}
            
            {/* Información de reinicio de semana */}
            <div className="text-xs bg-white/10 rounded-lg p-2 mt-2">
              <p className="text-white">🔄 {getCurrentWeekInfo()}</p>
              <p className="text-white">📅 Semana: Domingo a Sábado</p>
            </div>
          </div>

          {/* Lista de días */}
          <div className="space-y-3 mb-6">
            {currentWeek && currentWeek.length > 0 ? (
              currentWeek.map((day) => {
                // Validación de seguridad para evitar errores
                if (!day || !day.dayName) {
                  console.warn('⚠️ Día inválido encontrado:', day);
                  return null;
                }
                
                return (
                  <button
                    key={day.dayKey || `day-${Math.random()}`}
                    onClick={() => handleDaySelect(day)}
                    className={`w-full p-4 rounded-lg transition-all duration-200 text-left hover:scale-105 ${
                      isDarkMode ? 'bg-white/20 hover:bg-white/30' : 'bg-gray-100 hover:bg-gray-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-bold text-lg">{day.dayName}</div>
                        <div className="text-sm opacity-90">{day.fullDateString || 'Fecha no disponible'}</div>
                      </div>
                      <div className="text-2xl">{getDayIcon(day.dayName)}</div>
                    </div>
                  </button>
                );
              }).filter(Boolean) // Filtrar elementos null
            ) : (
              <div className="text-center py-8">
                <div className="text-4xl mb-4">⏳</div>
                <p className="text-lg font-medium mb-2">Generando calendario...</p>
                <p className="text-sm opacity-75">Por favor espera un momento</p>
                {currentWeek.length === 0 && (
                  <div className="mt-4 p-3 bg-red-100 dark:bg-red-900/30 rounded-lg border border-red-200 dark:border-red-700/30">
                    <p className="text-sm text-red-800 dark:text-red-200">
                      ⚠️ Error generando días de la semana
                    </p>
                    <button 
                      onClick={() => {
                        console.log('🔄 Reintentando generar semana actual...');
                        const weekDays = generateCurrentWeek();
                        setCurrentWeek(weekDays);
                      }}
                      className="mt-2 px-4 py-2 bg-red-500 text-white rounded-lg text-sm hover:bg-red-600"
                    >
                      Reintentar
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Botón de cerrar */}
          <button
            onClick={onClose}
            className="w-full py-3 px-6 rounded-lg font-semibold transition-colors duration-200 bg-gray-500 text-white hover:bg-gray-600 shadow-md"
          >
            Cerrar
          </button>
        </div>
      </div>
    );
  }

  // Vista de selección de horarios
  return (
    <div 
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[9999] p-4" 
      onClick={onClose}
    >
      <div 
        className={`max-w-4xl w-full max-h-[90vh] overflow-y-auto p-6 rounded-2xl shadow-2xl animate-slide-in transform transition-all duration-300 ${
          isDarkMode ? 'glass-effect-dark text-white' : 'glass-effect text-gray-800'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header con día seleccionado */}
        <div className="text-center mb-6">
          <div className="text-4xl mb-2">⏰</div>
          <h2 className="text-2xl font-bold mb-2">Selecciona el horario que prefieras</h2>
          <p className="text-lg opacity-90 mb-2">
            {selectedDay?.dayName} - {selectedDay?.fullDateString}
          </p>
          <button
            onClick={() => setShowTimeSelection(false)}
            className="text-sm text-blue-400 hover:text-blue-300 underline"
          >
            ← Volver al calendario
          </button>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Panel de horarios */}
          <div className="bg-gradient-to-br from-purple-500/90 to-blue-600/90 backdrop-blur-sm rounded-xl shadow-lg text-white p-6">
            <h3 className="text-xl font-bold mb-4 text-center">Horarios Disponibles</h3>
            
            {/* Grid de horarios */}
            <div className="grid grid-cols-6 gap-2">
              {availableTimeSlots.map((time) => (
                <button
                  key={time}
                  onClick={() => handleTimeSelect(time)}
                  className="py-2 px-3 rounded-lg font-medium transition-all duration-200 bg-white/20 text-white hover:bg-white/30 hover:scale-105"
                >
                  {time}
                </button>
              ))}
            </div>

            {/* Leyenda */}
            <div className="mt-4 text-xs text-center space-y-1">
              <p>• Horarios disponibles en blanco</p>
              <p>• Horarios ocupados en rojo</p>
              <p>• Tu cita en verde</p>
              <p>• Solo puedes seleccionar un horario por día</p>
            </div>
          </div>

          {/* Panel de citas seleccionadas */}
          <div className="bg-gradient-to-br from-purple-500/90 to-blue-600/90 backdrop-blur-sm rounded-xl shadow-lg text-white p-6">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
              📋 Citas Seleccionadas
            </h3>
            
            {/* Lista de citas seleccionadas */}
            <div className="space-y-3 mb-6 max-h-48 overflow-y-auto">
              {(() => {
                console.log('🔍 Renderizando selectedSlots:', selectedSlots);
                
                // Usar selectedSlots directamente (la limpieza se hace en useEffect)
                return Object.entries(selectedSlots).map(([dayKey, slot]) => {
                  console.log(`🔍 Renderizando slot para ${dayKey}:`, slot);
                  
                  // Validación de seguridad para evitar errores
                  if (!slot || !slot.day || !slot.day.dayName || !slot.time) {
                    console.warn('⚠️ Slot inválido encontrado en renderizado:', slot);
                    return null;
                  }
                  
                  return (
                    <div key={dayKey} className="flex items-center justify-between bg-white/20 rounded-lg p-3">
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{getDayIcon(slot.day.dayName)}</span>
                        <div>
                          <div className="font-medium">{slot.day.dayName}</div>
                          <div className="text-xs opacity-80">{slot.day.fullDateString || 'Fecha no disponible'}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold bg-white/30 px-2 py-1 rounded">{slot.time}</span>
                        <button
                          onClick={() => handleRemoveAppointment(dayKey)}
                          className="bg-red-500 text-white p-1 rounded text-xs hover:bg-red-600 transition-colors"
                          title="Eliminar cita"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  );
                }).filter(Boolean); // Filtrar elementos null
              })()}
              
              {Object.keys(selectedSlots).length === 0 && (
                <div className="text-center py-8">
                  <div className="text-4xl mb-2">📝</div>
                  <p className="text-white/70 italic">No hay citas seleccionadas</p>
                  <p className="text-xs text-white/50 mt-1">Selecciona un día y horario para comenzar</p>
                </div>
              )}
            </div>

            {/* Información adicional */}
            {Object.keys(selectedSlots).length > 0 && (
              <div className="text-xs text-center space-y-1 mb-4 p-3 bg-white/10 rounded-lg">
                <p>💡 Las citas se guardarán en tu dispositivo</p>
                                  <p>📱 Podrás verlas en &quot;Ver Citas&quot;</p>
                <p>🔄 Puedes modificar antes de confirmar</p>
              </div>
            )}

            {/* Botón confirmar */}
            {Object.keys(selectedSlots).length > 0 && (
              <div className="pt-4 border-t border-white/20">
                <button
                  onClick={handleConfirmAppointments}
                  className="w-full py-3 px-6 rounded-lg font-bold text-lg transition-all duration-300 bg-green-500 text-white hover:bg-green-600 shadow-lg flex items-center justify-center gap-2 hover:scale-105"
                >
                  ✅ Confirmar {Object.keys(selectedSlots).length} Cita(s)
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Botón de cerrar */}
        <div className="mt-6 text-center">
          <button
            onClick={onClose}
            className="py-2 px-6 rounded-lg font-semibold transition-colors duration-200 bg-gray-500 text-white hover:bg-gray-600 shadow-md"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};

export default WeeklyCalendar;
