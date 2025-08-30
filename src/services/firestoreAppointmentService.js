import { 
  collection, 
  doc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  getDocs, 
  getDoc, 
  query, 
  where, 
  orderBy, 
  onSnapshot,
  serverTimestamp
} from 'firebase/firestore';
import { getDb } from '../config/firebase';

// Colección de citas globales en Firestore
const COLLECTION_NAME = 'global_appointments';

/**
 * Servicio para manejar citas globales en Firestore
 */
class FirestoreAppointmentService {
  
  /**
   * Crear una nueva cita global
   * @param {Object} appointmentData - Datos de la cita
   * @returns {Promise<string>} ID de la cita creada
   */
  async createGlobalAppointment(appointmentData) {
    try {
      const db = await getDb();
      
      const appointmentWithTimestamp = {
        ...appointmentData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        status: appointmentData.status || 'active',
        isGlobal: true
      };

      const docRef = await addDoc(collection(db, COLLECTION_NAME), appointmentWithTimestamp);
      console.log('✅ Cita global creada en Firestore:', docRef.id);
      return docRef.id;
    } catch (error) {
      console.error('❌ Error al crear cita global en Firestore:', error);
      throw error;
    }
  }

  /**
   * Obtener todas las citas globales
   * @returns {Promise<Array>} Array de citas globales
   */
  async getAllGlobalAppointments() {
    try {
      const db = await getDb();
      const querySnapshot = await getDocs(collection(db, COLLECTION_NAME));
      const appointments = [];
      
      querySnapshot.forEach((doc) => {
        appointments.push({
          id: doc.id,
          ...doc.data()
        });
      });

      console.log('✅ Citas globales obtenidas de Firestore:', appointments.length);
      return appointments;
    } catch (error) {
      console.error('❌ Error al obtener citas globales de Firestore:', error);
      throw error;
    }
  }

  /**
   * Obtener citas globales por fecha
   * @param {string} date - Fecha en formato YYYY-MM-DD
   * @returns {Promise<Array>} Array de citas para esa fecha
   */
  async getGlobalAppointmentsByDate(date) {
    try {
      const db = await getDb();
      const q = query(
        collection(db, COLLECTION_NAME),
        where('date', '==', date),
        orderBy('time', 'asc')
      );
      
      const querySnapshot = await getDocs(q);
      const appointments = [];
      
      querySnapshot.forEach((doc) => {
        appointments.push({
          id: doc.id,
          ...doc.data()
        });
      });

      console.log(`✅ Citas globales obtenidas para ${date}:`, appointments.length);
      return appointments;
    } catch (error) {
      console.error('❌ Error al obtener citas por fecha de Firestore:', error);
      throw error;
    }
  }

  /**
   * Obtener citas globales por empleado
   * @param {string} employeeNumber - Número de empleado
   * @returns {Promise<Array>} Array de citas del empleado
   */
  async getGlobalAppointmentsByEmployee(employeeNumber) {
    try {
      const db = await getDb();
      const q = query(
        collection(db, COLLECTION_NAME),
        where('employeeNumber', '==', employeeNumber),
        orderBy('date', 'desc')
      );
      
      const querySnapshot = await getDocs(q);
      const appointments = [];
      
      querySnapshot.forEach((doc) => {
        appointments.push({
          id: doc.id,
          ...doc.data()
        });
      });

      console.log(`✅ Citas globales obtenidas para empleado ${employeeNumber}:`, appointments.length);
      return appointments;
    } catch (error) {
      console.error('❌ Error al obtener citas por empleado de Firestore:', error);
      throw error;
    }
  }

  /**
   * Obtener una cita global específica
   * @param {string} appointmentId - ID de la cita
   * @returns {Promise<Object|null>} Datos de la cita o null si no existe
   */
  async getGlobalAppointmentById(appointmentId) {
    try {
      const db = await getDb();
      const docRef = doc(db, COLLECTION_NAME, appointmentId);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        const appointment = {
          id: docSnap.id,
          ...docSnap.data()
        };
        console.log('✅ Cita global obtenida de Firestore:', appointment.id);
        return appointment;
      } else {
        console.log('⚠️ Cita global no encontrada en Firestore:', appointmentId);
        return null;
      }
    } catch (error) {
      console.error('❌ Error al obtener cita global de Firestore:', error);
      throw error;
    }
  }

  /**
   * Actualizar una cita global
   * @param {string} appointmentId - ID de la cita
   * @param {Object} updates - Datos a actualizar
   * @returns {Promise<void>}
   */
  async updateGlobalAppointment(appointmentId, updates) {
    try {
      const db = await getDb();
      const docRef = doc(db, COLLECTION_NAME, appointmentId);
      const updateData = {
        ...updates,
        updatedAt: serverTimestamp()
      };

      await updateDoc(docRef, updateData);
      console.log('✅ Cita global actualizada en Firestore:', appointmentId);
    } catch (error) {
      console.error('❌ Error al actualizar cita global en Firestore:', error);
      throw error;
    }
  }

  /**
   * Eliminar una cita global
   * @param {string} appointmentId - ID de la cita
   * @returns {Promise<void>}
   */
  async deleteGlobalAppointment(appointmentId) {
    try {
      const db = await getDb();
      const docRef = doc(db, COLLECTION_NAME, appointmentId);
      await deleteDoc(docRef);
      console.log('✅ Cita global eliminada de Firestore:', appointmentId);
    } catch (error) {
      console.error('❌ Error al eliminar cita global de Firestore:', error);
      throw error;
    }
  }

  /**
   * Suscribirse a cambios en tiempo real de citas globales
   * @param {Function} callback - Función a ejecutar cuando hay cambios
   * @returns {Function} Función para cancelar la suscripción
   */
  async subscribeToGlobalAppointments(callback) {
    try {
      const db = await getDb();
      const q = query(
        collection(db, COLLECTION_NAME),
        orderBy('date', 'desc'),
        orderBy('time', 'asc')
      );

      const unsubscribe = onSnapshot(q, (querySnapshot) => {
        const appointments = [];
        querySnapshot.forEach((doc) => {
          appointments.push({
            id: doc.id,
            ...doc.data()
          });
        });

        console.log('🔄 Actualización en tiempo real de citas globales:', appointments.length);
        callback(appointments);
      }, (error) => {
        console.error('❌ Error en suscripción de citas globales:', error);
      });

      return unsubscribe;
    } catch (error) {
      console.error('❌ Error al suscribirse a citas globales:', error);
      throw error;
    }
  }

  /**
   * Sincronizar citas locales con Firestore
   * @param {Array} localAppointments - Citas locales a sincronizar
   * @returns {Promise<Object>} Resultado de la sincronización
   */
  async syncLocalAppointmentsWithFirestore(localAppointments) {
    try {
      console.log('🔄 Iniciando sincronización de citas locales con Firestore...');
      
      const results = {
        created: 0,
        updated: 0,
        errors: 0,
        details: []
      };

      for (const appointment of localAppointments) {
        try {
          if (appointment.firestoreId) {
            // Actualizar cita existente
            await this.updateGlobalAppointment(appointment.firestoreId, appointment);
            results.updated++;
            results.details.push(`✅ Actualizada: ${appointment.id}`);
          } else {
            // Crear nueva cita
            const firestoreId = await this.createGlobalAppointment(appointment);
            results.created++;
            results.details.push(`✅ Creada: ${appointment.id} -> ${firestoreId}`);
          }
        } catch (error) {
          results.errors++;
          results.details.push(`❌ Error: ${appointment.id} - ${error.message}`);
        }
      }

      console.log('✅ Sincronización completada:', results);
      return results;
    } catch (error) {
      console.error('❌ Error en sincronización con Firestore:', error);
      throw error;
    }
  }

  /**
   * Obtener estadísticas de citas globales
   * @returns {Promise<Object>} Estadísticas de las citas
   */
  async getGlobalAppointmentsStats() {
    try {
      const appointments = await this.getAllGlobalAppointments();
      
      const stats = {
        total: appointments.length,
        byStatus: {},
        byEmployee: {},
        byDate: {},
        recent: appointments
          .filter(apt => apt.createdAt)
          .sort((a, b) => b.createdAt.toDate() - a.createdAt.toDate())
          .slice(0, 10)
      };

      // Agrupar por estado
      appointments.forEach(apt => {
        const status = apt.status || 'unknown';
        stats.byStatus[status] = (stats.byStatus[status] || 0) + 1;
      });

      // Agrupar por empleado
      appointments.forEach(apt => {
        const employee = apt.employeeNumber || 'unknown';
        stats.byEmployee[employee] = (stats.byEmployee[employee] || 0) + 1;
      });

      // Agrupar por fecha
      appointments.forEach(apt => {
        const date = apt.date || 'unknown';
        stats.byDate[date] = (stats.byDate[date] || 0) + 1;
      });

      console.log('✅ Estadísticas de citas globales obtenidas:', stats);
      return stats;
    } catch (error) {
      console.error('❌ Error al obtener estadísticas de citas globales:', error);
      throw error;
    }
  }
}

// Exportar instancia única del servicio
export const firestoreAppointmentService = new FirestoreAppointmentService();
export default firestoreAppointmentService;
