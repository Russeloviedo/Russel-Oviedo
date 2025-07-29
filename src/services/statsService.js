import { db } from '../firebase';
import { doc, getDoc, setDoc, updateDoc, collection, query, orderBy, limit, getDocs } from 'firebase/firestore';

// Función para obtener el domingo de la semana de una fecha
function getWeekStart(date = new Date()) {
  const d = new Date(date);
  const day = d.getDay();
  d.setHours(0,0,0,0);
  d.setDate(d.getDate() - day); // Domingo
  return d.toISOString().split('T')[0];
}

// Función para incrementar estadísticas globales en Firebase
export async function incrementGlobalUsageStat(section, userId) {
  try {
    const now = new Date();
    const weekStart = getWeekStart(now);
    
    // Referencia al documento de estadísticas de la semana actual
    const statsRef = doc(db, 'globalStats', weekStart);
    
    // Obtener datos actuales
    const statsDoc = await getDoc(statsRef);
    let currentData = {
      weekStart,
      stats: {},
      sessions: 0,
      uniqueUsers: [],
      lastUpdated: now.toISOString()
    };
    
    if (statsDoc.exists()) {
      currentData = { ...currentData, ...statsDoc.data() };
    }
    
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
    
    // Guardar en Firebase
    await setDoc(statsRef, currentData, { merge: true });
    
    console.log('Estadísticas globales actualizadas en Firebase:', section);
    
  } catch (error) {
    console.error('Error al actualizar estadísticas globales:', error);
  }
}

// Función para obtener estadísticas de la semana actual
export async function getCurrentWeekStats() {
  try {
    const weekStart = getWeekStart();
    const statsRef = doc(db, 'globalStats', weekStart);
    const statsDoc = await getDoc(statsRef);
    
    if (statsDoc.exists()) {
      return statsDoc.data();
    }
    
    return {
      weekStart,
      stats: {},
      sessions: 0,
      uniqueUsers: [],
      lastUpdated: new Date().toISOString()
    };
  } catch (error) {
    console.error('Error al obtener estadísticas de la semana actual:', error);
    return {
      weekStart: getWeekStart(),
      stats: {},
      sessions: 0,
      uniqueUsers: [],
      lastUpdated: new Date().toISOString()
    };
  }
}

// Función para obtener historial de estadísticas
export async function getStatsHistory() {
  try {
    const statsRef = collection(db, 'globalStats');
    const q = query(statsRef, orderBy('weekStart', 'desc'), limit(10));
    const querySnapshot = await getDocs(q);
    
    const history = [];
    querySnapshot.forEach((doc) => {
      history.push(doc.data());
    });
    
    return history;
  } catch (error) {
    console.error('Error al obtener historial de estadísticas:', error);
    return [];
  }
}

// Función para limpiar estadísticas antiguas (mantener solo las últimas 8 semanas)
export async function cleanupOldStats() {
  try {
    const statsRef = collection(db, 'globalStats');
    const q = query(statsRef, orderBy('weekStart', 'desc'));
    const querySnapshot = await getDocs(q);
    
    const allStats = [];
    querySnapshot.forEach((doc) => {
      allStats.push({ id: doc.id, ...doc.data() });
    });
    
    // Mantener solo las últimas 8 semanas
    if (allStats.length > 8) {
      const statsToDelete = allStats.slice(8);
      
      for (const stat of statsToDelete) {
        const docRef = doc(db, 'globalStats', stat.id);
        await setDoc(docRef, { deleted: true }, { merge: true });
      }
    }
  } catch (error) {
    console.error('Error al limpiar estadísticas antiguas:', error);
  }
} 