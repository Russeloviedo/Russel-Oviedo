import { calendarAppointmentService } from './calendarAppointmentService';
import { firestoreAppointmentService } from './firestoreAppointmentService';

/**
 * Servicio híbrido que integra Supabase (local) y Firestore (global)
 * para manejar citas de manera sincronizada
 */
class HybridAppointmentService {
  
  constructor() {
    this.isFirestoreEnabled = true; // Flag para habilitar/deshabilitar Firestore
    this.syncInProgress = false;
  }

  /**
   * Habilitar/deshabilitar sincronización con Firestore
   * @param {boolean} enabled - Estado de habilitación
   */
  setFirestoreEnabled(enabled) {
    this.isFirestoreEnabled = enabled;
    console.log(`🔄 Firestore ${enabled ? 'habilitado' : 'deshabilitado'} para sincronización`);
  }

  /**
   * Crear cita en ambos sistemas (local y global)
   * @param {Object} appointmentData - Datos de la cita
   * @returns {Promise<Object>} Resultado de la creación
   */
  async createAppointment(appointmentData) {
    try {
      console.log('🔄 Creando cita en sistema híbrido...');
      
      const results = {
        local: null,
        global: null,
        success: false,
        errors: []
      };

      // 1. Crear en Supabase (local)
      try {
        results.local = await calendarAppointmentService.createCalendarAppointment(appointmentData);
        console.log('✅ Cita creada en Supabase (local)');
      } catch (error) {
        console.error('❌ Error al crear cita en Supabase:', error);
        results.errors.push(`Supabase: ${error.message}`);
      }

      // 2. Crear en Firestore (global) si está habilitado
      if (this.isFirestoreEnabled) {
        try {
          const firestoreId = await firestoreAppointmentService.createGlobalAppointment(appointmentData);
          results.global = firestoreId;
          console.log('✅ Cita creada en Firestore (global)');
          
          // 3. Actualizar la cita local con el ID de Firestore
          if (results.local && results.local.id) {
            try {
              await calendarAppointmentService.updateCalendarAppointment(
                results.local.id, 
                { firestoreId: firestoreId }
              );
              console.log('✅ Cita local actualizada con ID de Firestore');
            } catch (updateError) {
              console.warn('⚠️ No se pudo actualizar cita local con ID de Firestore:', updateError);
            }
          }
        } catch (error) {
          console.error('❌ Error al crear cita en Firestore:', error);
          results.errors.push(`Firestore: ${error.message}`);
        }
      }

      results.success = results.local !== null || results.global !== null;
      
      if (results.success) {
        console.log('✅ Cita creada exitosamente en sistema híbrido');
      } else {
        console.error('❌ Fallo al crear cita en ambos sistemas');
      }

      return results;
    } catch (error) {
      console.error('❌ Error general en creación híbrida:', error);
      throw error;
    }
  }

  /**
   * Obtener citas combinando datos locales y globales
   * @param {Object} filters - Filtros para las citas
   * @returns {Promise<Array>} Array de citas combinadas
   */
  async getAppointments(filters = {}) {
    try {
      console.log('🔄 Obteniendo citas del sistema híbrido...');
      
      const [localAppointments, globalAppointments] = await Promise.all([
        calendarAppointmentService.getAllCalendarAppointments(),
        this.isFirestoreEnabled ? firestoreAppointmentService.getAllGlobalAppointments() : []
      ]);

      // Combinar y deduplicar citas
      const combinedAppointments = this.mergeAppointments(localAppointments, globalAppointments);
      
      console.log(`✅ Citas obtenidas: ${combinedAppointments.length} totales`);
      return combinedAppointments;
    } catch (error) {
      console.error('❌ Error al obtener citas híbridas:', error);
      throw error;
    }
  }

  /**
   * Obtener citas por fecha
   * @param {string} date - Fecha en formato YYYY-MM-DD
   * @returns {Promise<Array>} Array de citas para esa fecha
   */
  async getAppointmentsByDate(date) {
    try {
      console.log(`🔄 Obteniendo citas para ${date} del sistema híbrido...`);
      
      const [localAppointments, globalAppointments] = await Promise.all([
        calendarAppointmentService.getCalendarAppointmentsByDate(date),
        this.isFirestoreEnabled ? firestoreAppointmentService.getGlobalAppointmentsByDate(date) : []
      ]);

      // Combinar y deduplicar citas
      const combinedAppointments = this.mergeAppointments(localAppointments, globalAppointments);
      
      console.log(`✅ Citas para ${date}: ${combinedAppointments.length} totales`);
      return combinedAppointments;
    } catch (error) {
      console.error('❌ Error al obtener citas por fecha:', error);
      throw error;
    }
  }

  /**
   * Actualizar cita en ambos sistemas
   * @param {string} appointmentId - ID de la cita
   * @param {Object} updates - Datos a actualizar
   * @returns {Promise<Object>} Resultado de la actualización
   */
  async updateAppointment(appointmentId, updates) {
    try {
      console.log(`🔄 Actualizando cita ${appointmentId} en sistema híbrido...`);
      
      const results = {
        local: false,
        global: false,
        success: false,
        errors: []
      };

      // 1. Actualizar en Supabase (local)
      try {
        await calendarAppointmentService.updateCalendarAppointment(appointmentId, updates);
        results.local = true;
        console.log('✅ Cita actualizada en Supabase (local)');
      } catch (error) {
        console.error('❌ Error al actualizar cita en Supabase:', error);
        results.errors.push(`Supabase: ${error.message}`);
      }

      // 2. Actualizar en Firestore (global) si está habilitado
      if (this.isFirestoreEnabled) {
        try {
          // Buscar el ID de Firestore en la cita local
          const localAppointment = await calendarAppointmentService.getCalendarAppointmentById(appointmentId);
          if (localAppointment && localAppointment.firestoreId) {
            await firestoreAppointmentService.updateGlobalAppointment(localAppointment.firestoreId, updates);
            results.global = true;
            console.log('✅ Cita actualizada en Firestore (global)');
          } else {
            console.warn('⚠️ No se encontró ID de Firestore para actualización global');
          }
        } catch (error) {
          console.error('❌ Error al actualizar cita en Firestore:', error);
          results.errors.push(`Firestore: ${error.message}`);
        }
      }

      results.success = results.local || results.global;
      
      if (results.success) {
        console.log('✅ Cita actualizada exitosamente en sistema híbrido');
      } else {
        console.error('❌ Fallo al actualizar cita en ambos sistemas');
      }

      return results;
    } catch (error) {
      console.error('❌ Error general en actualización híbrida:', error);
      throw error;
    }
  }

  /**
   * Eliminar cita de ambos sistemas
   * @param {string} appointmentId - ID de la cita
   * @returns {Promise<Object>} Resultado de la eliminación
   */
  async deleteAppointment(appointmentId) {
    try {
      console.log(`🔄 Eliminando cita ${appointmentId} del sistema híbrido...`);
      
      const results = {
        local: false,
        global: false,
        success: false,
        errors: []
      };

      // 1. Eliminar de Supabase (local)
      try {
        await calendarAppointmentService.deleteCalendarAppointment(appointmentId);
        results.local = true;
        console.log('✅ Cita eliminada de Supabase (local)');
      } catch (error) {
        console.error('❌ Error al eliminar cita de Supabase:', error);
        results.errors.push(`Supabase: ${error.message}`);
      }

      // 2. Eliminar de Firestore (global) si está habilitado
      if (this.isFirestoreEnabled) {
        try {
          // Buscar el ID de Firestore en la cita local antes de eliminarla
          const localAppointment = await calendarAppointmentService.getCalendarAppointmentById(appointmentId);
          if (localAppointment && localAppointment.firestoreId) {
            await firestoreAppointmentService.deleteGlobalAppointment(localAppointment.firestoreId);
            results.global = true;
            console.log('✅ Cita eliminada de Firestore (global)');
          } else {
            console.warn('⚠️ No se encontró ID de Firestore para eliminación global');
          }
        } catch (error) {
          console.error('❌ Error al eliminar cita de Firestore:', error);
          results.errors.push(`Firestore: ${error.message}`);
        }
      }

      results.success = results.local || results.global;
      
      if (results.success) {
        console.log('✅ Cita eliminada exitosamente del sistema híbrido');
      } else {
        console.error('❌ Fallo al eliminar cita de ambos sistemas');
      }

      return results;
    } catch (error) {
      console.error('❌ Error general en eliminación híbrida:', error);
      throw error;
    }
  }

  /**
   * Sincronizar todas las citas locales con Firestore
   * @returns {Promise<Object>} Resultado de la sincronización
   */
  async syncAllAppointments() {
    if (this.syncInProgress) {
      console.log('⚠️ Sincronización ya en progreso, esperando...');
      return { status: 'in_progress' };
    }

    if (!this.isFirestoreEnabled) {
      console.log('⚠️ Firestore deshabilitado, saltando sincronización');
      return { status: 'firestore_disabled' };
    }

    try {
      this.syncInProgress = true;
      console.log('🔄 Iniciando sincronización completa de citas...');
      
      const localAppointments = await calendarAppointmentService.getAllCalendarAppointments();
      const results = await firestoreAppointmentService.syncLocalAppointmentsWithFirestore(localAppointments);
      
      console.log('✅ Sincronización completa finalizada:', results);
      return { status: 'completed', ...results };
    } catch (error) {
      console.error('❌ Error en sincronización completa:', error);
      return { status: 'error', error: error.message };
    } finally {
      this.syncInProgress = false;
    }
  }

  /**
   * Combinar y deduplicar citas locales y globales
   * @param {Array} localAppointments - Citas locales
   * @param {Array} globalAppointments - Citas globales
   * @returns {Array} Array de citas combinadas y deduplicadas
   */
  mergeAppointments(localAppointments, globalAppointments) {
    const merged = [...localAppointments];
    const localIds = new Set(localAppointments.map(apt => apt.id));
    const firestoreIds = new Set(localAppointments.map(apt => apt.firestoreId).filter(Boolean));

    // Agregar citas globales que no estén en locales
    globalAppointments.forEach(globalApt => {
      if (!localIds.has(globalApt.id) && !firestoreIds.has(globalApt.id)) {
        // Marcar como global y agregar
        merged.push({
          ...globalApt,
          isGlobal: true,
          source: 'firestore'
        });
      }
    });

    // Ordenar por fecha y hora
    return merged.sort((a, b) => {
      const dateA = new Date(`${a.date} ${a.time}`);
      const dateB = new Date(`${b.date} ${b.time}`);
      return dateA - dateB;
    });
  }

  /**
   * Obtener estadísticas del sistema híbrido
   * @returns {Promise<Object>} Estadísticas combinadas
   */
  async getHybridStats() {
    try {
      const [localStats, globalStats] = await Promise.all([
        this.getLocalStats(),
        this.isFirestoreEnabled ? firestoreAppointmentService.getGlobalAppointmentsStats() : null
      ]);

      const hybridStats = {
        local: localStats,
        global: globalStats,
        total: (localStats?.total || 0) + (globalStats?.total || 0),
        syncStatus: this.isFirestoreEnabled ? 'enabled' : 'disabled',
        lastSync: new Date().toISOString()
      };

      console.log('✅ Estadísticas híbridas obtenidas:', hybridStats);
      return hybridStats;
    } catch (error) {
      console.error('❌ Error al obtener estadísticas híbridas:', error);
      throw error;
    }
  }

  /**
   * Obtener estadísticas locales
   * @returns {Promise<Object>} Estadísticas locales
   */
  async getLocalStats() {
    try {
      const appointments = await calendarAppointmentService.getAllCalendarAppointments();
      
      return {
        total: appointments.length,
        withFirestoreId: appointments.filter(apt => apt.firestoreId).length,
        withoutFirestoreId: appointments.filter(apt => !apt.firestoreId).length,
        byStatus: appointments.reduce((acc, apt) => {
          const status = apt.status || 'unknown';
          acc[status] = (acc[status] || 0) + 1;
          return acc;
        }, {})
      };
    } catch (error) {
      console.error('❌ Error al obtener estadísticas locales:', error);
      return null;
    }
  }

  /**
   * Suscribirse a cambios en tiempo real
   * @param {Function} callback - Función a ejecutar cuando hay cambios
   * @returns {Object} Objeto con funciones de cancelación
   */
  subscribeToChanges(callback) {
    const unsubscribers = [];

    // Suscripción local (Supabase)
    try {
      const localUnsubscribe = calendarAppointmentService.subscribeToCalendarAppointments((appointments) => {
        callback({ source: 'local', appointments });
      });
      unsubscribers.push(localUnsubscribe);
    } catch (error) {
      console.warn('⚠️ No se pudo suscribir a cambios locales:', error);
    }

    // Suscripción global (Firestore) si está habilitado
    if (this.isFirestoreEnabled) {
      try {
        const globalUnsubscribe = firestoreAppointmentService.subscribeToGlobalAppointments((appointments) => {
          callback({ source: 'global', appointments });
        });
        unsubscribers.push(globalUnsubscribe);
      } catch (error) {
        console.warn('⚠️ No se pudo suscribir a cambios globales:', error);
      }
    }

    // Retornar función para cancelar todas las suscripciones
    return {
      unsubscribe: () => {
        unsubscribers.forEach(unsub => {
          try {
            unsub();
          } catch (error) {
            console.warn('⚠️ Error al cancelar suscripción:', error);
          }
        });
        console.log('✅ Todas las suscripciones canceladas');
      }
    };
  }
}

// Exportar instancia única del servicio híbrido
export const hybridAppointmentService = new HybridAppointmentService();
export default hybridAppointmentService;

