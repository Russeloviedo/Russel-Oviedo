import React, { useState, useEffect } from 'react';
import { 
  createHybridAppointment, 
  getHybridAppointments, 
  deleteHybridAppointment,
  getSyncStatus 
} from '../services/hybridAppointmentService';

const HybridSystemDemo = () => {
  const [appointments, setAppointments] = useState([]);
  const [syncStatus, setSyncStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  // Cargar citas y estado de sincronización
  const loadData = async () => {
    try {
      const [appointmentsResult, syncResult] = await Promise.all([
        getHybridAppointments(),
        getSyncStatus()
      ]);
      
      if (appointmentsResult.success) {
        setAppointments(appointmentsResult.appointments);
      }
      
      setSyncStatus(syncResult);
    } catch (error) {
      console.error('❌ Error cargando datos:', error);
    }
  };

  // Crear cita de prueba
  const createTestAppointment = async () => {
    setLoading(true);
    setMessage('');
    
    try {
      const testAppointment = {
        employeeNumber: 'DEMO001',
        employeeName: 'Usuario Demo',
        dayName: 'lunes',
        dayDate: new Date().toISOString().split('T')[0],
        timeSlot: '10:00'
      };

      const result = await createHybridAppointment(testAppointment);
      
      if (result.success) {
        setMessage(`✅ Cita creada exitosamente! ID: ${result.appointment.id} | Sincronizada: ${result.synced ? 'SÍ' : 'NO'}`);
        await loadData(); // Recargar datos
      } else {
        setMessage(`❌ Error: ${result.error}`);
      }
    } catch (error) {
      setMessage(`❌ Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Eliminar cita
  const handleDeleteAppointment = async (appointmentId) => {
    try {
      const result = await deleteHybridAppointment(appointmentId);
      if (result.success) {
        setMessage('✅ Cita eliminada exitosamente');
        await loadData(); // Recargar datos
      } else {
        setMessage(`❌ Error: ${result.error}`);
      }
    } catch (error) {
      setMessage(`❌ Error: ${error.message}`);
    }
  };

  // Cargar datos iniciales
  useEffect(() => {
    loadData();
    
    // Actualizar cada 10 segundos
    const interval = setInterval(loadData, 10000);
    
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg p-6 text-white">
        <h1 className="text-3xl font-bold mb-2">
          🔄 Sistema Híbrido de Citas
        </h1>
        <p className="text-blue-100">
          Demostración del sistema que guarda citas tanto en localStorage como en Firestore
        </p>
      </div>

      {/* Estado de sincronización */}
      {syncStatus && (
        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            📊 Estado de Sincronización
          </h2>
          <div className="grid grid-cols-4 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-blue-600">{syncStatus.total}</div>
              <div className="text-sm text-gray-600">Total</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-600">{syncStatus.synced}</div>
              <div className="text-sm text-gray-600">Sincronizadas</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-orange-600">{syncStatus.pending}</div>
              <div className="text-sm text-gray-600">Pendientes</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-purple-600">{syncStatus.percentage}%</div>
              <div className="text-sm text-gray-600">Progreso</div>
            </div>
          </div>
          
          {/* Barra de progreso */}
          <div className="mt-4">
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div 
                className={`h-3 rounded-full transition-all duration-500 ${
                  syncStatus.percentage === 100 ? 'bg-green-500' : 
                  syncStatus.percentage > 75 ? 'bg-blue-500' : 
                  syncStatus.percentage > 50 ? 'bg-yellow-500' : 'bg-red-500'
                }`}
                style={{ width: `${syncStatus.percentage}%` }}
              ></div>
            </div>
          </div>
        </div>
      )}

      {/* Acciones */}
      <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">
          🚀 Acciones de Prueba
        </h2>
        <div className="space-y-4">
          <button
            onClick={createTestAppointment}
            disabled={loading}
            className="w-full px-6 py-3 bg-green-500 hover:bg-green-600 disabled:bg-gray-400 text-white rounded-lg font-medium transition-colors"
          >
            {loading ? '🔄 Creando...' : '➕ Crear Cita de Prueba'}
          </button>
          
          <button
            onClick={loadData}
            className="w-full px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium transition-colors"
          >
            🔄 Recargar Datos
          </button>
        </div>
        
        {message && (
          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-blue-800 text-sm">{message}</p>
          </div>
        )}
      </div>

      {/* Lista de citas */}
      <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">
          📅 Citas Existentes ({appointments.length})
        </h2>
        
        {appointments.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <p>No hay citas creadas aún.</p>
            <p className="text-sm">Crea una cita de prueba para ver cómo funciona el sistema híbrido.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {appointments.map((appointment) => (
              <div 
                key={appointment.id} 
                className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3">
                      <span className="font-medium text-gray-800">
                        {appointment.employee_name}
                      </span>
                      <span className="text-sm text-gray-500">
                        ({appointment.employee_number})
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        appointment.synced_to_firestore 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-orange-100 text-orange-800'
                      }`}>
                        {appointment.synced_to_firestore ? '☁️ Sincronizada' : '📱 Solo Local'}
                      </span>
                    </div>
                    
                    <div className="mt-2 text-sm text-gray-600">
                      <span className="font-medium">{appointment.day_name}</span>
                      <span className="mx-2">•</span>
                      <span>{appointment.day_date}</span>
                      <span className="mx-2">•</span>
                      <span className="font-medium">{appointment.time_slot}</span>
                    </div>
                    
                    {appointment.firestore_id && (
                      <div className="mt-1 text-xs text-gray-500">
                        🔥 Firestore ID: {appointment.firestore_id}
                      </div>
                    )}
                  </div>
                  
                  <button
                    onClick={() => handleDeleteAppointment(appointment.id)}
                    className="px-3 py-1 bg-red-500 hover:bg-red-600 text-white rounded text-sm transition-colors"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Información del sistema */}
      <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-lg p-6 border border-green-200">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">
          ℹ️ ¿Cómo Funciona el Sistema Híbrido?
        </h2>
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <h3 className="font-semibold text-green-800 mb-2">📱 Almacenamiento Local (localStorage)</h3>
            <ul className="text-sm text-gray-700 space-y-1">
              <li>• Guardado inmediato sin conexión a internet</li>
              <li>• Acceso instantáneo a las citas</li>
              <li>• Funciona offline completamente</li>
              <li>• Datos persistentes en el dispositivo</li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-semibold text-blue-800 mb-2">☁️ Sincronización en la Nube (Firestore)</h3>
            <ul className="text-sm text-gray-700 space-y-1">
              <li>• Respaldo automático en la nube</li>
              <li>• Sincronización entre dispositivos</li>
              <li>• Seguridad y redundancia de datos</li>
              <li>• Acceso desde cualquier lugar</li>
            </ul>
          </div>
        </div>
        
        <div className="mt-4 p-3 bg-white rounded-lg border border-green-200">
          <p className="text-sm text-gray-700">
            <strong>🔄 Proceso automático:</strong> Cuando creas una cita, se guarda inmediatamente en tu dispositivo 
            y luego se sincroniza automáticamente con Firestore. Si no hay conexión, se sincroniza cuando vuelva a estar disponible.
          </p>
        </div>
      </div>
    </div>
  );
};

export default HybridSystemDemo;



