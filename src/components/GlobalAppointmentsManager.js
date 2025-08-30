import React, { useState, useEffect } from 'react';
import { hybridAppointmentService } from '../services/hybridAppointmentService';
import { firestoreAppointmentService } from '../services/firestoreAppointmentService';

/**
 * Componente para gestionar citas globales con sincronización Firestore
 */
const GlobalAppointmentsManager = () => {
  const [syncStatus, setSyncStatus] = useState('idle');
  const [stats, setStats] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [isFirestoreEnabled, setIsFirestoreEnabled] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Cargar estadísticas y estado inicial
  useEffect(() => {
    loadInitialData();
  }, []);

  // Suscripción a cambios en tiempo real
  useEffect(() => {
    const subscription = hybridAppointmentService.subscribeToChanges(({ source, appointments }) => {
      console.log(`🔄 Cambio detectado en ${source}:`, appointments.length);
      if (source === 'local') {
        setAppointments(appointments);
      }
      loadStats(); // Recargar estadísticas
    });

    return () => subscription.unsubscribe();
  }, []);

  /**
   * Cargar datos iniciales
   */
  const loadInitialData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Cargar citas y estadísticas
      const [appointmentsData, statsData] = await Promise.all([
        hybridAppointmentService.getAppointments(),
        hybridAppointmentService.getHybridStats()
      ]);

      setAppointments(appointmentsData);
      setStats(statsData);
      setIsFirestoreEnabled(hybridAppointmentService.isFirestoreEnabled);
      
      console.log('✅ Datos iniciales cargados:', { appointments: appointmentsData.length, stats: statsData });
    } catch (error) {
      console.error('❌ Error al cargar datos iniciales:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Cargar estadísticas
   */
  const loadStats = async () => {
    try {
      const statsData = await hybridAppointmentService.getHybridStats();
      setStats(statsData);
    } catch (error) {
      console.error('❌ Error al cargar estadísticas:', error);
    }
  };

  /**
   * Sincronizar todas las citas con Firestore
   */
  const handleSyncAll = async () => {
    try {
      setSyncStatus('syncing');
      setError(null);

      console.log('🔄 Iniciando sincronización completa...');
      const result = await hybridAppointmentService.syncAllAppointments();

      if (result.status === 'completed') {
        setSyncStatus('completed');
        console.log('✅ Sincronización completada:', result);
        
        // Recargar datos
        await loadInitialData();
        
        // Resetear estado después de 3 segundos
        setTimeout(() => setSyncStatus('idle'), 3000);
      } else if (result.status === 'error') {
        setSyncStatus('error');
        setError(result.error);
        console.error('❌ Error en sincronización:', result.error);
      }
    } catch (error) {
      setSyncStatus('error');
      setError(error.message);
      console.error('❌ Error en sincronización:', error);
    }
  };

  /**
   * Habilitar/deshabilitar Firestore
   */
  const handleToggleFirestore = (enabled) => {
    hybridAppointmentService.setFirestoreEnabled(enabled);
    setIsFirestoreEnabled(enabled);
    console.log(`🔄 Firestore ${enabled ? 'habilitado' : 'deshabilitado'}`);
  };

  /**
   * Crear cita de prueba
   */
  const handleCreateTestAppointment = async () => {
    try {
      setLoading(true);
      setError(null);

      const testAppointment = {
        employeeNumber: 'TEST001',
        employeeName: 'Empleado de Prueba',
        date: new Date().toISOString().split('T')[0],
        time: '10:00',
        service: 'Entrenamiento de Prueba',
        status: 'active',
        notes: 'Cita creada para probar sincronización con Firestore'
      };

      const result = await hybridAppointmentService.createAppointment(testAppointment);
      
      if (result.success) {
        console.log('✅ Cita de prueba creada:', result);
        await loadInitialData(); // Recargar datos
      } else {
        setError('Error al crear cita de prueba');
        console.error('❌ Error al crear cita de prueba:', result);
      }
    } catch (error) {
      setError(error.message);
      console.error('❌ Error al crear cita de prueba:', error);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Limpiar citas de prueba
   */
  const handleCleanupTestAppointments = async () => {
    try {
      setLoading(true);
      setError(null);

      const testAppointments = appointments.filter(apt => 
        apt.employeeNumber === 'TEST001' || apt.notes?.includes('prueba')
      );

      if (testAppointments.length === 0) {
        console.log('ℹ️ No hay citas de prueba para limpiar');
        return;
      }

      console.log(`🗑️ Limpiando ${testAppointments.length} citas de prueba...`);
      
      for (const appointment of testAppointments) {
        await hybridAppointmentService.deleteAppointment(appointment.id);
      }

      console.log('✅ Citas de prueba limpiadas');
      await loadInitialData(); // Recargar datos
    } catch (error) {
      setError(error.message);
      console.error('❌ Error al limpiar citas de prueba:', error);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Obtener estado de sincronización
   */
  const getSyncStatusText = () => {
    switch (syncStatus) {
      case 'syncing': return '🔄 Sincronizando...';
      case 'completed': return '✅ Sincronización completada';
      case 'error': return '❌ Error en sincronización';
      default: return '⏸️ Sin sincronización';
    }
  };

  /**
   * Obtener color del estado de sincronización
   */
  const getSyncStatusColor = () => {
    switch (syncStatus) {
      case 'syncing': return 'text-blue-600';
      case 'completed': return 'text-green-600';
      case 'error': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  if (loading && !stats) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <span className="ml-3 text-lg">Cargando gestor de citas globales...</span>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">
          🗂️ Gestor de Citas Globales
        </h1>
        <p className="text-gray-600">
          Sistema híbrido que sincroniza citas locales (Supabase) con almacenamiento global (Firestore)
        </p>
      </div>

      {/* Panel de Control */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* Estado de Firestore */}
        <div className="bg-gradient-to-r from-blue-50 to-blue-100 p-6 rounded-lg border border-blue-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-blue-800">Estado Firestore</h3>
            <div className={`w-3 h-3 rounded-full ${isFirestoreEnabled ? 'bg-green-500' : 'bg-red-500'}`}></div>
          </div>
          <p className="text-sm text-blue-700 mb-4">
            {isFirestoreEnabled ? 'Habilitado' : 'Deshabilitado'}
          </p>
          <button
            onClick={() => handleToggleFirestore(!isFirestoreEnabled)}
            className={`w-full px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              isFirestoreEnabled
                ? 'bg-red-500 hover:bg-red-600 text-white'
                : 'bg-green-500 hover:bg-green-600 text-white'
            }`}
          >
            {isFirestoreEnabled ? 'Deshabilitar' : 'Habilitar'}
          </button>
        </div>

        {/* Estado de Sincronización */}
        <div className="bg-gradient-to-r from-purple-50 to-purple-100 p-6 rounded-lg border border-purple-200">
          <h3 className="text-lg font-semibold text-purple-800 mb-4">Sincronización</h3>
          <p className={`text-sm font-medium mb-4 ${getSyncStatusColor()}`}>
            {getSyncStatusText()}
          </p>
          <button
            onClick={handleSyncAll}
            disabled={syncStatus === 'syncing' || !isFirestoreEnabled}
            className="w-full px-4 py-2 bg-purple-500 hover:bg-purple-600 disabled:bg-gray-400 text-white rounded-md text-sm font-medium transition-colors"
          >
            {syncStatus === 'syncing' ? 'Sincronizando...' : 'Sincronizar Todo'}
          </button>
        </div>

        {/* Citas Totales */}
        <div className="bg-gradient-to-r from-green-50 to-green-100 p-6 rounded-lg border border-green-200">
          <h3 className="text-lg font-semibold text-green-800 mb-4">Citas Totales</h3>
          <p className="text-3xl font-bold text-green-600 mb-2">
            {stats?.total || 0}
          </p>
          <div className="text-sm text-green-700">
            <div>Local: {stats?.local?.total || 0}</div>
            <div>Global: {stats?.global?.total || 0}</div>
          </div>
        </div>

        {/* Acciones Rápidas */}
        <div className="bg-gradient-to-r from-orange-50 to-orange-100 p-6 rounded-lg border border-orange-200">
          <h3 className="text-lg font-semibold text-orange-800 mb-4">Acciones</h3>
          <div className="space-y-2">
            <button
              onClick={handleCreateTestAppointment}
              disabled={loading}
              className="w-full px-3 py-1 bg-orange-500 hover:bg-orange-600 disabled:bg-gray-400 text-white rounded text-xs font-medium transition-colors"
            >
              Crear Cita Prueba
            </button>
            <button
              onClick={handleCleanupTestAppointments}
              disabled={loading}
              className="w-full px-3 py-1 bg-red-500 hover:bg-red-600 disabled:bg-gray-400 text-white rounded text-xs font-medium transition-colors"
            >
              Limpiar Pruebas
            </button>
          </div>
        </div>
      </div>

      {/* Estadísticas Detalladas */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* Estadísticas Locales */}
          <div className="bg-gray-50 p-6 rounded-lg border">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">📊 Estadísticas Locales (Supabase)</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Total:</span>
                <span className="font-semibold">{stats.local?.total || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Con ID Firestore:</span>
                <span className="font-semibold text-green-600">{stats.local?.withFirestoreId || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Sin ID Firestore:</span>
                <span className="font-semibold text-orange-600">{stats.local?.withoutFirestoreId || 0}</span>
              </div>
              {stats.local?.byStatus && (
                <div className="mt-4">
                  <h4 className="font-medium text-gray-700 mb-2">Por Estado:</h4>
                  <div className="space-y-1">
                    {Object.entries(stats.local.byStatus).map(([status, count]) => (
                      <div key={status} className="flex justify-between text-sm">
                        <span className="text-gray-600 capitalize">{status}:</span>
                        <span className="font-medium">{count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Estadísticas Globales */}
          <div className="bg-gray-50 p-6 rounded-lg border">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">🌐 Estadísticas Globales (Firestore)</h3>
            {stats.global ? (
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Total:</span>
                  <span className="font-semibold">{stats.global.total || 0}</span>
                </div>
                {stats.global.byStatus && (
                  <div className="mt-4">
                    <h4 className="font-medium text-gray-700 mb-2">Por Estado:</h4>
                    <div className="space-y-1">
                      {Object.entries(stats.global.byStatus).map(([status, count]) => (
                        <div key={status} className="flex justify-between text-sm">
                          <span className="text-gray-600 capitalize">{status}:</span>
                          <span className="font-medium">{count}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {stats.global.recent && stats.global.recent.length > 0 && (
                  <div className="mt-4">
                    <h4 className="font-medium text-gray-700 mb-2">Recientes:</h4>
                    <div className="text-sm text-gray-600">
                      {stats.global.recent.slice(0, 3).map((apt, index) => (
                        <div key={index} className="truncate">
                          {apt.employeeName} - {apt.date} {apt.time}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-gray-500 italic">No disponible</p>
            )}
          </div>
        </div>
      )}

      {/* Lista de Citas */}
      <div className="bg-gray-50 p-6 rounded-lg border">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-semibold text-gray-800">
            📅 Citas ({appointments.length})
          </h3>
          <button
            onClick={loadInitialData}
            disabled={loading}
            className="px-4 py-2 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white rounded-md text-sm font-medium transition-colors"
          >
            {loading ? 'Cargando...' : 'Actualizar'}
          </button>
        </div>

        {error && (
          <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
            <strong>Error:</strong> {error}
          </div>
        )}

        {appointments.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <p className="text-lg">No hay citas disponibles</p>
            <p className="text-sm">Crea una cita o sincroniza con Firestore</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white rounded-lg overflow-hidden">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Empleado
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Fecha
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Hora
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Servicio
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Estado
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Origen
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {appointments.slice(0, 10).map((appointment) => (
                  <tr key={appointment.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {appointment.employeeName}
                        </div>
                        <div className="text-sm text-gray-500">
                          {appointment.employeeNumber}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                      {appointment.date}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                      {appointment.time}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                      {appointment.service}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        appointment.status === 'active' ? 'bg-green-100 text-green-800' :
                        appointment.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {appointment.status || 'unknown'}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                      <div className="flex items-center">
                        {appointment.isGlobal ? (
                          <span className="inline-flex items-center px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">
                            🌐 Global
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full">
                            📍 Local
                          </span>
                        )}
                        {appointment.firestoreId && (
                          <span className="ml-2 text-xs text-gray-500">
                            🔗 {appointment.firestoreId.slice(0, 8)}...
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {appointments.length > 10 && (
              <div className="mt-4 text-center text-sm text-gray-500">
                Mostrando 10 de {appointments.length} citas
              </div>
            )}
          </div>
        )}
      </div>

      {/* Información del Sistema */}
      <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <h4 className="font-medium text-blue-800 mb-2">ℹ️ Información del Sistema</h4>
        <div className="text-sm text-blue-700 space-y-1">
          <p>• Las citas se crean automáticamente en ambos sistemas (local y global)</p>
          <p>• La sincronización mantiene los datos actualizados en tiempo real</p>
          <p>• Puedes deshabilitar Firestore para trabajar solo con datos locales</p>
          <p>• Las citas de prueba se pueden crear y limpiar fácilmente</p>
        </div>
      </div>
    </div>
  );
};

export default GlobalAppointmentsManager;

