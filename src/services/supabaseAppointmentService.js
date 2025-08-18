// 📅 SERVICIO DE CITAS CON SUPABASE
// Servicio de citas usando Supabase

import { supabase } from '../lib/supabase';
import { createDateTimeFromDateAndTime, convertTimeTo24Hour, is12HourFormat } from '../utils/timeUtils';
import { getUserId } from './supabaseAuthService';

// 📋 CREAR NUEVA CITA
export const createAppointment = async (appointmentData) => {
  try {
    const userId = getUserId();
    
    if (!userId) {
      throw new Error('Usuario no autenticado');
    }

    // Combinar date y time en date_time
    const dateTime = createDateTimeFromDateAndTime(appointmentData.date, appointmentData.time);
    
    // Verificar que la fecha sea válida
    if (isNaN(dateTime.getTime())) {
      throw new Error(`Fecha inválida: ${appointmentData.date}T${appointmentData.time}`);
    }

    const appointment = {
      user_id: userId,
      date_time: dateTime.toISOString(),
      service: appointmentData.service || 'Entrenamiento',
      notes: appointmentData.notes || '',
      status: 'confirmed',
      created_at: new Date().toISOString()
    };

    const { data, error } = await supabase
      .from('appointments')
      .insert([appointment])
      .select()
      .single();

    if (error) throw error;

    console.log('✅ Cita creada exitosamente:', data.id);
    return { success: true, appointment: data };
  } catch (error) {
    console.error('❌ Error creando cita:', error);
    return { success: false, error: error.message };
  }
};

// 📖 OBTENER TODAS LAS CITAS DEL USUARIO
export const getUserAppointments = async () => {
  try {
    const userId = getUserId();
    
    if (!userId) {
      console.log('🔌 Modo offline: Usuario no autenticado, usando localStorage');
      
      // 🔌 MODO OFFLINE: Obtener citas del localStorage
      try {
        const localAppointments = JSON.parse(localStorage.getItem('appointments')) || [];
        console.log('✅ Citas obtenidas del localStorage:', localAppointments.length);
        
        // Filtrar citas válidas
        const validAppointments = localAppointments.filter(appt => 
          appt.employeeNumber && appt.fullName && appt.day && appt.time
        );
        
        return { success: true, appointments: validAppointments, source: 'localStorage' };
      } catch (localError) {
        console.error('❌ Error leyendo localStorage:', localError);
        return { success: false, error: 'Error leyendo citas locales', appointments: [] };
      }
    }

    // 🔌 MODO ONLINE: Obtener citas de Supabase
    console.log('🌐 Modo online: Usuario autenticado, consultando Supabase');
    const { data, error } = await supabase
      .from('appointments')
      .select('*')
      .eq('user_id', userId)
      .order('date_time', { ascending: true });

    if (error) throw error;

    console.log('✅ Citas obtenidas de Supabase:', data?.length || 0);
    return { success: true, appointments: data || [], source: 'supabase' };
  } catch (error) {
    console.error('❌ Error obteniendo citas:', error);
    
    // 🔌 FALLBACK: Intentar localStorage si Supabase falla
    try {
      console.log('🔄 Fallback a localStorage por error en Supabase');
      const localAppointments = JSON.parse(localStorage.getItem('appointments')) || [];
      const validAppointments = localAppointments.filter(appt => 
        appt.employeeNumber && appt.fullName && appt.day && appt.time
      );
      
      return { 
        success: true, 
        appointments: validAppointments, 
        source: 'localStorage-fallback',
        warning: 'Usando datos locales por error en conexión'
      };
    } catch (localError) {
      console.error('❌ Error en fallback a localStorage:', localError);
      return { success: false, error: error.message, appointments: [] };
    }
  }
};

// 🔍 OBTENER CITA POR ID
export const getAppointmentById = async (appointmentId) => {
  try {
    const userId = getUserId();
    
    if (!userId) {
      console.log('🔌 Modo offline: Usuario no autenticado, usando localStorage');
      
      // 🔌 MODO OFFLINE: Buscar en localStorage
      try {
        const localAppointments = JSON.parse(localStorage.getItem('appointments')) || [];
        const appointment = localAppointments.find(appt => appt.id === appointmentId);
        
        if (appointment) {
          console.log('✅ Cita encontrada en localStorage');
          return { success: true, appointment, source: 'localStorage' };
        } else {
          console.log('❌ Cita no encontrada en localStorage');
          return { success: false, error: 'Cita no encontrada', source: 'localStorage' };
        }
      } catch (localError) {
        console.error('❌ Error leyendo localStorage:', localError);
        return { success: false, error: 'Error leyendo citas locales' };
      }
    }

    // 🔌 MODO ONLINE: Buscar en Supabase
    console.log('🌐 Modo online: Usuario autenticado, consultando Supabase');
    const { data, error } = await supabase
      .from('appointments')
      .select('*')
      .eq('id', appointmentId)
      .eq('user_id', userId)
      .single();

    if (error) throw error;

    return { success: true, appointment: data, source: 'supabase' };
  } catch (error) {
    console.error('❌ Error obteniendo cita:', error);
    
    // 🔌 FALLBACK: Intentar localStorage si Supabase falla
    try {
      console.log('🔄 Fallback a localStorage por error en Supabase');
      const localAppointments = JSON.parse(localStorage.getItem('appointments')) || [];
      const appointment = localAppointments.find(appt => appt.id === appointmentId);
      
      if (appointment) {
        return { 
          success: true, 
          appointment, 
          source: 'localStorage-fallback',
          warning: 'Usando datos locales por error en conexión'
        };
      } else {
        return { success: false, error: 'Cita no encontrada' };
      }
    } catch (localError) {
      console.error('❌ Error en fallback a localStorage:', localError);
      return { success: false, error: error.message };
    }
  }
};

// ✏️ ACTUALIZAR CITA
export const updateAppointment = async (appointmentId, updates) => {
  try {
    const userId = getUserId();
    
    if (!userId) {
      throw new Error('Usuario no autenticado');
    }

    // Si se actualiza date o time, combinar en date_time
    if (updates.date || updates.time) {
      const currentAppointment = await getAppointmentById(appointmentId);
      if (!currentAppointment.success) {
        throw new Error('No se pudo obtener la cita actual');
      }

      const currentDateTime = new Date(currentAppointment.appointment.date_time);
      const newDate = updates.date || currentDateTime.toISOString().split('T')[0];
      let newTime = updates.time || currentDateTime.toTimeString().split(' ')[0];
      
      // Si se está actualizando el tiempo y viene en formato 12 horas, convertirlo
      if (updates.time && is12HourFormat(updates.time)) {
        newTime = convertTimeTo24Hour(updates.time);
      }
      
      // Crear la nueva fecha y hora
      const newDateTime = new Date(`${newDate}T${newTime}`);
      
      // Verificar que la fecha sea válida
      if (isNaN(newDateTime.getTime())) {
        throw new Error(`Fecha inválida: ${newDate}T${newTime}`);
      }
      
      updates.date_time = newDateTime.toISOString();
      
      // Remover date y time del objeto updates
      delete updates.date;
      delete updates.time;
    }

    updates.updated_at = new Date().toISOString();

    const { data, error } = await supabase
      .from('appointments')
      .update(updates)
      .eq('id', appointmentId)
      .eq('user_id', userId)
      .select()
      .single();

    if (error) throw error;

    console.log('✅ Cita actualizada exitosamente:', data.id);
    return { success: true, appointment: data };
  } catch (error) {
    console.error('❌ Error actualizando cita:', error);
    return { success: false, error: error.message };
  }
};

// 🗑️ ELIMINAR CITA
export const deleteAppointment = async (appointmentId) => {
  try {
    const userId = getUserId();
    
    if (!userId) {
      throw new Error('Usuario no autenticado');
    }

    const { error } = await supabase
      .from('appointments')
      .delete()
      .eq('id', appointmentId)
      .eq('user_id', userId);

    if (error) throw error;

    console.log('✅ Cita eliminada exitosamente:', appointmentId);
    return { success: true };
  } catch (error) {
    console.error('❌ Error eliminando cita:', error);
    return { success: false, error: error.message };
  }
};

// 📅 OBTENER CITAS POR FECHA
export const getAppointmentsByDate = async (date) => {
  try {
    const userId = getUserId();
    
    if (!userId) {
      throw new Error('Usuario no autenticado');
    }

    // Crear rango de fechas para el día completo
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const { data, error } = await supabase
      .from('appointments')
      .select('*')
      .eq('user_id', userId)
      .gte('date_time', startOfDay.toISOString())
      .lte('date_time', endOfDay.toISOString())
      .order('date_time', { ascending: true });

    if (error) throw error;

    return { success: true, appointments: data || [] };
  } catch (error) {
    console.error('❌ Error obteniendo citas por fecha:', error);
    return { success: false, error: error.message, appointments: [] };
  }
};

// 📊 OBTENER ESTADÍSTICAS DE CITAS
export const getAppointmentStats = async () => {
  try {
    const userId = getUserId();
    
    if (!userId) {
      throw new Error('Usuario no autenticado');
    }

    const { data, error } = await supabase
      .from('appointments')
      .select('status, date_time')
      .eq('user_id', userId);

    if (error) throw error;

    const stats = {
      total: data.length,
      confirmed: data.filter(a => a.status === 'confirmed').length,
      completed: data.filter(a => a.status === 'completed').length,
      cancelled: data.filter(a => a.status === 'cancelled').length,
      upcoming: data.filter(a => {
        const appointmentDate = new Date(a.date_time);
        return appointmentDate > new Date() && a.status === 'confirmed';
      }).length
    };

    return { success: true, stats };
  } catch (error) {
    console.error('❌ Error obteniendo estadísticas:', error);
    return { success: false, error: error.message };
  }
};

// ❌ CANCELAR CITA
export const cancelAppointment = async (appointmentId) => {
  try {
    const userId = getUserId();
    
    if (!userId) {
      throw new Error('Usuario no autenticado');
    }

    const { data, error } = await supabase
      .from('appointments')
      .update({ 
        status: 'cancelled',
        updated_at: new Date().toISOString()
      })
      .eq('id', appointmentId)
      .eq('user_id', userId)
      .select()
      .single();

    if (error) throw error;

    console.log('✅ Cita cancelada exitosamente:', data.id);
    return { success: true, appointment: data };
  } catch (error) {
    console.error('❌ Error cancelando cita:', error);
    return { success: false, error: error.message };
  }
};

// ✅ COMPLETAR CITA
export const completeAppointment = async (appointmentId) => {
  try {
    const userId = getUserId();
    
    if (!userId) {
      throw new Error('Usuario no autenticado');
    }

    const { data, error } = await supabase
      .from('appointments')
      .update({ 
        status: 'completed',
        updated_at: new Date().toISOString()
      })
      .eq('id', appointmentId)
      .eq('user_id', userId)
      .select()
      .single();

    if (error) throw error;

    console.log('✅ Cita completada exitosamente:', data.id);
    return { success: true, appointment: data };
  } catch (error) {
    console.error('❌ Error completando cita:', error);
    return { success: false, error: error.message };
  }
};

// 🔔 SUSCRIBIRSE A TODAS LAS CITAS (REAL-TIME)
export const subscribeToAllAppointments = (callback) => {
  try {
    const userId = getUserId();
    
    if (!userId) {
      console.error('❌ Usuario no autenticado para suscripción');
      return null;
    }

    const subscription = supabase
      .channel('appointments_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'appointments',
          filter: `user_id=eq.${userId}`
        },
        (payload) => {
          console.log('🔄 Cambio en citas:', payload);
          callback(payload);
        }
      )
      .subscribe();

    console.log('✅ Suscrito a cambios de citas');
    return subscription;
  } catch (error) {
    console.error('❌ Error suscribiéndose a citas:', error);
    return null;
  }
};

// 🔔 SUSCRIBIRSE A TODAS LAS CITAS SIN FILTRO (ADMIN - REAL-TIME)
export const subscribeToAllAppointmentsAdmin = (callback) => {
  try {
    console.log('🔔 Iniciando suscripción admin a todas las citas...');
    
    // Primero cargar las citas existentes
    getAllAppointments().then(result => {
      if (result.success) {
        console.log('✅ Citas iniciales cargadas:', result.appointments.length);
        callback(result.appointments);
      } else {
        console.error('❌ Error cargando citas iniciales:', result.error);
        callback([]);
      }
    });

    // Suscribirse a cambios en tiempo real
    const subscription = supabase
      .channel('all_appointments_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'appointments'
        },
        async (payload) => {
          console.log('🔄 Cambio en todas las citas:', payload);
          
          // Recargar todas las citas después de un cambio
          const result = await getAllAppointments();
          if (result.success) {
            callback(result.appointments);
          }
        }
      )
      .subscribe();

    console.log('✅ Suscrito a cambios de todas las citas (admin)');
    return subscription;
  } catch (error) {
    console.error('❌ Error suscribiéndose a todas las citas:', error);
    // Fallback: cargar citas una vez
    getAllAppointments().then(result => {
      if (result.success) {
        callback(result.appointments);
      } else {
        callback([]);
      }
    });
    return null;
  }
};

// 🔔 SUSCRIBIRSE A CITAS DE EMPLEADO (REAL-TIME)
export const subscribeToEmployeeAppointments = (employeeId, callback) => {
  try {
    if (!employeeId) {
      console.error('❌ ID de empleado requerido para suscripción');
      return null;
    }

    const subscription = supabase
      .channel('employee_appointments_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'appointments',
          filter: `employee_id=eq.${employeeId}`
        },
        (payload) => {
          console.log('🔄 Cambio en citas de empleado:', payload);
          callback(payload);
        }
      )
      .subscribe();

    console.log('✅ Suscrito a cambios de citas de empleado');
    return subscription;
  } catch (error) {
    console.error('❌ Error suscribiéndose a citas de empleado:', error);
    return null;
  }
};

// �� VERIFICAR DISPONIBILIDAD DE UN SLOT
export const isSlotAvailable = async (date, time, excludeAppointmentId = null) => {
  try {
    console.log('🔍 Verificando disponibilidad para', date, time);
    
    // Verificar que la tabla appointments existe y es accesible
    const { data: tableInfo, error: tableError } = await supabase
      .from('appointments')
      .select('*')
      .limit(1);
    
    if (tableError) {
      console.error('❌ Error accediendo a appointments:', tableError);
      if (tableError.code === 'PGRST116') {
        console.error('❌ La tabla appointments no existe');
        console.error('❌ Ejecuta el script supabase-setup.sql en tu proyecto Supabase');
      }
      
      return false;
    }
    
    console.log('✅ Tabla appointments accesible, estructura:', Object.keys(tableInfo[0] || {}));
    
    // Combinar date y time en date_time para la consulta
    const dateTime = createDateTimeFromDateAndTime(date, time);
    
    // Verificar que la fecha sea válida
    if (isNaN(dateTime.getTime())) {
      console.error('❌ Fecha inválida creada:', `${date}T${time}`);
      return false;
    }
    
    const startTime = new Date(dateTime);
    const endTime = new Date(dateTime);
    endTime.setMinutes(endTime.getMinutes() + 60); // 1 hora de duración

    let query = supabase
      .from('appointments')
      .select('id')
      .eq('status', 'confirmed')
      .gte('date_time', startTime.toISOString())
      .lt('date_time', endTime.toISOString());

    // Excluir la cita actual si se está editando
    if (excludeAppointmentId) {
      query = query.neq('id', excludeAppointmentId);
    }

    const { data, error } = await query;

    if (error) {
      console.error('❌ Error en consulta de disponibilidad:', error);
      return false;
    }

    // Si no hay citas en ese horario, está disponible
    const isAvailable = data.length === 0;
    console.log('✅ Slot disponible:', isAvailable);
    return isAvailable;
  } catch (error) {
    console.error('❌ Error verificando disponibilidad:', error);
    return false;
  }
};

// 📋 OBTENER TODAS LAS CITAS (ADMIN)
export const getAllAppointments = async () => {
  try {
    const { data, error } = await supabase
      .from('appointments')
      .select('*')
      .order('date_time', { ascending: true });

    if (error) throw error;

    return { success: true, appointments: data || [] };
  } catch (error) {
    console.error('❌ Error obteniendo todas las citas:', error);
    return { success: false, error: error.message, appointments: [] };
  }
};

// 🧪 FUNCIÓN DE PRUEBA PARA DIAGNOSTICAR LA TABLA
export const testAppointmentsTable = async () => {
  try {
    console.log('🧪 Probando tabla appointments...');
    
    // 1. Verificar si la tabla existe
    const { data: tableTest, error: tableError } = await supabase
      .from('appointments')
      .select('*')
      .limit(1);
    
    if (tableError) {
      console.error('❌ Error accediendo a appointments:', tableError);
      return {
        success: false,
        error: tableError.message,
        code: tableError.code,
        details: tableError
      };
    }
    
    console.log('✅ Tabla appointments accesible');
    
    // 2. Verificar estructura de la tabla
    if (tableTest && tableTest.length > 0) {
      const columns = Object.keys(tableTest[0]);
      console.log('✅ Columnas disponibles:', columns);
      
      // Verificar columnas críticas para la nueva estructura
      const requiredColumns = ['id', 'user_id', 'date_time', 'status'];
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
      console.log('ℹ️ Tabla appointments está vacía (esto es normal)');
    }
    
    // 3. Intentar una consulta simple
    const { data: queryTest, error: queryError } = await supabase
      .from('appointments')
      .select('id, date_time')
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
      message: 'Tabla appointments funcionando correctamente',
      columns: tableTest && tableTest.length > 0 ? Object.keys(tableTest[0]) : [],
      sampleData: queryTest
    };
    
  } catch (error) {
    console.error('❌ Error en prueba de tabla:', error);
    return {
      success: false,
      error: error.message,
      details: error
    };
  }
};
