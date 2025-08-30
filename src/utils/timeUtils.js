// 🕐 UTILIDADES PARA MANEJO DE TIEMPO

/**
 * Convierte formato de tiempo de 12 horas a 24 horas
 * @param {string} time12h - Tiempo en formato 12 horas (ej: "1:30 PM")
 * @returns {string} - Tiempo en formato 24 horas (ej: "13:30")
 */
export const convertTimeTo24Hour = (time12h) => {
  if (!time12h || typeof time12h !== 'string') {
    throw new Error('Tiempo inválido proporcionado');
  }
  
  const [timeStr, period] = time12h.split(' ');
  if (!period || !['AM', 'PM'].includes(period)) {
    throw new Error('Formato de tiempo inválido. Debe incluir AM o PM');
  }
  
  let [hours, minutes] = timeStr.split(':');
  hours = parseInt(hours);
  minutes = minutes || '00';
  
  if (isNaN(hours) || isNaN(minutes)) {
    throw new Error('Horas o minutos inválidos');
  }
  
  if (period === 'PM' && hours !== 12) {
    hours += 12;
  } else if (period === 'AM' && hours === 12) {
    hours = 0;
  }
  
  return `${hours.toString().padStart(2, '0')}:${minutes}`;
};

/**
 * Convierte formato de tiempo de 24 horas a 12 horas
 * @param {string} time24h - Tiempo en formato 24 horas (ej: "13:30")
 * @returns {string} - Tiempo en formato 12 horas (ej: "1:30 PM")
 */
export const convertTimeTo12Hour = (time24h) => {
  if (!time24h || typeof time24h !== 'string') {
    throw new Error('Tiempo inválido proporcionado');
  }
  
  let [hours, minutes] = time24h.split(':');
  hours = parseInt(hours);
  minutes = minutes || '00';
  
  if (isNaN(hours) || isNaN(minutes)) {
    throw new Error('Horas o minutos inválidos');
  }
  
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours === 0 ? 12 : hours > 12 ? hours - 12 : hours;
  
  return `${displayHours}:${minutes} ${period}`;
};

/**
 * Crea un objeto Date válido a partir de fecha y tiempo
 * @param {string} date - Fecha en formato YYYY-MM-DD
 * @param {string} time - Tiempo en formato 12 horas (ej: "1:30 PM")
 * @returns {Date} - Objeto Date válido
 */
export const createDateTimeFromDateAndTime = (date, time) => {
  try {
    const time24h = convertTimeTo24Hour(time);
    const dateTime = new Date(`${date}T${time24h}`);
    
    if (isNaN(dateTime.getTime())) {
      throw new Error(`Fecha inválida creada: ${date}T${time24h}`);
    }
    
    return dateTime;
  } catch (error) {
    throw new Error(`Error creando fecha: ${error.message}`);
  }
};

/**
 * Verifica si un tiempo está en formato 12 horas
 * @param {string} time - Tiempo a verificar
 * @returns {boolean} - true si está en formato 12 horas
 */
export const is12HourFormat = (time) => {
  return time && typeof time === 'string' && (time.includes('AM') || time.includes('PM'));
};
