import React, { useState, useEffect } from 'react';
import { getSyncStatus, manualSync } from '../services/hybridAppointmentService';

const SyncStatusDisplay = () => {
  const [syncStatus, setSyncStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [lastSync, setLastSync] = useState(null);

  // Cargar estado de sincronización
  const loadSyncStatus = async () => {
    try {
      const status = await getSyncStatus();
      setSyncStatus(status);
    } catch (error) {
      console.error('❌ Error cargando estado de sincronización:', error);
    }
  };

  // Sincronización manual
  const handleManualSync = async () => {
    setLoading(true);
    try {
      const result = await manualSync();
      if (result.success) {
        setLastSync(new Date());
        await loadSyncStatus(); // Recargar estado
        console.log('✅ Sincronización manual completada');
      } else {
        console.error('❌ Error en sincronización manual:', result.error);
      }
    } catch (error) {
      console.error('❌ Error en sincronización manual:', error);
    } finally {
      setLoading(false);
    }
  };

  // Cargar estado inicial
  useEffect(() => {
    loadSyncStatus();
    
    // Actualizar cada 30 segundos
    const interval = setInterval(loadSyncStatus, 30000);
    
    return () => clearInterval(interval);
  }, []);

  if (!syncStatus) {
    return (
      <div className="bg-gray-100 rounded-lg p-4">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-300 rounded w-1/4 mb-2"></div>
          <div className="h-3 bg-gray-300 rounded w-1/2"></div>
        </div>
      </div>
    );
  }

  const { total, synced, pending, percentage } = syncStatus;

  return (
    <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-800">
          🔄 Estado de Sincronización
        </h3>
        <button
          onClick={handleManualSync}
          disabled={loading}
          className="px-4 py-2 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white rounded-md font-medium text-sm transition-colors"
        >
          {loading ? '🔄 Sincronizando...' : '🔄 Sincronizar Ahora'}
        </button>
      </div>

      {/* Barra de progreso */}
      <div className="mb-4">
        <div className="flex justify-between text-sm text-gray-600 mb-2">
          <span>Progreso de sincronización</span>
          <span>{percentage}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div 
            className={`h-3 rounded-full transition-all duration-500 ${
              percentage === 100 ? 'bg-green-500' : 
              percentage > 75 ? 'bg-blue-500' : 
              percentage > 50 ? 'bg-yellow-500' : 'bg-red-500'
            }`}
            style={{ width: `${percentage}%` }}
          ></div>
        </div>
      </div>

      {/* Estadísticas */}
      <div className="grid grid-cols-3 gap-4 mb-4">
        <div className="text-center">
          <div className="text-2xl font-bold text-blue-600">{total}</div>
          <div className="text-sm text-gray-600">Total Citas</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-green-600">{synced}</div>
          <div className="text-sm text-gray-600">Sincronizadas</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-orange-600">{pending}</div>
          <div className="text-sm text-gray-600">Pendientes</div>
        </div>
      </div>

      {/* Estado detallado */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-600">Estado:</span>
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
            percentage === 100 ? 'bg-green-100 text-green-800' :
            percentage > 75 ? 'bg-blue-100 text-blue-800' :
            percentage > 50 ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'
          }`}>
            {percentage === 100 ? '✅ Completamente Sincronizado' :
             percentage > 75 ? '🔄 Casi Sincronizado' :
             percentage > 50 ? '⚠️ Parcialmente Sincronizado' : '❌ Necesita Sincronización'}
          </span>
        </div>

        {lastSync && (
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Última sincronización:</span>
            <span className="text-gray-800">
              {lastSync.toLocaleTimeString()}
            </span>
          </div>
        )}

        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-600">Almacenamiento:</span>
          <span className="text-gray-800">
            📱 Local + ☁️ Firestore
          </span>
        </div>
      </div>

      {/* Información adicional */}
      <div className="mt-4 p-3 bg-blue-50 rounded-lg">
        <div className="text-sm text-blue-800">
          <p className="font-medium mb-1">ℹ️ ¿Cómo funciona?</p>
          <ul className="text-xs space-y-1">
            <li>• Las citas se guardan inmediatamente en tu dispositivo (localStorage)</li>
            <li>• Se sincronizan automáticamente con la nube (Firestore)</li>
            <li>• Funciona offline y se sincroniza cuando hay conexión</li>
            <li>• Tus datos están seguros tanto local como en la nube</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default SyncStatusDisplay;



