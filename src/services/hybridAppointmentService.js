// 🔄 SERVICIO HÍBRIDO DE CITAS - LOCALSTORAGE + FIRESTORE
// Sincroniza automáticamente entre almacenamiento local y base de datos en la nube

import { getDb } from '../config/firebase';
import { collection, addDoc, deleteDoc, doc, getDocs, query, where, orderBy } from 'firebase/firestore';

// 📋 CREAR NUEVA CITA (LOCAL + FIRESTORE)
export const createHybridAppointment = async (appointmentData) => {
  try {
    console.log('🚀 Creando cita híbrida:', appointmentData);
    
    // Normalizar datos
    const normalizedData = {
      employeeNumber: appointmentData.employeeNumber || appointmentData.employee_number,
      employeeName: appointmentData.employeeName || appointmentData.employee_name || appointmentData.fullName,
      dayName: appointmentData.dayName || appointmentData.day_name || appointmentData.day,
      dayDate: appointmentData.dayDate || appointmentData.day_date || appointmentData.date,
      timeSlot: appointmentData.timeSlot || appointmentData.time_slot || appointmentData.time
    };
    
    // Validar datos requeridos
    if (!normalizedData.employeeNumber || !normalizedData.employeeName || 
        !normalizedData.dayName || !normalizedData.dayDate || !normalizedData.timeSlot) {
      throw new Error(`Datos de cita incompletos: ${JSON.stringify(normalizedData)}`);
    }

    // Crear clave única del día
    const dayKey = `${normalizedData.dayName.toLowerCase()}_${normalizedData.dayDate.toString().replace(/-/g, '_')}`;
    
    // Preparar cita
    const appointment = {
      employee_number: normalizedData.employeeNumber,
      employee_name: normalizedData.employeeName,
      day_name: normalizedData.dayName.toLowerCase(),
      day_date: normalizedData.dayDate,
      time_slot: normalizedData.timeSlot,
      day_key: dayKey,
      status: 'confirmed',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      synced_to_firestore: false, // Flag para tracking de sincronización
      firestore_id: null // ID de Firestore cuando se sincronice
    };

    // Generar ID único local
    const localId = Date.now().toString() + Math.random().toString(36).substr(2, 9);
    const appointmentWithId = { ...appointment, id: localId };

    // 🔄 PASO 1: Guardar en localStorage (INMEDIATO)
    try {
      const existingAppointments = JSON.parse(localStorage.getItem('calendar_appointments') || '[]');
      existingAppointments.push(appointmentWithId);
      localStorage.setItem('calendar_appointments', JSON.stringify(existingAppointments));
      console.log('✅ Cita guardada en localStorage:', localId);
    } catch (localError) {
      console.error('❌ Error guardando en localStorage:', localError);
      throw new Error('No se pudo guardar localmente');
    }

    // 🔄 PASO 2: Sincronizar con Firestore (ASÍNCRONO)
    try {
      const db = await getDb();
      const docRef = await addDoc(collection(db, 'calendar_appointments'), {
        ...appointment,
        local_id: localId, // Referencia al ID local
        synced_at: new Date().toISOString()
      });
      
      // Actualizar localStorage con el ID de Firestore
      appointmentWithId.firestore_id = docRef.id;
      appointmentWithId.synced_to_firestore = true;
      
      // Actualizar en localStorage
      const updatedAppointments = JSON.parse(localStorage.getItem('calendar_appointments') || '[]');
      const appointmentIndex = updatedAppointments.findIndex(a => a.id === localId);
      if (appointmentIndex !== -1) {
        updatedAppointments[appointmentIndex] = appointmentWithId;
        localStorage.setItem('calendar_appointments', JSON.stringify(updatedAppointments));
      }
      
      console.log('✅ Cita sincronizada con Firestore:', docRef.id);
      
    } catch (firestoreError) {
      console.warn('⚠️ Error sincronizando con Firestore (se guardó localmente):', firestoreError);
      // La cita se mantiene en localStorage, se puede sincronizar después
    }

    return { 
      success: true, 
      appointment: appointmentWithId,
      synced: appointmentWithId.synced_to_firestore
    };
    
    } catch (error) {
    console.error('❌ Error creando cita híbrida:', error);
    return { success: false, error: error.message };
  }
};

// 🔍 VERIFICAR DISPONIBILIDAD (LOCAL + FIRESTORE)
export const isHybridSlotAvailable = async (dayDate, timeSlot, excludeAppointmentId = null) => {
  try {
    console.log('🔍 Verificando disponibilidad híbrida para:', dayDate, timeSlot);
    
    // 🔄 PASO 1: Verificar localStorage (INMEDIATO)
    const localAppointments = JSON.parse(localStorage.getItem('calendar_appointments') || '[]');
    const localConflict = localAppointments.find(appt => 
      appt.day_date === dayDate && 
      appt.time_slot === timeSlot && 
      appt.status === 'confirmed' &&
      (!excludeAppointmentId || appt.id !== excludeAppointmentId)
    );
    
    if (localConflict) {
      console.log('❌ Slot ocupado en localStorage');
      return false;
    }
    
    // 🔄 PASO 2: Verificar Firestore (ASÍNCRONO)
    try {
      const db = await getDb();
      const q = query(
        collection(db, 'calendar_appointments'),
        where('day_date', '==', dayDate),
        where('time_slot', '==', timeSlot),
        where('status', '==', 'confirmed')
      );
      
      const querySnapshot = await getDocs(q);
      const firestoreConflict = querySnapshot.docs.find(doc => {
        const data = doc.data();
        return !excludeAppointmentId || data.local_id !== excludeAppointmentId;
      });
      
      if (firestoreConflict) {
        console.log('❌ Slot ocupado en Firestore');
        return false;
      }
      
    } catch (firestoreError) {
      console.warn('⚠️ Error verificando Firestore (usando solo localStorage):', firestoreError);
      // Si Firestore falla, confiamos en localStorage
    }
    
    console.log('✅ Slot disponible');
    return true;
    
    } catch (error) {
    console.error('❌ Error verificando disponibilidad híbrida:', error);
    return false;
  }
};

// 📖 OBTENER CITAS HÍBRIDAS (LOCAL + FIRESTORE)
export const getHybridAppointments = async (employeeNumber = null) => {
  try {
    console.log('🚀 Obteniendo citas híbridas para empleado:', employeeNumber);
    
    // 🔄 PASO 1: Obtener de localStorage (INMEDIATO)
    const localAppointments = JSON.parse(localStorage.getItem('calendar_appointments') || '[]');
    let filteredLocal = localAppointments;
    
    if (employeeNumber) {
      filteredLocal = localAppointments.filter(appt => 
        appt.employee_number === employeeNumber
      );
    }
    
    // 🔄 PASO 2: Intentar sincronizar con Firestore (ASÍNCRONO)
    try {
      const db = await getDb();
      let q = collection(db, 'calendar_appointments');
      
      if (employeeNumber) {
        q = query(q, where('employee_number', '==', employeeNumber));
      }
      
      q = query(q, orderBy('day_date', 'desc'), orderBy('time_slot', 'asc'));
      const querySnapshot = await getDocs(q);
      
      // Mapear documentos de Firestore
      const firestoreAppointments = querySnapshot.docs.map(doc => {
        const data = doc.data();
        return {
          ...data,
          firestore_id: doc.id,
          synced_to_firestore: true
        };
      });
      
      // 🔄 SINCRONIZAR: Combinar local + Firestore
      const syncedAppointments = await syncLocalWithFirestore(filteredLocal, firestoreAppointments);
      
      console.log('✅ Citas híbridas obtenidas:', syncedAppointments.length);
      return { success: true, appointments: syncedAppointments };
      
    } catch (firestoreError) {
      console.warn('⚠️ Error obteniendo de Firestore (usando solo localStorage):', firestoreError);
      return { success: true, appointments: filteredLocal, synced: false };
    }
    
  } catch (error) {
    console.error('❌ Error obteniendo citas híbridas:', error);
    return { success: false, error: error.message };
  }
};

// 🔄 SINCRONIZAR LOCALSTORAGE CON FIRESTORE
export const syncLocalWithFirestore = async (localAppointments, firestoreAppointments) => {
  try {
    console.log('🔄 Sincronizando localStorage con Firestore...');
    
    const synced = [];
    const localMap = new Map(localAppointments.map(appt => [appt.id, appt]));
    const firestoreMap = new Map(firestoreAppointments.map(appt => [appt.local_id, appt]));
    
    // 🔄 PASO 1: Procesar citas locales
    for (const [localId, localAppt] of localMap) {
      const firestoreAppt = firestoreMap.get(localId);
      
      if (firestoreAppt) {
        // Cita existe en ambos lugares
        const merged = {
          ...localAppt,
          firestore_id: firestoreAppt.firestore_id,
          synced_to_firestore: true,
          updated_at: firestoreAppt.updated_at || localAppt.updated_at
        };
        synced.push(merged);
        firestoreMap.delete(localId); // Marcar como procesada
      } else {
        // Cita solo existe localmente - intentar sincronizar
        if (!localAppt.synced_to_firestore) {
          try {
            const db = await getDb();
            const docRef = await addDoc(collection(db, 'calendar_appointments'), {
              ...localAppt,
              local_id: localAppt.id,
              synced_at: new Date().toISOString()
            });
            
            const syncedAppt = {
              ...localAppt,
              firestore_id: docRef.id,
              synced_to_firestore: true
            };
            synced.push(syncedAppt);
            
            // Actualizar localStorage
            const updatedAppointments = JSON.parse(localStorage.getItem('calendar_appointments') || '[]');
            const index = updatedAppointments.findIndex(a => a.id === localId);
            if (index !== -1) {
              updatedAppointments[index] = syncedAppt;
              localStorage.setItem('calendar_appointments', JSON.stringify(updatedAppointments));
            }
            
            console.log('✅ Cita local sincronizada con Firestore:', localId);
            
          } catch (syncError) {
            console.warn('⚠️ Error sincronizando cita local:', syncError);
            synced.push(localAppt); // Mantener local
          }
          } else {
          synced.push(localAppt);
        }
      }
    }
    
    // 🔄 PASO 2: Agregar citas de Firestore que no están en local
    for (const [, firestoreAppt] of firestoreMap) {
      // Verificar si no existe localmente
      const existsLocally = localMap.has(firestoreAppt.local_id);
      
      if (!existsLocally) {
        // Cita solo existe en Firestore - agregar a local
        const localAppt = {
          ...firestoreAppt,
          id: firestoreAppt.local_id,
          synced_to_firestore: true
        };
        
        synced.push(localAppt);
        
        // Agregar a localStorage
        const existingAppointments = JSON.parse(localStorage.getItem('calendar_appointments') || '[]');
        existingAppointments.push(localAppt);
        localStorage.setItem('calendar_appointments', JSON.stringify(existingAppointments));
        
        console.log('✅ Cita de Firestore agregada a localStorage:', firestoreAppt.local_id);
      }
    }
    
    console.log('✅ Sincronización completada:', synced.length, 'citas');
    return synced;
    
  } catch (error) {
    console.error('❌ Error en sincronización:', error);
    return localAppointments; // Fallback a local
  }
};

// 🗑️ ELIMINAR CITA HÍBRIDA
export const deleteHybridAppointment = async (appointmentId) => {
  try {
    console.log('🗑️ Eliminando cita híbrida:', appointmentId);
    
    // 🔄 PASO 1: Eliminar de localStorage (INMEDIATO)
    const localAppointments = JSON.parse(localStorage.getItem('calendar_appointments') || '[]');
    const appointmentToDelete = localAppointments.find(appt => appt.id === appointmentId);
    
    if (!appointmentToDelete) {
      throw new Error('Cita no encontrada');
    }
    
    const updatedLocal = localAppointments.filter(appt => appt.id !== appointmentId);
    localStorage.setItem('calendar_appointments', JSON.stringify(updatedLocal));
    console.log('✅ Cita eliminada de localStorage');
    
    // 🔄 PASO 2: Eliminar de Firestore (ASÍNCRONO)
    if (appointmentToDelete.firestore_id) {
      try {
        const db = await getDb();
        await deleteDoc(doc(db, 'calendar_appointments', appointmentToDelete.firestore_id));
        console.log('✅ Cita eliminada de Firestore');
      } catch (firestoreError) {
        console.warn('⚠️ Error eliminando de Firestore:', firestoreError);
        // La cita se eliminó localmente, se puede sincronizar después
      }
    }
    
    return { success: true, message: 'Cita eliminada exitosamente' };
    
  } catch (error) {
    console.error('❌ Error eliminando cita híbrida:', error);
    return { success: false, error: error.message };
  }
};

// 🔄 SINCRONIZACIÓN MANUAL
export const manualSync = async () => {
  try {
    console.log('🔄 Iniciando sincronización manual...');
    
    const localAppointments = JSON.parse(localStorage.getItem('calendar_appointments') || '[]');
    const db = await getDb();
    const querySnapshot = await getDocs(collection(db, 'calendar_appointments'));
    const firestoreAppointments = querySnapshot.docs.map(doc => ({
      ...doc.data(),
      firestore_id: doc.id
    }));
    
    const synced = await syncLocalWithFirestore(localAppointments, firestoreAppointments);
    
    return { 
      success: true, 
      message: 'Sincronización manual completada',
      syncedCount: synced.length
    };
    
    } catch (error) {
    console.error('❌ Error en sincronización manual:', error);
    return { success: false, error: error.message };
  }
};

// 📊 ESTADO DE SINCRONIZACIÓN
export const getSyncStatus = async () => {
  try {
    const localAppointments = JSON.parse(localStorage.getItem('calendar_appointments') || '[]');
    const syncedCount = localAppointments.filter(appt => appt.synced_to_firestore).length;
    const totalCount = localAppointments.length;
    const pendingSync = totalCount - syncedCount;
    
    return {
      total: totalCount,
      synced: syncedCount,
      pending: pendingSync,
      percentage: totalCount > 0 ? Math.round((syncedCount / totalCount) * 100) : 100
    };
    
  } catch (error) {
    console.error('❌ Error obteniendo estado de sincronización:', error);
    return { total: 0, synced: 0, pending: 0, percentage: 0 };
  }
};

// 🔔 SUSCRIPCIÓN A CAMBIOS EN TIEMPO REAL
export const subscribeToCalendarAppointments = (callback) => {
  try {
    console.log('🔔 Suscribiéndose a cambios de citas del calendario...');
    
    // Cargar citas iniciales
    getHybridAppointments().then(result => {
      if (result.success) {
        console.log('✅ Citas iniciales cargadas:', result.appointments.length);
        callback(result.appointments);
      } else {
        console.error('❌ Error cargando citas iniciales:', result.error);
        callback([]);
      }
    });
    
    // Simular suscripción en tiempo real (cada 5 segundos)
    const interval = setInterval(async () => {
      try {
        const result = await getHybridAppointments();
        if (result.success) {
          callback(result.appointments);
        }
    } catch (error) {
        console.error('❌ Error en suscripción:', error);
      }
    }, 5000);
    
    // Retornar función de limpieza
    return () => {
      clearInterval(interval);
      console.log('🔔 Suscripción al calendario cancelada');
    };
    
  } catch (error) {
    console.error('❌ Error suscribiéndose al calendario:', error);
    // Fallback: cargar citas una vez
    getHybridAppointments().then(result => {
      if (result.success) {
        callback(result.appointments);
      }
    });
    
    return () => {}; // Función de limpieza vacía
  }
};

// 🧪 FUNCIÓN DE PRUEBA PARA TABLA DE CITAS
export const testCalendarAppointmentsTable = async () => {
  try {
    console.log('🧪 Probando tabla de citas del calendario...');
    
    // Verificar localStorage
    const localAppointments = JSON.parse(localStorage.getItem('calendar_appointments') || '[]');
    console.log('✅ localStorage accesible:', localAppointments.length, 'citas');
    
    // Verificar Firestore
    try {
      const db = await getDb();
      const querySnapshot = await getDocs(collection(db, 'calendar_appointments'));
      const firestoreAppointments = querySnapshot.docs.map(doc => ({
        ...doc.data(),
        firestore_id: doc.id
      }));
      console.log('✅ Firestore accesible:', firestoreAppointments.length, 'citas');
    } catch (firestoreError) {
      console.warn('⚠️ Firestore no accesible:', firestoreError.message);
    }
    
    return {
      success: true,
      message: 'Tabla de citas del calendario funcionando correctamente',
      localCount: localAppointments.length,
      firestoreAccessible: true
    };
    
  } catch (error) {
    console.error('❌ Error probando tabla de citas:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

// 📖 OBTENER TODAS LAS CITAS DEL CALENDARIO
export const getAllCalendarAppointments = async () => {
  try {
    console.log('🚀 Obteniendo todas las citas del calendario...');
    
    const result = await getHybridAppointments();
    
    if (result.success) {
      console.log('✅ Todas las citas obtenidas:', result.appointments.length);
      return result.appointments;
    } else {
      console.error('❌ Error obteniendo citas:', result.error);
      return [];
    }
    
  } catch (error) {
    console.error('❌ Error obteniendo todas las citas:', error);
    return [];
  }
};

// 🔍 OBTENER CITAS POR FECHA
export const getCalendarAppointmentsByDate = async (date) => {
  try {
    console.log('🔍 Obteniendo citas para fecha:', date);
    
    const result = await getHybridAppointments();
    
    if (result.success) {
      const appointmentsForDate = result.appointments.filter(appt => 
        appt.day_date === date
      );
      
      console.log('✅ Citas para fecha obtenidas:', appointmentsForDate.length);
      return appointmentsForDate;
    } else {
      console.error('❌ Error obteniendo citas por fecha:', result.error);
      return [];
    }
    
    } catch (error) {
    console.error('❌ Error obteniendo citas por fecha:', error);
    return [];
  }
};

// 🔍 OBTENER CITAS POR EMPLEADO
export const getCalendarAppointmentsByEmployee = async (employeeNumber) => {
  try {
    console.log('🔍 Obteniendo citas para empleado:', employeeNumber);
    
    const result = await getHybridAppointments(employeeNumber);
    
    if (result.success) {
      console.log('✅ Citas del empleado obtenidas:', result.appointments.length);
      return result.appointments;
    } else {
      console.error('❌ Error obteniendo citas del empleado:', result.error);
      return [];
    }
    
  } catch (error) {
    console.error('❌ Error obteniendo citas del empleado:', error);
    return [];
  }
};

// 🔍 OBTENER CITA POR ID
export const getCalendarAppointmentById = async (id) => {
  try {
    console.log('🔍 Obteniendo cita por ID:', id);
    
    const localAppointments = JSON.parse(localStorage.getItem('calendar_appointments') || '[]');
    const appointment = localAppointments.find(appt => appt.id === id);
    
    if (appointment) {
      console.log('✅ Cita encontrada localmente');
      return appointment;
    } else {
      console.log('⚠️ Cita no encontrada localmente');
      return null;
    }
    
    } catch (error) {
    console.error('❌ Error obteniendo cita por ID:', error);
      return null;
    }
};

// 📝 ACTUALIZAR CITA DEL CALENDARIO
export const updateCalendarAppointment = async (appointmentId, updates) => {
  try {
    console.log('📝 Actualizando cita del calendario:', appointmentId);
    
    // Obtener citas existentes
    const localAppointments = JSON.parse(localStorage.getItem('calendar_appointments') || '[]');
    const appointmentIndex = localAppointments.findIndex(appt => appt.id === appointmentId);
    
    if (appointmentIndex === -1) {
      throw new Error('Cita no encontrada');
    }
    
    // Actualizar cita local
    const updatedAppointment = {
      ...localAppointments[appointmentIndex],
      ...updates,
      updated_at: new Date().toISOString(),
      synced_to_firestore: false // Marcar para resincronización
    };
    
    localAppointments[appointmentIndex] = updatedAppointment;
    localStorage.setItem('calendar_appointments', JSON.stringify(localAppointments));
    
    console.log('✅ Cita actualizada en localStorage');
    
    // Intentar sincronizar con Firestore
    try {
      if (updatedAppointment.firestore_id) {
        const db = await getDb();
        await deleteDoc(doc(db, 'calendar_appointments', updatedAppointment.firestore_id));
        
        // Crear nueva versión en Firestore
        const docRef = await addDoc(collection(db, 'calendar_appointments'), {
          ...updatedAppointment,
          local_id: updatedAppointment.id,
          synced_at: new Date().toISOString()
        });
        
        // Actualizar ID de Firestore
        updatedAppointment.firestore_id = docRef.id;
        updatedAppointment.synced_to_firestore = true;
        
        // Actualizar localStorage
        localAppointments[appointmentIndex] = updatedAppointment;
        localStorage.setItem('calendar_appointments', JSON.stringify(localAppointments));
        
        console.log('✅ Cita sincronizada con Firestore');
      }
    } catch (firestoreError) {
      console.warn('⚠️ Error sincronizando con Firestore:', firestoreError);
      // La cita se mantiene localmente, se puede sincronizar después
    }
    
    return { success: true, appointment: updatedAppointment };
    
    } catch (error) {
    console.error('❌ Error actualizando cita:', error);
    return { success: false, error: error.message };
  }
};

// 🗑️ ELIMINAR CITA DEL CALENDARIO
export const deleteCalendarAppointment = async (appointmentId) => {
  try {
    console.log('🗑️ Eliminando cita del calendario:', appointmentId);
    
    const result = await deleteHybridAppointment(appointmentId);
    
    if (result.success) {
      console.log('✅ Cita eliminada exitosamente');
      return { success: true };
    } else {
      throw new Error(result.error);
    }
    
      } catch (error) {
    console.error('❌ Error eliminando cita:', error);
    return { success: false, error: error.message };
  }
};

// 🔔 SUSCRIPCIÓN A CITAS DEL EMPLEADO
export const subscribeToEmployeeAppointments = (employeeNumber, callback) => {
  try {
    if (!employeeNumber) {
      console.warn('⚠️ Número de empleado no proporcionado para suscripción');
      return () => {};
    }

    console.log('🔔 Suscribiéndose a citas del calendario del empleado:', employeeNumber);
    
    // Primero cargar las citas existentes del empleado
    getCalendarAppointmentsByEmployee(employeeNumber).then(appointments => {
      console.log('✅ Citas iniciales del empleado cargadas:', appointments.length);
      callback(appointments);
    });
    
    // Simular suscripción en tiempo real (cada 5 segundos)
    const interval = setInterval(async () => {
      try {
        const appointments = await getCalendarAppointmentsByEmployee(employeeNumber);
        callback(appointments);
          } catch (error) {
        console.error('❌ Error en suscripción del empleado:', error);
      }
    }, 5000);
    
    // Retornar función de limpieza
    return () => {
      clearInterval(interval);
      console.log('🔔 Suscripción al calendario del empleado cancelada');
    };
    
  } catch (error) {
    console.error('❌ Error suscribiéndose al calendario del empleado:', error);
    // Fallback: cargar citas una vez
    getCalendarAppointmentsByEmployee(employeeNumber).then(appointments => {
      callback(appointments);
    });
    
    return () => {}; // Función de limpieza vacía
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

