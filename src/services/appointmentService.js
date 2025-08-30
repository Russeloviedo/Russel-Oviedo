// 🚀 SERVICIO DE CITAS - SOLO LOCALSTORAGE
// Servicio simplificado que funciona únicamente con localStorage

const APPOINTMENTS_COLLECTION = 'appointments';

// 🚀 Crear cita en localStorage
export const createAppointment = async (appointment) => {
  try {
    console.log('🚀 Creando cita en localStorage:', appointment);
    
    // 💾 GUARDAR EN LOCALSTORAGE
    const appointmentId = Date.now().toString();
    const newAppointment = { 
      ...appointment, 
      id: appointmentId,
      createdAt: new Date().toISOString()
    };
    
    const existingAppointments = JSON.parse(localStorage.getItem('appointments')) || [];
    const updatedAppointments = [...existingAppointments, newAppointment];
    localStorage.setItem('appointments', JSON.stringify(updatedAppointments));
    
    console.log('✅ Cita creada exitosamente en localStorage con ID:', appointmentId);
    return appointmentId;
    
  } catch (error) {
    console.error('❌ Error al crear cita:', error);
    throw error;
  }
};

// 🚀 Verificar disponibilidad de slot - localStorage
export const isSlotAvailable = async (fullDate, time) => {
  try {
    console.log('🚀 Verificando disponibilidad en localStorage para:', fullDate, time);
    
    // 💾 VERIFICAR EN LOCALSTORAGE
    const existingAppointments = JSON.parse(localStorage.getItem('appointments')) || [];
    const localCount = existingAppointments.filter(
      appt => appt.fullDate === fullDate && appt.time === time
    ).length;
    
    const isAvailable = localCount < 35;
    console.log(`💾 Slot ${fullDate} ${time}: ${localCount}/35 ocupados, disponible: ${isAvailable}`);
    return isAvailable;
    
  } catch (error) {
    console.error('❌ Error al verificar disponibilidad:', error);
    return true; // Por defecto permitir si hay error
  }
};

// 🚀 Obtener citas por empleado - localStorage
export const getAppointmentsByEmployee = async (employeeNumber) => {
  try {
    console.log('🚀 Obteniendo citas del empleado', employeeNumber, 'desde localStorage');
    
    // 💾 OBTENER DESDE LOCALSTORAGE
    const existingAppointments = JSON.parse(localStorage.getItem('appointments')) || [];
    const employeeAppointments = existingAppointments.filter(
      appt => appt.employeeNumber === employeeNumber
    );
    
    console.log('💾 Citas encontradas en localStorage:', employeeAppointments.length);
    return employeeAppointments;
    
  } catch (error) {
    console.error('❌ Error al obtener citas:', error);
    return [];
  }
};

// 🚀 Suscripción a todas las citas - localStorage
export const subscribeToAllAppointments = (callback) => {
  try {
    console.log('🚀 Iniciando suscripción a citas en localStorage...');
    
    // 💾 SUSCRIPCIÓN A LOCALSTORAGE
    const localAppointments = JSON.parse(localStorage.getItem('appointments')) || [];
    console.log('💾 Cargando citas desde localStorage:', localAppointments.length);
    callback(localAppointments);
    
    // Simular suscripción con polling cada 5 segundos
    const interval = setInterval(() => {
      try {
        const updatedAppointments = JSON.parse(localStorage.getItem('appointments')) || [];
        callback(updatedAppointments);
      } catch (error) {
        console.error('❌ Error en polling de localStorage:', error);
      }
    }, 5000);
    
    return () => {
      clearInterval(interval);
      console.log('💾 Suscripción local terminada');
    };
    
  } catch (error) {
    console.error('❌ Error al iniciar suscripción:', error);
    callback([]);
    return () => {};
  }
};

// 🚀 Suscripción a citas de empleado - localStorage
export const subscribeToEmployeeAppointments = (employeeNumber, callback) => {
  try {
    console.log('🚀 Suscribiéndose a citas del empleado', employeeNumber, 'en localStorage');
    
    // 💾 SUSCRIPCIÓN A LOCALSTORAGE
    const existingAppointments = JSON.parse(localStorage.getItem('appointments')) || [];
    const employeeAppointments = existingAppointments.filter(
      appt => appt.employeeNumber === employeeNumber
    );
    
    console.log('💾 Citas del empleado cargadas desde localStorage:', employeeAppointments.length);
    callback(employeeAppointments);
    
    // Simular suscripción con polling cada 5 segundos
    const interval = setInterval(() => {
      try {
        const updatedAppointments = JSON.parse(localStorage.getItem('appointments')) || [];
        const updatedEmployeeAppointments = updatedAppointments.filter(
          appt => appt.employeeNumber === employeeNumber
        );
        callback(updatedEmployeeAppointments);
      } catch (error) {
        console.error('❌ Error en polling de localStorage:', error);
      }
    }, 5000);
    
    return () => {
      clearInterval(interval);
      console.log('💾 Suscripción local terminada');
    };
    
  } catch (error) {
    console.error('❌ Error al iniciar suscripción:', error);
    callback([]);
    return () => {};
  }
};

// 🚀 Eliminar cita - localStorage
export const deleteAppointment = async (appointmentId) => {
  try {
    console.log('🚀 Eliminando cita con ID:', appointmentId, 'desde localStorage');
    
    // 💾 ELIMINAR DESDE LOCALSTORAGE
    const existingAppointments = JSON.parse(localStorage.getItem('appointments')) || [];
    const updatedAppointments = existingAppointments.filter(
      appt => appt.id !== appointmentId
    );
    localStorage.setItem('appointments', JSON.stringify(updatedAppointments));
    
    console.log('✅ Cita eliminada exitosamente de localStorage');
    
  } catch (error) {
    console.error('❌ Error al eliminar cita:', error);
    throw error;
  }
}; 