// 📅 SERVICIO DE CITAS DEL CALENDARIO CON SUPABASE
// Servicio para conectar las citas generadas por usuarios con la tabla calendar_appointments

import { supabase } from '../lib/supabase';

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

    console.log('📋 Datos de cita preparados para Supabase:', appointment);

    const { data, error } = await supabase
      .from('calendar_appointments')
      .insert([appointment])
      .select()
      .single();

    if (error) {
      console.error('❌ Error de Supabase:', error);
      throw error;
    }

    console.log('✅ Cita del calendario creada exitosamente:', data.id);
    return { success: true, appointment: data };
    
  } catch (error) {
    console.error('❌ Error creando cita del calendario:', error);
    return { success: false, error: error.message };
  }
};

// 🔍 VERIFICAR DISPONIBILIDAD DE SLOT EN EL CALENDARIO
export const isCalendarSlotAvailable = async (dayDate, timeSlot, excludeAppointmentId = null) => {
  try {
    console.log('🔍 Verificando disponibilidad en calendario para:', dayDate, timeSlot);
    
    // Verificar que la tabla calendar_appointments existe
    const { error: tableError } = await supabase
      .from('calendar_appointments')
      .select('*')
      .limit(1);
    
    if (tableError) {
      console.error('❌ Error accediendo a calendar_appointments:', tableError);
      if (tableError.code === 'PGRST116') {
        console.error('❌ La tabla calendar_appointments no existe');
        console.error('❌ Ejecuta el script supabase-calendar-setup.sql en tu proyecto Supabase');
      }
      return false;
    }
    
    console.log('✅ Tabla calendar_appointments accesible');
    
    // Buscar citas existentes en el mismo día y horario
    let query = supabase
      .from('calendar_appointments')
      .select('id')
      .eq('day_date', dayDate)
      .eq('time_slot', timeSlot)
      .eq('status', 'confirmed');

    // Excluir la cita actual si se está editando
    if (excludeAppointmentId) {
      query = query.neq('id', excludeAppointmentId);
    }

    const { data, error } = await query;

    if (error) {
      console.error('❌ Error en consulta de disponibilidad:', error);
      return false;
    }

    // Verificar si hay menos de 35 citas en ese horario (límite del gimnasio)
    const isAvailable = data.length < 35;
    console.log(`✅ Slot ${dayDate} ${timeSlot}: ${data.length}/35 ocupados, disponible: ${isAvailable}`);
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
    
    const { data, error } = await supabase
      .from('calendar_appointments')
      .select('*')
      .eq('employee_number', employeeNumber)
      .eq('status', 'confirmed')
      .order('day_date', { ascending: true })
      .order('time_slot', { ascending: true });

    if (error) throw error;

    console.log('✅ Citas del calendario obtenidas:', data?.length || 0);
    return { success: true, appointments: data || [] };
    
  } catch (error) {
    console.error('❌ Error obteniendo citas del calendario:', error);
    return { success: false, error: error.message, appointments: [] };
  }
};

// 📖 OBTENER TODAS LAS CITAS DEL CALENDARIO
export const getAllCalendarAppointments = async () => {
  try {
    console.log('🚀 Obteniendo todas las citas del calendario...');
    
    const { data, error } = await supabase
      .from('calendar_appointments')
      .select('*')
      .order('day_date', { ascending: true })
      .order('time_slot', { ascending: true });

    if (error) throw error;

    console.log('✅ Todas las citas del calendario obtenidas:', data?.length || 0);
    return { success: true, appointments: data || [] };
    
  } catch (error) {
    console.error('❌ Error obteniendo todas las citas del calendario:', error);
    return { success: false, error: error.message, appointments: [] };
  }
};

// 📅 OBTENER CITAS DEL CALENDARIO POR FECHA
export const getCalendarAppointmentsByDate = async (date) => {
  try {
    console.log('🚀 Obteniendo citas del calendario para fecha:', date);
    
    const { data, error } = await supabase
      .from('calendar_appointments')
      .select('*')
      .eq('day_date', date)
      .eq('status', 'confirmed')
      .order('time_slot', { ascending: true });

    if (error) throw error;

    console.log('✅ Citas del calendario para fecha obtenidas:', data?.length || 0);
    return { success: true, appointments: data || [] };
    
  } catch (error) {
    console.error('❌ Error obteniendo citas del calendario por fecha:', error);
    return { success: false, error: error.message, appointments: [] };
  }
};

// 🔔 SUSCRIBIRSE A CAMBIOS EN EL CALENDARIO (REAL-TIME)
export const subscribeToCalendarAppointments = (callback) => {
  try {
    console.log('🔔 Iniciando suscripción a cambios del calendario...');
    
    // Primero cargar las citas existentes
    getAllCalendarAppointments().then(result => {
      if (result.success) {
        console.log('✅ Citas iniciales del calendario cargadas:', result.appointments.length);
        callback(result.appointments);
      } else {
        console.error('❌ Error cargando citas iniciales del calendario:', result.error);
        callback([]);
      }
    });

    // Suscribirse a cambios en tiempo real
    const subscription = supabase
      .channel('calendar_appointments_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'calendar_appointments'
        },
        async (payload) => {
          console.log('🔄 Cambio en citas del calendario:', payload);
          
          // Recargar todas las citas después de un cambio
          const result = await getAllCalendarAppointments();
          if (result.success) {
            callback(result.appointments);
          }
        }
      )
      .subscribe();

    console.log('✅ Suscrito a cambios del calendario');
    return subscription;
    
  } catch (error) {
    console.error('❌ Error suscribiéndose al calendario:', error);
    // Fallback: cargar citas una vez
    getAllCalendarAppointments().then(result => {
      if (result.success) {
        callback(result.appointments);
      } else {
        callback([]);
      }
    });
    return null;
  }
};

// 🔔 SUSCRIBIRSE A CITAS DEL CALENDARIO DE UN EMPLEADO (REAL-TIME)
export const subscribeToEmployeeCalendarAppointments = (employeeNumber, callback) => {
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

    // Suscribirse a cambios en tiempo real
    const subscription = supabase
      .channel(`employee_calendar_${employeeNumber}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'calendar_appointments',
          filter: `employee_number=eq.${employeeNumber}`
        },
        async (payload) => {
          console.log('🔄 Cambio en citas del calendario del empleado:', payload);
          
          // Recargar las citas del empleado después de un cambio
          const result = await getCalendarAppointmentsByEmployee(employeeNumber);
          if (result.success) {
            callback(result.appointments);
          }
        }
      )
      .subscribe();

    console.log('✅ Suscrito a cambios del calendario del empleado');
    return subscription;
    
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
    return null;
  }
};

// ✏️ ACTUALIZAR CITA DEL CALENDARIO
export const updateCalendarAppointment = async (appointmentId, updates) => {
  try {
    console.log('✏️ Actualizando cita del calendario:', appointmentId, updates);
    
    // Si se actualiza la fecha o el día, recalcular day_key
    if (updates.day_date || updates.day_name) {
      const dayName = updates.day_name || 'unknown';
      const dayDate = updates.day_date || 'unknown';
      updates.day_key = `${dayName.toLowerCase()}_${dayDate.replace(/-/g, '_')}`;
    }
    
    updates.updated_at = new Date().toISOString();

    const { data, error } = await supabase
      .from('calendar_appointments')
      .update(updates)
      .eq('id', appointmentId)
      .select()
      .single();

    if (error) throw error;

    console.log('✅ Cita del calendario actualizada exitosamente:', data.id);
    return { success: true, appointment: data };
    
  } catch (error) {
    console.error('❌ Error actualizando cita del calendario:', error);
    return { success: false, error: error.message };
  }
};



// ❌ CANCELAR CITA DEL CALENDARIO
export const cancelCalendarAppointment = async (appointmentId) => {
  try {
    console.log('❌ Cancelando cita del calendario:', appointmentId);
    
    const { data, error } = await supabase
      .from('calendar_appointments')
      .update({ 
        status: 'cancelled',
        updated_at: new Date().toISOString()
      })
      .eq('id', appointmentId)
      .select()
      .single();

    if (error) throw error;

    console.log('✅ Cita del calendario cancelada exitosamente:', data.id);
    return { success: true, appointment: data };
    
  } catch (error) {
    console.error('❌ Error cancelando cita del calendario:', error);
    return { success: false, error: error.message };
  }
};

// ✅ COMPLETAR CITA DEL CALENDARIO
export const completeCalendarAppointment = async (appointmentId) => {
  try {
    console.log('✅ Completando cita del calendario:', appointmentId);
    
    const { data, error } = await supabase
      .from('calendar_appointments')
      .update({ 
        status: 'completed',
        updated_at: new Date().toISOString()
      })
      .eq('id', appointmentId)
      .select()
      .single();

    if (error) throw error;

    console.log('✅ Cita del calendario completada exitosamente:', data.id);
    return { success: true, appointment: data };
    
  } catch (error) {
    console.error('❌ Error completando cita del calendario:', error);
    return { success: false, error: error.message };
  }
};

// 📊 OBTENER ESTADÍSTICAS DEL CALENDARIO
export const getCalendarStats = async () => {
  try {
    console.log('📊 Obteniendo estadísticas del calendario...');
    
    const { data, error } = await supabase
      .from('calendar_appointments')
      .select('status, day_name, created_at');

    if (error) throw error;

    const stats = {
      total: data.length,
      confirmed: data.filter(a => a.status === 'confirmed').length,
      completed: data.filter(a => a.status === 'completed').length,
      cancelled: data.filter(a => a.status === 'cancelled').length,
      byDay: {
        domingo: data.filter(a => a.day_name === 'domingo').length,
        lunes: data.filter(a => a.day_name === 'lunes').length,
        martes: data.filter(a => a.day_name === 'martes').length,
        miércoles: data.filter(a => a.day_name === 'miércoles').length,
        jueves: data.filter(a => a.day_name === 'jueves').length,
        viernes: data.filter(a => a.day_name === 'viernes').length,
        sábado: data.filter(a => a.day_name === 'sábado').length
      }
    };

    console.log('✅ Estadísticas del calendario obtenidas');
    return { success: true, stats };
    
  } catch (error) {
    console.error('❌ Error obteniendo estadísticas del calendario:', error);
    return { success: false, error: error.message };
  }
};

// 🧪 FUNCIÓN DE PRUEBA PARA DIAGNOSTICAR LA TABLA DEL CALENDARIO
export const testCalendarAppointmentsTable = async () => {
  try {
    console.log('🧪 Probando tabla calendar_appointments...');
    
    // 1. Verificar si la tabla existe
    const { data: tableTest, error: tableError } = await supabase
      .from('calendar_appointments')
      .select('*')
      .limit(1);
    
    if (tableError) {
      console.error('❌ Error accediendo a calendar_appointments:', tableError);
      return {
        success: false,
        error: tableError.message,
        code: tableError.code,
        details: tableError
      };
    }
    
    console.log('✅ Tabla calendar_appointments accesible');
    
    // 2. Verificar estructura de la tabla
    if (tableTest && tableTest.length > 0) {
      const columns = Object.keys(tableTest[0]);
      console.log('✅ Columnas disponibles:', columns);
      
      // Verificar columnas críticas para la nueva estructura
      const requiredColumns = ['id', 'employee_number', 'employee_name', 'day_name', 'day_date', 'time_slot', 'day_key', 'status'];
      const missingColumns = requiredColumns.filter(col => !columns.includes(col));
      
      if (missingColumns.length > 0) {
        console.error('❌ Columnas faltantes:', missingColumns);
        return {
          success: false,
          error: `Columnas faltantes: ${missingColumns.join(', ')}`,
          columns: columns,
          missing: missingColumns
        };
      }
      
      console.log('✅ Todas las columnas requeridas están presentes');
    } else {
      console.log('ℹ️ Tabla calendar_appointments está vacía (esto es normal)');
    }
    
    // 3. Intentar una consulta simple
    const { data: queryTest, error: queryError } = await supabase
      .from('calendar_appointments')
      .select('id, employee_name, day_date, time_slot')
      .limit(5);
    
    if (queryError) {
      console.error('❌ Error en consulta de prueba:', queryError);
      return {
        success: false,
        error: `Error en consulta: ${queryError.message}`,
        details: queryError
      };
    }
    
    console.log('✅ Consulta de prueba exitosa');
    
    return {
      success: true,
      message: 'Tabla calendar_appointments funcionando correctamente',
      columns: tableTest && tableTest.length > 0 ? Object.keys(tableTest[0]) : [],
      sampleData: queryTest
    };
    
  } catch (error) {
    console.error('❌ Error en prueba de tabla del calendario:', error);
    return {
      success: false,
      error: error.message,
      details: error
    };
  }
};

// 🔄 SINCRONIZAR CITAS LOCALES CON SUPABASE
export const syncLocalAppointmentsWithSupabase = async (localAppointments) => {
  try {
    console.log('🔄 Sincronizando citas locales con Supabase...');
    
    if (!localAppointments || localAppointments.length === 0) {
      console.log('ℹ️ No hay citas locales para sincronizar');
      return { success: true, synced: 0 };
    }

    let syncedCount = 0;
    const errors = [];

    for (const localAppointment of localAppointments) {
      try {
        // Verificar si la cita ya existe en Supabase
        const { data: existingAppointment } = await supabase
          .from('calendar_appointments')
          .select('id')
          .eq('employee_number', localAppointment.employeeNumber)
          .eq('day_date', localAppointment.dayDate)
          .eq('time_slot', localAppointment.timeSlot)
          .eq('status', 'confirmed')
          .single();

        if (existingAppointment) {
          console.log(`ℹ️ Cita ya existe en Supabase: ${localAppointment.employeeName} - ${localAppointment.dayDate} ${localAppointment.timeSlot}`);
          continue;
        }

        // Crear la cita en Supabase
        const result = await createCalendarAppointment(localAppointment);
        if (result.success) {
          syncedCount++;
          console.log(`✅ Cita sincronizada: ${localAppointment.employeeName} - ${localAppointment.dayDate} ${localAppointment.timeSlot}`);
        } else {
          errors.push(`Error sincronizando cita: ${result.error}`);
        }
      } catch (error) {
        console.error(`❌ Error sincronizando cita individual:`, error);
        errors.push(`Error sincronizando cita: ${error.message}`);
      }
    }

    console.log(`✅ Sincronización completada: ${syncedCount} citas sincronizadas`);
    if (errors.length > 0) {
      console.warn(`⚠️ Errores durante la sincronización:`, errors);
    }

    return { 
      success: true, 
      synced: syncedCount, 
      errors: errors,
      total: localAppointments.length 
    };
    
  } catch (error) {
    console.error('❌ Error en sincronización con Supabase:', error);
    return { success: false, error: error.message };
  }
};

// 💾 GUARDAR CITA EN EL CALENDARIO (ALIAS DE createCalendarAppointment)
export const saveCalendarAppointment = async (appointmentData) => {
  console.log('💾 Guardando cita en el calendario (alias de createCalendarAppointment)...');
  return await createCalendarAppointment(appointmentData);
};

// 🗑️ ELIMINAR CITA DEL CALENDARIO
export const deleteCalendarAppointment = async (appointmentId) => {
  try {
    console.log('🗑️ Eliminando cita del calendario con ID:', appointmentId);
    
    if (!appointmentId) {
      throw new Error('ID de cita requerido para eliminación');
    }

    const { data, error } = await supabase
      .from('calendar_appointments')
      .delete()
      .eq('id', appointmentId)
      .select()
      .single();

    if (error) {
      console.error('❌ Error eliminando cita de Supabase:', error);
      throw error;
    }

    console.log('✅ Cita eliminada exitosamente de Supabase:', data);
    return { success: true, deletedAppointment: data };
    
  } catch (error) {
    console.error('❌ Error eliminando cita del calendario:', error);
    return { success: false, error: error.message };
  }
};

// 🧪 PROBAR CONEXIÓN CON SUPABASE
export const testSupabaseConnection = async () => {
  try {
    console.log('🧪 Probando conexión con Supabase...');
    
    // 1. Probar conexión básica - usar una consulta más simple
    const { error: connectionError } = await supabase
      .from('calendar_appointments')
      .select('id')
      .limit(1);
    
    if (connectionError) {
      // Si la tabla no existe, es normal en la primera vez
      if (connectionError.code === 'PGRST116') {
        console.log('✅ Conexión exitosa - Tabla calendar_appointments no existe aún');
        return { 
          success: true, 
          message: 'Conectado (tabla calendar_appointments no existe)', 
          tableExists: false 
        };
      }
      
      console.error('❌ Error de conexión con Supabase:', connectionError);
      return {
        success: false,
        error: connectionError.message,
        code: connectionError.code,
        details: connectionError
      };
    }
    
    console.log('✅ Conexión con Supabase establecida');
    
    // 2. Verificar configuración de Supabase
    const { data: configTest } = await supabase.auth.getSession();
    
    return {
      success: true,
      message: 'Conexión con Supabase funcionando correctamente',
      tableAccessible: true,
      tableExists: true,
      hasSession: !!configTest.session,
      timestamp: new Date().toISOString()
    };
    
  } catch (error) {
    console.error('❌ Error probando conexión con Supabase:', error);
    return {
      success: false,
      error: error.message,
      details: error
    };
  }
};
