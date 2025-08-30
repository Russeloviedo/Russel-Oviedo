import React, { useState } from 'react';
import { testCalendarAppointmentsTable, createCalendarAppointment, getAllCalendarAppointments } from '../services/calendarAppointmentService';

const CalendarConnectionTest = () => {
  const [testResults, setTestResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [testAppointment] = useState({
    employeeNumber: 'TEST001',
    employeeName: 'Usuario de Prueba',
    dayName: 'lunes',
    dayDate: '2025-01-20',
    timeSlot: '9:00 AM'
  });

  const runConnectionTest = async () => {
    setLoading(true);
    try {
      console.log('🧪 Iniciando prueba de conexión del calendario...');
      const result = await testCalendarAppointmentsTable();
      setTestResults(result);
      console.log('✅ Resultado de la prueba:', result);
    } catch (error) {
      console.error('❌ Error en la prueba:', error);
      setTestResults({ success: false, error: error.message });
    } finally {
      setLoading(false);
    }
  };

  const testCreateAppointment = async () => {
    setLoading(true);
    try {
      console.log('🧪 Probando creación de cita de prueba...');
      const result = await createCalendarAppointment(testAppointment);
      setTestResults(prev => ({
        ...prev,
        createTest: result
      }));
      console.log('✅ Resultado de creación:', result);
    } catch (error) {
      console.error('❌ Error creando cita de prueba:', error);
      setTestResults(prev => ({
        ...prev,
        createTest: { success: false, error: error.message }
      }));
    } finally {
      setLoading(false);
    }
  };

  const testGetAllAppointments = async () => {
    setLoading(true);
    try {
      console.log('🧪 Probando obtención de todas las citas...');
      const result = await getAllCalendarAppointments();
      setTestResults(prev => ({
        ...prev,
        getAllTest: result
      }));
      console.log('✅ Resultado de obtención:', result);
    } catch (error) {
      console.error('❌ Error obteniendo citas:', error);
      setTestResults(prev => ({
        ...prev,
        getAllTest: { success: false, error: error.message }
      }));
    } finally {
      setLoading(false);
    }
  };

  const runFullTest = async () => {
    setLoading(true);
    try {
      console.log('🧪 Ejecutando prueba completa del calendario...');
      
      // 1. Probar conexión
      const connectionResult = await testCalendarAppointmentsTable();
      
      // 2. Probar creación
      let createResult = null;
      if (connectionResult.success) {
        createResult = await createCalendarAppointment(testAppointment);
      }
      
      // 3. Probar obtención
      let getAllResult = null;
      if (connectionResult.success) {
        getAllResult = await getAllCalendarAppointments();
      }
      
      setTestResults({
        connection: connectionResult,
        create: createResult,
        getAll: getAllResult
      });
      
      console.log('✅ Prueba completa completada');
    } catch (error) {
      console.error('❌ Error en prueba completa:', error);
      setTestResults({ error: error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-600 via-blue-600 to-purple-800 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">🧪 Prueba de Conexión del Calendario</h1>
          <p className="text-blue-100">Verifica la conexión con Supabase y la tabla calendar_appointments</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Panel de Pruebas */}
          <div className="bg-gradient-to-br from-green-500/90 to-blue-600/90 backdrop-blur-sm rounded-xl shadow-lg text-white p-6">
            <div className="text-center mb-6">
              <div className="text-4xl mb-2">🔧</div>
              <h2 className="text-2xl font-bold mb-2">Pruebas Disponibles</h2>
              <p className="text-blue-100">Ejecuta las pruebas para verificar la conexión</p>
            </div>

            <div className="space-y-4">
              <button
                onClick={runConnectionTest}
                disabled={loading}
                className="w-full p-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-500 rounded-lg transition-colors"
              >
                {loading ? '🔄 Probando...' : '🔍 Probar Conexión'}
              </button>

              <button
                onClick={testCreateAppointment}
                disabled={loading}
                className="w-full p-3 bg-green-600 hover:bg-green-700 disabled:bg-gray-500 rounded-lg transition-colors"
              >
                {loading ? '🔄 Probando...' : '➕ Probar Creación'}
              </button>

              <button
                onClick={testGetAllAppointments}
                disabled={loading}
                className="w-full p-3 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-500 rounded-lg transition-colors"
              >
                {loading ? '🔄 Probando...' : '📖 Probar Obtención'}
              </button>

              <button
                onClick={runFullTest}
                disabled={loading}
                className="w-full p-3 bg-orange-600 hover:bg-orange-700 disabled:bg-gray-500 rounded-lg transition-colors"
              >
                {loading ? '🔄 Probando...' : '🚀 Prueba Completa'}
              </button>
            </div>

            {/* Datos de Prueba */}
            <div className="mt-6 p-4 bg-white/10 rounded-lg">
              <h3 className="font-bold mb-2">📋 Datos de Prueba</h3>
              <div className="text-sm space-y-1">
                <p><strong>Empleado:</strong> {testAppointment.employeeNumber}</p>
                <p><strong>Nombre:</strong> {testAppointment.employeeName}</p>
                <p><strong>Día:</strong> {testAppointment.dayName}</p>
                <p><strong>Fecha:</strong> {testAppointment.dayDate}</p>
                <p><strong>Horario:</strong> {testAppointment.timeSlot}</p>
              </div>
            </div>
          </div>

          {/* Panel de Resultados */}
          <div className="bg-gradient-to-br from-purple-500/90 to-pink-600/90 backdrop-blur-sm rounded-xl shadow-lg text-white p-6">
            <div className="text-center mb-6">
              <div className="text-4xl mb-2">📊</div>
              <h2 className="text-2xl font-bold mb-2">Resultados de las Pruebas</h2>
              <p className="text-purple-100">Revisa el estado de la conexión</p>
            </div>

            {loading && (
              <div className="text-center p-4">
                <div className="text-2xl mb-2">🔄</div>
                <p>Ejecutando pruebas...</p>
              </div>
            )}

            {testResults && !loading && (
              <div className="space-y-4">
                {/* Prueba de Conexión */}
                {testResults.connection && (
                  <div className={`p-4 rounded-lg ${testResults.connection.success ? 'bg-green-600/50' : 'bg-red-600/50'}`}>
                    <h3 className="font-bold mb-2">🔍 Prueba de Conexión</h3>
                    <div className="text-sm">
                      <p><strong>Estado:</strong> {testResults.connection.success ? '✅ Exitoso' : '❌ Fallido'}</p>
                      <p><strong>Mensaje:</strong> {testResults.connection.message || testResults.connection.error}</p>
                      {testResults.connection.columns && (
                        <p><strong>Columnas:</strong> {testResults.connection.columns.join(', ')}</p>
                      )}
                    </div>
                  </div>
                )}

                {/* Prueba de Creación */}
                {testResults.create && (
                  <div className={`p-4 rounded-lg ${testResults.create.success ? 'bg-green-600/50' : 'bg-red-600/50'}`}>
                    <h3 className="font-bold mb-2">➕ Prueba de Creación</h3>
                    <div className="text-sm">
                      <p><strong>Estado:</strong> {testResults.create.success ? '✅ Exitoso' : '❌ Fallido'}</p>
                      <p><strong>Mensaje:</strong> {testResults.create.appointment ? 'Cita creada' : testResults.create.error}</p>
                      {testResults.create.appointment && (
                        <p><strong>ID:</strong> {testResults.create.appointment.id}</p>
                      )}
                    </div>
                  </div>
                )}

                {/* Prueba de Obtención */}
                {testResults.getAll && (
                  <div className={`p-4 rounded-lg ${testResults.getAll.success ? 'bg-green-600/50' : 'bg-red-600/50'}`}>
                    <h3 className="font-bold mb-2">📖 Prueba de Obtención</h3>
                    <div className="text-sm">
                      <p><strong>Estado:</strong> {testResults.getAll.success ? '✅ Exitoso' : '❌ Fallido'}</p>
                      <p><strong>Citas encontradas:</strong> {testResults.getAll.appointments?.length || 0}</p>
                      {testResults.getAll.error && (
                        <p><strong>Error:</strong> {testResults.getAll.error}</p>
                      )}
                    </div>
                  </div>
                )}

                {/* Prueba Completa */}
                {testResults.connection && testResults.create && testResults.getAll && (
                  <div className="p-4 bg-blue-600/50 rounded-lg">
                    <h3 className="font-bold mb-2">🚀 Resumen de Prueba Completa</h3>
                    <div className="text-sm">
                      <p><strong>Conexión:</strong> {testResults.connection.success ? '✅' : '❌'}</p>
                      <p><strong>Creación:</strong> {testResults.create.success ? '✅' : '❌'}</p>
                      <p><strong>Obtención:</strong> {testResults.getAll.success ? '✅' : '❌'}</p>
                      <p><strong>Estado General:</strong> {
                        testResults.connection.success && testResults.create.success && testResults.getAll.success 
                          ? '✅ SISTEMA FUNCIONANDO' 
                          : '❌ PROBLEMAS DETECTADOS'
                      }</p>
                    </div>
                  </div>
                )}

                {/* Error General */}
                {testResults.error && (
                  <div className="p-4 bg-red-600/50 rounded-lg">
                    <h3 className="font-bold mb-2">❌ Error General</h3>
                    <p className="text-sm">{testResults.error}</p>
                  </div>
                )}
              </div>
            )}

            {!testResults && !loading && (
              <div className="text-center p-4 text-gray-300">
                <div className="text-2xl mb-2">📋</div>
                <p>Ejecuta una prueba para ver los resultados</p>
              </div>
            )}
          </div>
        </div>

        {/* Instrucciones */}
        <div className="mt-8 bg-white/10 backdrop-blur-sm rounded-xl p-6 text-white">
          <h3 className="text-xl font-bold mb-4">📋 Instrucciones</h3>
          <div className="space-y-2 text-sm">
            <p>1. <strong>Prueba de Conexión:</strong> Verifica que la tabla calendar_appointments existe y es accesible</p>
            <p>2. <strong>Prueba de Creación:</strong> Intenta crear una cita de prueba en la base de datos</p>
            <p>3. <strong>Prueba de Obtención:</strong> Verifica que se pueden leer las citas existentes</p>
            <p>4. <strong>Prueba Completa:</strong> Ejecuta todas las pruebas en secuencia</p>
            <p className="mt-4 text-yellow-300">
              ⚠️ <strong>Importante:</strong> Asegúrate de haber ejecutado el script supabase-calendar-setup.sql en tu proyecto Supabase
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CalendarConnectionTest;
