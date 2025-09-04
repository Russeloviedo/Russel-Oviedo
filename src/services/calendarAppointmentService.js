// 📅 SERVICIO DE CITAS DEL CALENDARIO (SIN SUPABASE)
// Servicio simplificado que usa solo localStorage para citas del calendario

// 📋 CREAR NUEVA CITA EN EL CALENDARIO
export const createCalendarAppointment = async (appointmentData) => {
  try {
    console.log('🚀 Creando cita en el calendario:', appointmentData);
    
    // Normalizar nombres de propiedades para mayor compatibilidad
    const normalizedData = {
      employeeNumber: appointmentData.employeeNumber || appointmentData.employee_number,
      employeeName: appointmentData.employeeName || appointmentData.employee_name || appointmentData.fullName,
      dayName: appointmentData.dayName || appointmentData.day_name || appointmentData.day,
      dayDate: appointmentData.dayDate || appointmentData.day_date || appointmentData.date,
      timeSlot: appointmentData.timeSlot || appointmentData.time_slot || appointmentData.time
    };
    
    console.log('📋 Datos normalizados:', normalizedData);
    
    // Validar datos requeridos
    if (!normalizedData.employeeNumber || !normalizedData.employeeName || 
        !normalizedData.dayName || !normalizedData.dayDate || !normalizedData.timeSlot) {
      console.error('❌ Datos de cita incompletos:', normalizedData);
      throw new Error(`Datos de cita incompletos: ${JSON.stringify(normalizedData)}`);
    }

    // Crear la clave única del día
    const dayKey = `${normalizedData.dayName.toLowerCase()}_${normalizedData.dayDate.toString().replace(/-/g, '_')}`;
    
    const appointment = {
      employee_number: normalizedData.employeeNumber,
      employee_name: normalizedData.employeeName,
      day_name: normalizedData.dayName.toLowerCase(),
      day_date: normalizedData.dayDate,
      time_slot: normalizedData.timeSlot,
      day_key: dayKey,
      status: 'confirmed',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    console.log('📋 Datos de cita preparados para localStorage:', appointment);

    // Generar ID único
    const appointmentId = Date.now().toString() + Math.random().toString(36).substr(2, 9);
    const appointmentWithId = { ...appointment, id: appointmentId };

    // Obtener citas existentes del localStorage
    const existingAppointments = JSON.parse(localStorage.getItem('calendar_appointments') || '[]');
    
    // Agregar nueva cita
    existingAppointments.push(appointmentWithId);
    
    // Guardar en localStorage
    localStorage.setItem('calendar_appointments', JSON.stringify(existingAppointments));

    console.log('✅ Cita del calendario creada exitosamente en localStorage:', appointmentId);
    return { success: true, appointment: appointmentWithId };
    
  } catch (error) {
    console.error('❌ Error creando cita del calendario:', error);
    return { success: false, error: error.message };
  }
};

// 🔍 VERIFICAR DISPONIBILIDAD DE SLOT EN EL CALENDARIO
export const isCalendarSlotAvailable = async (dayDate, timeSlot, excludeAppointmentId = null) => {
  try {
    console.log('🔍 Verificando disponibilidad en calendario para:', dayDate, timeSlot);
    
    // Obtener citas existentes del localStorage
    const existingAppointments = JSON.parse(localStorage.getItem('calendar_appointments') || '[]');
    
    console.log('✅ Citas del calendario accesibles desde localStorage');
    
    // Buscar citas existentes en el mismo día y horario
    const conflictingAppointments = existingAppointments.filter(appt => 
      appt.day_date === dayDate && 
      appt.time_slot === timeSlot && 
      appt.status === 'confirmed' &&
      (!excludeAppointmentId || appt.id !== excludeAppointmentId)
    );

    const isAvailable = conflictingAppointments.length === 0;
    console.log(`🔍 Slot ${dayDate} ${timeSlot}: ${isAvailable ? '✅ Disponible' : '❌ Ocupado'}`);
    return isAvailable;
    
  } catch (error) {
    console.error('❌ Error verificando disponibilidad del calendario:', error);
    return false;
  }
};

// 📖 OBTENER CITAS DEL CALENDARIO POR EMPLEADO
export const getCalendarAppointmentsByEmployee = async (employeeNumber) => {
  try {
    console.log('🚀 Obteniendo citas del calendario para empleado:', employeeNumber);
    
    const existingAppointments = JSON.parse(localStorage.getItem('calendar_appointments') || '[]');
    
    const employeeAppointments = existingAppointments.filter(appt => 
      appt.employee_number === employeeNumber && 
      appt.status === 'confirmed'
    ).sort((a, b) => {
      // Ordenar por fecha y luego por horario
      if (a.day_date !== b.day_date) {
        return new Date(a.day_date) - new Date(b.day_date);
      }
      return a.time_slot.localeCompare(b.time_slot);
    });

    console.log('✅ Citas del calendario obtenidas:', employeeAppointments.length);
    return { success: true, appointments: employeeAppointments };
    
  } catch (error) {
    console.error('❌ Error obteniendo citas del calendario:', error);
    return { success: false, error: error.message, appointments: [] };
  }
};

// 📖 OBTENER TODAS LAS CITAS DEL CALENDARIO
export const getAllCalendarAppointments = async () => {
  try {
    console.log('🚀 Obteniendo todas las citas del calendario...');
    
    const existingAppointments = JSON.parse(localStorage.getItem('calendar_appointments') || '[]');
    
    const sortedAppointments = existingAppointments.sort((a, b) => {
      // Ordenar por fecha y luego por horario
      if (a.day_date !== b.day_date) {
        return new Date(a.day_date) - new Date(b.day_date);
      }
      return a.time_slot.localeCompare(b.time_slot);
    });

    console.log('✅ Todas las citas del calendario obtenidas:', sortedAppointments.length);
    return { success: true, appointments: sortedAppointments };
    
  } catch (error) {
    console.error('❌ Error obteniendo todas las citas del calendario:', error);
    return { success: false, error: error.message, appointments: [] };
  }
};

// 📅 OBTENER CITAS DEL CALENDARIO POR FECHA
export const getCalendarAppointmentsByDate = async (date) => {
  try {
    console.log('🚀 Obteniendo citas del calendario para fecha:', date);
    
    const existingAppointments = JSON.parse(localStorage.getItem('calendar_appointments') || '[]');
    
    const dateAppointments = existingAppointments.filter(appt => 
      appt.day_date === date && 
      appt.status === 'confirmed'
    ).sort((a, b) => a.time_slot.localeCompare(b.time_slot));

    console.log('✅ Citas del calendario para fecha obtenidas:', dateAppointments.length);
    return { success: true, appointments: dateAppointments };
    
  } catch (error) {
    console.error('❌ Error obteniendo citas del calendario por fecha:', error);
    return { success: false, error: error.message, appointments: [] };
  }
};

// 🔔 SUSCRIBIRSE A CAMBIOS EN EL CALENDARIO (SIMULADO)
export const subscribeToCalendarAppointments = (callback) => {
  try {
    console.log('🔔 Iniciando suscripción simulada a cambios del calendario...');
    
    // Cargar las citas existentes
    getAllCalendarAppointments().then(result => {
      if (result.success) {
        callback(result.appointments);
      }
    });
    
    // Simular suscripción en tiempo real (cada 5 segundos)
    const interval = setInterval(() => {
      getAllCalendarAppointments().then(result => {
        if (result.success) {
          callback(result.appointments);
        }
      });
    }, 5000);
    
    // Retornar función de limpieza
    return () => {
      clearInterval(interval);
      console.log('🔔 Suscripción al calendario cancelada');
    };
    
  } catch (error) {
    console.error('❌ Error en suscripción al calendario:', error);
    return () => {};
  }
};

// 🔄 SINCRONIZAR CITAS LOCALES CON CALENDARIO (SIMULADO)
export const syncLocalAppointmentsWithSupabase = async (localAppointments) => {
  try {
    console.log('🔄 Sincronizando citas locales con calendario...');
    
    if (!localAppointments || localAppointments.length === 0) {
      console.log('ℹ️ No hay citas locales para sincronizar');
      return { success: true, synced: 0, errors: [] };
    }
    
    let synced = 0;
    const errors = [];
    
    for (const localAppointment of localAppointments) {
      try {
        // Verificar si la cita ya existe en el calendario
        const existingAppointments = JSON.parse(localStorage.getItem('calendar_appointments') || '[]');
        const exists = existingAppointments.some(appt => 
          appt.employee_number === localAppointment.employeeNumber &&
          appt.day_date === localAppointment.dayDate &&
          appt.time_slot === localAppointment.timeSlot
        );
        
        if (exists) {
          console.log(`ℹ️ Cita ya existe en calendario: ${localAppointment.employeeName} - ${localAppointment.dayDate} ${localAppointment.timeSlot}`);
          continue;
        }
        
        // Crear la cita en el calendario
        const result = await createCalendarAppointment(localAppointment);
        if (result.success) {
          synced++;
        } else {
          errors.push(`Error creando cita: ${result.error}`);
        }
        
      } catch (error) {
        console.error('❌ Error sincronizando cita:', error);
        errors.push(`Error sincronizando: ${error.message}`);
      }
    }
    
    console.log(`✅ Sincronización completada: ${synced} citas sincronizadas, ${errors.length} errores`);
    return { success: true, synced, errors };
    
  } catch (error) {
    console.error('❌ Error en sincronización:', error);
    return { success: false, error: error.message };
  }
};

// 🧪 PROBAR CONEXIÓN CON CALENDARIO
export const testSupabaseConnection = async () => {
  try {
    console.log('🧪 Probando conexión con calendario...');
    
    // Verificar que localStorage esté disponible
    if (typeof localStorage === 'undefined') {
      throw new Error('localStorage no está disponible');
    }
    
    // Crear cita de prueba
    const testAppointment = {
      employeeNumber: 'TEST001',
      employeeName: 'Empleado de Prueba',
      dayName: 'lunes',
      dayDate: new Date().toISOString().split('T')[0],
      timeSlot: '10:00'
    };
    
    const result = await createCalendarAppointment(testAppointment);
    
    if (result.success) {
      // Eliminar cita de prueba
      const existingAppointments = JSON.parse(localStorage.getItem('calendar_appointments') || '[]');
      const filteredAppointments = existingAppointments.filter(appt => appt.id !== result.appointment.id);
      localStorage.setItem('calendar_appointments', JSON.stringify(filteredAppointments));
      
      return {
        success: true,
        message: 'Conexión con calendario funcionando correctamente',
        testResult: 'Cita de prueba creada y eliminada exitosamente'
      };
    } else {
      throw new Error('No se pudo crear cita de prueba');
    }
    
  } catch (error) {
    console.error('❌ Error probando conexión con calendario:', error);
    return { success: false, error: error.message };
  }
};

// 📝 FUNCIONES ADICIONALES PARA COMPATIBILIDAD

// 🔔 SUSCRIBIRSE A CITAS DEL CALENDARIO DE UN EMPLEADO (SIMULADO)
export const subscribeToEmployeeAppointments = (employeeNumber, callback) => {
  try {
    if (!employeeNumber) {
      console.error('❌ Número de empleado requerido para suscripción');
      return null;
    }

    console.log('🔔 Suscribiéndose a citas del calendario del empleado:', employeeNumber);
    
    // Primero cargar las citas existentes del empleado
    getCalendarAppointmentsByEmployee(employeeNumber).then(result => {
      if (result.success) {
        console.log('✅ Citas iniciales del empleado cargadas:', result.appointments.length);
        callback(result.appointments);
      } else {
        console.error('❌ Error cargando citas iniciales del empleado:', result.error);
        callback([]);
      }
    });
    
    // Simular suscripción en tiempo real (cada 5 segundos)
    const interval = setInterval(() => {
      getCalendarAppointmentsByEmployee(employeeNumber).then(result => {
        if (result.success) {
          callback(result.appointments);
        }
      });
    }, 5000);
    
    // Retornar función de limpieza
    return () => {
      clearInterval(interval);
      console.log('🔔 Suscripción al calendario del empleado cancelada');
    };
    
  } catch (error) {
    console.error('❌ Error suscribiéndose al calendario del empleado:', error);
    // Fallback: cargar citas una vez
    getCalendarAppointmentsByEmployee(employeeNumber).then(result => {
      if (result.success) {
        callback(result.appointments);
      } else {
        callback([]);
      }
    });
    return () => {};
  }
};

// 📖 OBTENER CITAS DEL USUARIO (ALIAS PARA COMPATIBILIDAD)
export const getUserAppointments = async () => {
  try {
    console.log('🚀 Obteniendo citas del usuario...');
    
    // Por ahora, retornar todas las citas (se puede filtrar por usuario específico después)
    const result = await getAllCalendarAppointments();
    return result;
    
  } catch (error) {
    console.error('❌ Error obteniendo citas del usuario:', error);
    return { success: false, error: error.message, appointments: [] };
  }
};

// ❌ CANCELAR CITA (ALIAS PARA COMPATIBILIDAD)
export const deleteAppointment = async (appointmentId) => {
  try {
    console.log('❌ Cancelando cita:', appointmentId);
    
    // Cambiar estado a 'cancelled' en lugar de eliminar
    const result = await updateCalendarAppointment(appointmentId, { 
      status: 'cancelled',
      updated_at: new Date().toISOString()
    });
    
    if (result.success) {
      console.log('✅ Cita cancelada exitosamente');
      return { success: true };
    } else {
      throw new Error(result.error);
    }
    
  } catch (error) {
    console.error('❌ Error cancelando cita:', error);
    return { success: false, error: error.message };
  }
};

export const getCalendarAppointmentById = async (id) => {
  try {
    const existingAppointments = JSON.parse(localStorage.getItem('calendar_appointments') || '[]');
    const appointment = existingAppointments.find(appt => appt.id === id);
    return appointment || null;
  } catch (error) {
    console.error('❌ Error obteniendo cita por ID:', error);
    return null;
  }
};

export const updateCalendarAppointment = async (id, updates) => {
  try {
    const existingAppointments = JSON.parse(localStorage.getItem('calendar_appointments') || '[]');
    const index = existingAppointments.findIndex(appt => appt.id === id);
    
    if (index === -1) {
      throw new Error('Cita no encontrada');
    }
    
    existingAppointments[index] = { ...existingAppointments[index], ...updates, updated_at: new Date().toISOString() };
    localStorage.setItem('calendar_appointments', JSON.stringify(existingAppointments));
    
    return { success: true, appointment: existingAppointments[index] };
  } catch (error) {
    console.error('❌ Error actualizando cita:', error);
    return { success: false, error: error.message };
  }
};

export const deleteCalendarAppointment = async (id) => {
  try {
    const existingAppointments = JSON.parse(localStorage.getItem('calendar_appointments') || '[]');
    const filteredAppointments = existingAppointments.filter(appt => appt.id !== id);
    localStorage.setItem('calendar_appointments', JSON.stringify(filteredAppointments));
    
    return { success: true };
  } catch (error) {
    console.error('❌ Error eliminando cita:', error);
    return { success: false, error: error.message };
  }
};

// 🧪 FUNCIÓN DE PRUEBA PARA DIAGNOSTICAR LA TABLA DEL CALENDARIO
export const testCalendarAppointmentsTable = async () => {
  try {
    console.log('🧪 Probando tabla calendar_appointments...');
    
    // Verificar que localStorage esté disponible
    if (typeof localStorage === 'undefined') {
      throw new Error('localStorage no está disponible');
    }
    
    // Obtener citas existentes
    const existingAppointments = JSON.parse(localStorage.getItem('calendar_appointments') || '[]');
    
    console.log('✅ Tabla calendar_appointments accesible');
    console.log('✅ Citas existentes:', existingAppointments.length);
    
    if (existingAppointments.length > 0) {
      const columns = Object.keys(existingAppointments[0]);
      console.log('✅ Columnas disponibles:', columns);
    }
    
    return {
      success: true,
      message: 'Tabla calendar_appointments funcionando correctamente',
      appointmentsCount: existingAppointments.length
    };
    
  } catch (error) {
    console.error('❌ Error en prueba de tabla del calendario:', error);
    return {
      success: false,
      error: error.message
    };
  }
};
