// 🚀 SERVICIO DE ESTADÍSTICAS HÍBRIDO - LOCALSTORAGE + FIRESTORE
// Combina almacenamiento local para rendimiento y sincronización en la nube para análisis global

import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  query, 
  where, 
  onSnapshot,
  serverTimestamp,
  arrayUnion
} from 'firebase/firestore';
import { getDb } from '../config/firebase';

// Función para obtener el domingo de la semana de una fecha
function getWeekStart(date = new Date()) {
  const d = new Date(date);
  const day = d.getDay();
  d.setHours(0,0,0,0);
  d.setDate(d.getDate() - day); // Domingo
  return d.toISOString().split('T')[0];
}

// 🚀 Función para incrementar estadísticas híbridas
export async function incrementHybridUsageStat(section, userId, userData = {}) {
  try {
    const now = new Date();
    const weekStart = getWeekStart(now);
    
    console.log('🚀 Actualizando estadísticas híbridas para sección:', section, 'usuario:', userId);
    
    // 💾 ACTUALIZACIÓN LOCAL (inmediata)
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
    
    // Guardar en localStorage
    existingStats[weekStart] = currentData;
    localStorage.setItem('globalStats', JSON.stringify(existingStats));
    
    // 🌐 SINCRONIZACIÓN CON FIRESTORE (asíncrona)
    try {
             await syncStatsToFirestore(weekStart, currentData, userId, userData, section);
      console.log('✅ Estadísticas sincronizadas con Firestore');
    } catch (firestoreError) {
      console.warn('⚠️ Error sincronizando con Firestore:', firestoreError);
      // Marcar para sincronización posterior
      localStorage.setItem('pendingFirestoreSync', JSON.stringify({
        weekStart,
        data: currentData,
        userId,
        timestamp: now.toISOString()
      }));
    }
    
    return { success: true, localData: currentData };
    
  } catch (error) {
    console.error('❌ Error actualizando estadísticas híbridas:', error);
    return { success: false, error: error.message };
  }
}

// 🌐 Sincronizar estadísticas con Firestore
async function syncStatsToFirestore(weekStart, statsData, userId, userData, section) {
  try {
    const db = await getDb();
    const statsRef = doc(db, 'global_usage_stats', weekStart);
    
    // Preparar datos para Firestore
    const firestoreData = {
      weekStart,
      lastUpdated: serverTimestamp(),
      totalSessions: statsData.sessions || 0,
      uniqueUsersCount: statsData.uniqueUsers?.length || 0,
      uniqueUsers: arrayUnion(userId),
      sections: {},
             userActivity: {
         [userId]: {
           lastSeen: serverTimestamp(),
           sections: arrayUnion(section),
           userData: {
             firstName: userData.firstName || 'Usuario',
             lastName: userData.lastName || '',
             goal: userData.goal || 'general_fitness',
             bodyType: userData.bodyType || 'no_specified'
           }
         }
       }
    };
    
    // Procesar estadísticas por sección
    Object.keys(statsData.stats).forEach(sectionKey => {
      const sectionData = statsData.stats[sectionKey];
      firestoreData.sections[sectionKey] = {
        totalCount: sectionData.count || 0,
        totalTimeMinutes: sectionData.timeMinutes || 0,
        lastAccess: sectionData.lastAccess,
        dailyUsage: sectionData.days || {},
        weeklyTrend: Object.values(sectionData.days || {}).reduce((sum, val) => sum + val, 0)
      };
    });
    
    // Usar setDoc con merge para no sobrescribir datos existentes
    await setDoc(statsRef, firestoreData, { merge: true });
    
    console.log('✅ Estadísticas sincronizadas con Firestore para semana:', weekStart);
    
  } catch (error) {
    console.error('❌ Error sincronizando con Firestore:', error);
    throw error;
  }
}

// 🌐 Obtener estadísticas globales desde Firestore
export async function getGlobalStatsFromFirestore(weekStart = null) {
  try {
    if (!weekStart) {
      weekStart = getWeekStart();
    }
    
    console.log('🌐 Obteniendo estadísticas globales desde Firestore para semana:', weekStart);
    
    const db = await getDb();
    const statsRef = doc(db, 'global_usage_stats', weekStart);
    const statsDoc = await getDoc(statsRef);
    
    if (statsDoc.exists()) {
      const data = statsDoc.data();
      console.log('✅ Estadísticas globales obtenidas de Firestore:', data);
      return {
        success: true,
        data: data,
        source: 'firestore'
      };
    } else {
      console.log('⚠️ No hay estadísticas en Firestore para la semana:', weekStart);
      return {
        success: false,
        data: null,
        source: 'firestore',
        message: 'No hay datos para esta semana'
      };
    }
    
  } catch (error) {
    console.error('❌ Error obteniendo estadísticas de Firestore:', error);
    return {
      success: false,
      data: null,
      source: 'firestore',
      error: error.message
    };
  }
}

// 🌐 Obtener estadísticas de múltiples semanas
export async function getMultiWeekStats(weeksCount = 4) {
  try {
    console.log('🌐 Obteniendo estadísticas de múltiples semanas:', weeksCount);
    
    const stats = [];
    const now = new Date();
    
    for (let i = 0; i < weeksCount; i++) {
      const weekDate = new Date(now);
      weekDate.setDate(now.getDate() - (i * 7));
      const weekStart = getWeekStart(weekDate);
      
      const weekStats = await getGlobalStatsFromFirestore(weekStart);
      if (weekStats.success) {
        stats.push({
          weekStart,
          ...weekStats.data
        });
      }
    }
    
    return {
      success: true,
      data: stats,
      source: 'firestore'
    };
    
  } catch (error) {
    console.error('❌ Error obteniendo estadísticas multi-semana:', error);
    return {
      success: false,
      data: [],
      source: 'firestore',
      error: error.message
    };
  }
}

// 🌐 Obtener estadísticas de usuarios específicos
export async function getUserSpecificStats(userId) {
  try {
    console.log('🌐 Obteniendo estadísticas del usuario:', userId);
    
    const db = await getDb();
    const statsRef = collection(db, 'global_usage_stats');
    const q = query(
      statsRef,
      where(`userActivity.${userId}.lastSeen`, '!=', null)
    );
    
    const querySnapshot = await getDocs(q);
    const userStats = [];
    
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      if (data.userActivity && data.userActivity[userId]) {
        userStats.push({
          weekStart: data.weekStart,
          userData: data.userActivity[userId],
          sections: data.sections
        });
      }
    });
    
    return {
      success: true,
      data: userStats,
      source: 'firestore'
    };
    
  } catch (error) {
    console.error('❌ Error obteniendo estadísticas del usuario:', error);
    return {
      success: false,
      data: [],
      source: 'firestore',
      error: error.message
    };
  }
}

// 🔄 Sincronización manual de datos pendientes
export async function syncPendingStats() {
  try {
    console.log('🔄 Sincronizando estadísticas pendientes...');
    
    const pendingSync = localStorage.getItem('pendingFirestoreSync');
    if (!pendingSync) {
      return { success: true, message: 'No hay datos pendientes de sincronización' };
    }
    
    const pendingData = JSON.parse(pendingSync);
           await syncStatsToFirestore(
         pendingData.weekStart,
         pendingData.data,
         pendingData.userId,
         {},
         'pending_sync'
       );
    
    // Limpiar datos pendientes
    localStorage.removeItem('pendingFirestoreSync');
    
    return { success: true, message: 'Sincronización completada' };
    
  } catch (error) {
    console.error('❌ Error en sincronización manual:', error);
    return { success: false, error: error.message };
  }
}

// 📊 Obtener estadísticas combinadas (local + Firestore)
export async function getHybridStats(weekStart = null) {
  try {
    if (!weekStart) {
      weekStart = getWeekStart();
    }
    
    // Obtener datos locales
    const localStats = JSON.parse(localStorage.getItem('globalStats')) || {};
    const localData = localStats[weekStart];
    
    // Obtener datos de Firestore
    const firestoreStats = await getGlobalStatsFromFirestore(weekStart);
    
    // Combinar datos
    let combinedData = localData || {};
    
    if (firestoreStats.success && firestoreStats.data) {
      // Fusionar datos de Firestore con datos locales
      combinedData = {
        ...combinedData,
        ...firestoreStats.data,
        // Mantener datos locales más recientes si existen
        stats: {
          ...firestoreStats.data.sections,
          ...combinedData.stats
        }
      };
    }
    
    return {
      success: true,
      data: combinedData,
      sources: {
        local: !!localData,
        firestore: firestoreStats.success
      }
    };
    
  } catch (error) {
    console.error('❌ Error obteniendo estadísticas híbridas:', error);
    return {
      success: false,
      data: null,
      error: error.message
    };
  }
}

// 🌐 Suscripción en tiempo real a estadísticas globales
export function subscribeToGlobalStats(weekStart, callback) {
  try {
    if (!weekStart) {
      weekStart = getWeekStart();
    }
    
    console.log('🌐 Suscribiendo a estadísticas globales en tiempo real:', weekStart);
    
    getDb().then(db => {
      const statsRef = doc(db, 'global_usage_stats', weekStart);
      
      return onSnapshot(statsRef, (doc) => {
        if (doc.exists()) {
          const data = doc.data();
          callback({
            success: true,
            data: data,
            source: 'firestore_realtime'
          });
        } else {
          callback({
            success: false,
            data: null,
            source: 'firestore_realtime',
            message: 'No hay datos para esta semana'
          });
        }
      }, (error) => {
        console.error('❌ Error en suscripción en tiempo real:', error);
        callback({
          success: false,
          data: null,
          source: 'firestore_realtime',
          error: error.message
        });
      });
    }).catch(error => {
      console.error('❌ Error obteniendo instancia de Firestore:', error);
      callback({
        success: false,
        data: null,
        source: 'firestore_realtime',
        error: error.message
      });
    });
    
    return null;
    
  } catch (error) {
    console.error('❌ Error configurando suscripción:', error);
    return null;
  }
}

// 📈 Obtener métricas de rendimiento del sistema
export async function getSystemPerformanceMetrics() {
  try {
    console.log('📈 Obteniendo métricas de rendimiento del sistema...');
    
    const multiWeekStats = await getMultiWeekStats(4);
    if (!multiWeekStats.success) {
      throw new Error('No se pudieron obtener estadísticas multi-semana');
    }
    
    const metrics = {
      totalWeeks: multiWeekStats.data.length,
      totalSessions: 0,
      totalUniqueUsers: new Set(),
      sectionUsage: {},
      weeklyTrends: [],
      userEngagement: {}
    };
    
    multiWeekStats.data.forEach(weekData => {
      // Contar sesiones totales
      metrics.totalSessions += weekData.totalSessions || 0;
      
      // Contar usuarios únicos
      if (weekData.uniqueUsers) {
        weekData.uniqueUsers.forEach(userId => metrics.totalUniqueUsers.add(userId));
      }
      
      // Análisis por sección
      if (weekData.sections) {
        Object.keys(weekData.sections).forEach(sectionKey => {
          if (!metrics.sectionUsage[sectionKey]) {
            metrics.sectionUsage[sectionKey] = {
              totalCount: 0,
              totalTime: 0,
              weeklyAverages: []
            };
          }
          
          const sectionData = weekData.sections[sectionKey];
          metrics.sectionUsage[sectionKey].totalCount += sectionData.totalCount || 0;
          metrics.sectionUsage[sectionKey].totalTime += sectionData.totalTimeMinutes || 0;
          metrics.sectionUsage[sectionKey].weeklyAverages.push(sectionData.totalCount || 0);
        });
      }
      
      // Tendencias semanales
      metrics.weeklyTrends.push({
        weekStart: weekData.weekStart,
        totalSessions: weekData.totalSessions || 0,
        uniqueUsers: weekData.uniqueUsers?.length || 0
      });
    });
    
    // Calcular promedios y tendencias
    Object.keys(metrics.sectionUsage).forEach(sectionKey => {
      const section = metrics.sectionUsage[sectionKey];
      if (section.weeklyAverages.length > 0) {
        section.averagePerWeek = section.weeklyAverages.reduce((sum, val) => sum + val, 0) / section.weeklyAverages.length;
        section.trend = section.weeklyAverages[section.weeklyAverages.length - 1] - section.weeklyAverages[0];
      }
    });
    
    metrics.totalUniqueUsers = Array.from(metrics.totalUniqueUsers);
    metrics.averageSessionsPerWeek = metrics.totalSessions / metrics.totalWeeks;
    
    return {
      success: true,
      data: metrics,
      source: 'firestore_aggregated'
    };
    
  } catch (error) {
    console.error('❌ Error obteniendo métricas de rendimiento:', error);
    return {
      success: false,
      data: null,
      error: error.message
    };
  }
}

// 🔍 Buscar patrones de uso específicos
export async function findUsagePatterns(pattern = 'all') {
  try {
    console.log('🔍 Buscando patrones de uso:', pattern);
    
    const multiWeekStats = await getMultiWeekStats(8); // Últimas 8 semanas
    if (!multiWeekStats.success) {
      throw new Error('No se pudieron obtener estadísticas para análisis de patrones');
    }
    
    const patterns = {
      peakUsageHours: {},
      weeklyCycles: {},
      userSegments: {},
      sectionCorrelations: {}
    };
    
    // Analizar patrones por hora del día
    multiWeekStats.data.forEach(weekData => {
      if (weekData.sections) {
        Object.keys(weekData.sections).forEach(sectionKey => {
          const sectionData = weekData.sections[sectionKey];
          if (sectionData.lastAccess) {
            const hour = new Date(sectionData.lastAccess).getHours();
            patterns.peakUsageHours[hour] = (patterns.peakUsageHours[hour] || 0) + 1;
          }
        });
      }
    });
    
    // Analizar ciclos semanales
    multiWeekStats.data.forEach(weekData => {
      if (weekData.sections) {
        Object.keys(weekData.sections).forEach(sectionKey => {
          const sectionData = weekData.sections[sectionKey];
          if (sectionData.dailyUsage) {
            Object.keys(sectionData.dailyUsage).forEach(day => {
              if (!patterns.weeklyCycles[day]) {
                patterns.weeklyCycles[day] = {};
              }
              if (!patterns.weeklyCycles[day][sectionKey]) {
                patterns.weeklyCycles[day][sectionKey] = 0;
              }
              patterns.weeklyCycles[day][sectionKey] += sectionData.dailyUsage[day];
            });
          }
        });
      }
    });
    
    return {
      success: true,
      data: patterns,
      source: 'firestore_pattern_analysis'
    };
    
  } catch (error) {
    console.error('❌ Error analizando patrones de uso:', error);
    return {
      success: false,
      data: null,
      error: error.message
    };
  }
}
