// 🚀 SERVICIO DE ESTADÍSTICAS - SOLO LOCALSTORAGE
// Servicio simplificado que funciona únicamente con localStorage

// Función para obtener el domingo de la semana de una fecha
function getWeekStart(date = new Date()) {
  const d = new Date(date);
  const day = d.getDay();
  d.setHours(0,0,0,0);
  d.setDate(d.getDate() - day); // Domingo
  return d.toISOString().split('T')[0];
}

// 🚀 Función para incrementar estadísticas globales en localStorage
export async function incrementGlobalUsageStat(section, userId) {
  try {
    const now = new Date();
    const weekStart = getWeekStart(now);
    
    console.log('🚀 Actualizando estadísticas en localStorage para sección:', section);
    
    // 💾 REFERENCIA AL DOCUMENTO EN LOCALSTORAGE
    const existingStats = JSON.parse(localStorage.getItem('globalStats')) || {};
    let currentData = existingStats[weekStart] || {
      weekStart,
      stats: {},
      sessions: 0,
      uniqueUsers: [],
      lastUpdated: now.toISOString()
    };
    
    // --- Tracking de usuarios únicos ---
    if (userId && !currentData.uniqueUsers.includes(userId)) {
      currentData.uniqueUsers.push(userId);
    }
    
    // --- Tracking de tiempo y sesiones ---
    const lastSection = localStorage.getItem('lastSection');
    const lastEnterTime = parseInt(localStorage.getItem('lastEnterTime'), 10);
    const nowTime = Date.now();
    
    // Si hay sección anterior, suma el tiempo
    if (lastSection && lastEnterTime && lastSection !== section) {
      if (!currentData.stats[lastSection]) {
        currentData.stats[lastSection] = { 
          count: 0, 
          timeMinutes: 0, 
          days: {}, 
          lastAccess: null 
        };
      }
      const minutes = Math.max(0, Math.round((nowTime - lastEnterTime) / 60000));
      currentData.stats[lastSection].timeMinutes = (currentData.stats[lastSection].timeMinutes || 0) + minutes;
    }
    
    // Actualiza el contador de la sección actual
    if (!currentData.stats[section]) {
      currentData.stats[section] = { 
        count: 0, 
        timeMinutes: 0, 
        days: {}, 
        lastAccess: null 
      };
    }
    currentData.stats[section].count = (currentData.stats[section].count || 0) + 1;
    
    // Día de la semana
    const day = now.getDay();
    currentData.stats[section].days[day] = (currentData.stats[section].days[day] || 0) + 1;
    
    // Último acceso
    currentData.stats[section].lastAccess = now.toISOString();
    
    // --- Tracking de sesiones ---
    const lastSession = parseInt(localStorage.getItem('lastSession'), 10);
    if (!lastSession || (nowTime - lastSession) > 30*60000) {
      currentData.sessions = (currentData.sessions || 0) + 1;
      localStorage.setItem('lastSession', nowTime.toString());
    }
    
    // Guarda el momento y sección actual en localStorage para tracking local
    localStorage.setItem('lastEnterTime', nowTime.toString());
    localStorage.setItem('lastSection', section);
    
    // --- Tracking de actividad semanal completa ---
    if (section === 'semana_completa') {
      // Guardar información de actividad de toda la semana
      if (!currentData.stats['actividad_semanal']) {
        currentData.stats['actividad_semanal'] = {
          count: 0,
          timeMinutes: 0,
          days: {},
          lastAccess: null,
          weeklyActivity: {}
        };
      }
      
      // Incrementar contador de actividad semanal
      currentData.stats['actividad_semanal'].count = (currentData.stats['actividad_semanal'].count || 0) + 1;
      currentData.stats['actividad_semanal'].lastAccess = now.toISOString();
      
      // Registrar actividad por día de la semana
      const dayName = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'][day];
      if (!currentData.stats['actividad_semanal'].weeklyActivity[dayName]) {
        currentData.stats['actividad_semanal'].weeklyActivity[dayName] = 0;
      }
      currentData.stats['actividad_semanal'].weeklyActivity[dayName]++;
    }
    
    // 💾 GUARDAR EN LOCALSTORAGE
    existingStats[weekStart] = currentData;
    localStorage.setItem('globalStats', JSON.stringify(existingStats));
    
    console.log('✅ Estadísticas globales actualizadas en localStorage:', section);
    
  } catch (error) {
    console.error('❌ Error al actualizar estadísticas:', error);
  }
}

// 🚀 Función para obtener estadísticas de la semana actual - localStorage
export async function getCurrentWeekStats() {
  try {
    const weekStart = getWeekStart();
    console.log('🚀 Obteniendo estadísticas de la semana actual desde localStorage');
    
    // 💾 OBTENER DESDE LOCALSTORAGE
    const existingStats = JSON.parse(localStorage.getItem('globalStats')) || {};
    const currentData = existingStats[weekStart];
    
    if (currentData) {
      console.log('✅ Estadísticas obtenidas de localStorage');
      return currentData;
    }
    
    console.log('⚠️ No hay estadísticas en localStorage para esta semana');
    return {
      weekStart,
      stats: {},
      sessions: 0,
      uniqueUsers: [],
      lastUpdated: new Date().toISOString()
    };
    
  } catch (error) {
    console.error('❌ Error al obtener estadísticas:', error);
    return {
      weekStart: getWeekStart(),
      stats: {},
      sessions: 0,
      uniqueUsers: [],
      lastUpdated: new Date().toISOString()
    };
  }
}

// 🚀 Función para obtener historial de estadísticas - localStorage
export async function getStatsHistory() {
  try {
    console.log('🚀 Obteniendo historial de estadísticas desde localStorage');
    
    // 💾 OBTENER DESDE LOCALSTORAGE
    const existingStats = JSON.parse(localStorage.getItem('globalStats')) || {};
    const history = Object.values(existingStats);
    
    // Ordenar por fecha descendente
    history.sort((a, b) => new Date(b.weekStart) - new Date(a.weekStart));
    
    // Limitar a las últimas 10 semanas
    const limitedHistory = history.slice(0, 10);
    console.log('✅ Historial obtenido de localStorage:', limitedHistory.length, 'semanas');
    return limitedHistory;
    
  } catch (error) {
    console.error('❌ Error al obtener historial:', error);
    return [];
  }
}

// 🚀 Función para limpiar estadísticas antiguas - localStorage
export async function cleanupOldStats() {
  try {
    console.log('🚀 Limpiando estadísticas antiguas en localStorage');
    
    // 💾 LIMPIAR EN LOCALSTORAGE
    const existingStats = JSON.parse(localStorage.getItem('globalStats')) || {};
    const history = Object.entries(existingStats);
    
    // Ordenar por fecha descendente
    history.sort(([,a], [,b]) => new Date(b.weekStart) - new Date(a.weekStart));
    
    // Mantener solo las últimas 8 semanas
    if (history.length > 8) {
      const statsToKeep = history.slice(0, 8);
      const cleanedStats = Object.fromEntries(statsToKeep);
      localStorage.setItem('globalStats', JSON.stringify(cleanedStats));
      
      console.log('✅ Estadísticas antiguas limpiadas del localStorage');
    }
    
  } catch (error) {
    console.error('❌ Error al limpiar estadísticas:', error);
  }
} 