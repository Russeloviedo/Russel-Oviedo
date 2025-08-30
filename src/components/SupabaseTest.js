import React, { useState } from 'react';
import { testSupabaseConnection } from '../lib/supabase';
import { testAppointmentsTable } from '../services/supabaseAppointmentService';
import { testCalendarAppointmentsTable } from '../services/calendarAppointmentService';

const SupabaseTest = () => {
  const [connectionStatus, setConnectionStatus] = useState(null);
  const [appointmentsTest, setAppointmentsTest] = useState(null);
  const [calendarTest, setCalendarTest] = useState(null);
  const [loading, setLoading] = useState(false);

  const testConnection = async () => {
    setLoading(true);
    try {
      const result = await testSupabaseConnection();
      setConnectionStatus(result);
    } catch (error) {
      setConnectionStatus({ success: false, message: error.message });
    } finally {
      setLoading(false);
    }
  };

  const testAppointments = async () => {
    setLoading(true);
    try {
      const result = await testAppointmentsTable();
      setAppointmentsTest(result);
    } catch (error) {
      setAppointmentsTest({ success: false, message: error.message });
    } finally {
      setLoading(false);
    }
  };

  const testCalendar = async () => {
    setLoading(true);
    try {
      const result = await testCalendarAppointmentsTable();
      setCalendarTest(result);
    } catch (error) {
      setCalendarTest({ success: false, message: error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-6 text-center">🧪 Pruebas de Supabase</h1>
      
      {/* Prueba de Conexión */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">🔌 Prueba de Conexión</h2>
        <button
          onClick={testConnection}
          disabled={loading}
          className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded disabled:opacity-50"
        >
          {loading ? 'Probando...' : 'Probar Conexión'}
        </button>
        
        {connectionStatus && (
          <div className={`mt-4 p-4 rounded ${
            connectionStatus.success ? 'bg-green-100 border border-green-400' : 'bg-red-100 border border-red-400'
          }`}>
            <h3 className="font-semibold">
              {connectionStatus.success ? '✅ Éxito' : '❌ Error'}
            </h3>
            <p>{connectionStatus.message}</p>
            {connectionStatus.error && (
              <pre className="mt-2 text-sm bg-gray-100 p-2 rounded overflow-x-auto">
                {JSON.stringify(connectionStatus.error, null, 2)}
              </pre>
            )}
            {connectionStatus.tableExists !== undefined && (
              <p className="mt-2">
                <strong>Tabla calendar_appointments:</strong> {connectionStatus.tableExists ? '✅ Existe' : '❌ No existe'}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Prueba de Tabla Appointments */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">📅 Prueba de Tabla Appointments</h2>
        <button
          onClick={testAppointments}
          disabled={loading}
          className="bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded disabled:opacity-50"
        >
          {loading ? 'Probando...' : 'Probar Tabla Appointments'}
        </button>
        
        {appointmentsTest && (
          <div className={`mt-4 p-4 rounded ${
            appointmentsTest.success ? 'bg-green-100 border border-green-400' : 'bg-red-100 border border-red-400'
          }`}>
            <h3 className="font-semibold">
              {appointmentsTest.success ? '✅ Éxito' : '❌ Error'}
            </h3>
            <p>{appointmentsTest.message || appointmentsTest.error}</p>
            
            {appointmentsTest.columns && appointmentsTest.columns.length > 0 && (
              <div className="mt-2">
                <h4 className="font-medium">Columnas disponibles:</h4>
                <div className="flex flex-wrap gap-2 mt-1">
                  {appointmentsTest.columns.map((col, index) => (
                    <span key={index} className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
                      {col}
                    </span>
                  ))}
                </div>
              </div>
            )}
            
            {appointmentsTest.missing && appointmentsTest.missing.length > 0 && (
              <div className="mt-2">
                <h4 className="font-medium text-red-700">Columnas faltantes:</h4>
                <div className="flex flex-wrap gap-2 mt-1">
                  {appointmentsTest.missing.map((col, index) => (
                    <span key={index} className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded">
                      {col}
                    </span>
                  ))}
                </div>
              </div>
            )}
            
            {appointmentsTest.details && (
              <pre className="mt-2 text-sm bg-gray-100 p-2 rounded overflow-x-auto">
                {JSON.stringify(appointmentsTest.details, null, 2)}
              </pre>
            )}
          </div>
        )}
      </div>

      {/* Prueba de Tabla Calendar Appointments */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">📅 Prueba de Tabla Calendar Appointments</h2>
        <button
          onClick={testCalendar}
          disabled={loading}
          className="bg-purple-500 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded disabled:opacity-50"
        >
          {loading ? 'Probando...' : 'Probar Tabla Calendar'}
        </button>
        
        {calendarTest && (
          <div className={`mt-4 p-4 rounded ${
            calendarTest.success ? 'bg-green-100 border border-green-400' : 'bg-red-100 border border-red-400'
          }`}>
            <h3 className="font-semibold">
              {calendarTest.success ? '✅ Éxito' : '❌ Error'}
            </h3>
            <p>{calendarTest.message || calendarTest.error}</p>
            
            {calendarTest.columns && calendarTest.columns.length > 0 && (
              <div className="mt-2">
                <h4 className="font-medium">Columnas disponibles:</h4>
                <div className="flex flex-wrap gap-2 mt-1">
                  {calendarTest.columns.map((col, index) => (
                    <span key={index} className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
                      {col}
                    </span>
                  ))}
                </div>
              </div>
            )}
            
            {calendarTest.missing && calendarTest.missing.length > 0 && (
              <div className="mt-2">
                <h4 className="font-medium text-red-700">Columnas faltantes:</h4>
                <div className="flex flex-wrap gap-2 mt-1">
                  {calendarTest.missing.map((col, index) => (
                    <span key={index} className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded">
                      {col}
                    </span>
                  ))}
                </div>
              </div>
            )}
            
            {calendarTest.details && (
              <pre className="mt-2 text-sm bg-gray-100 p-2 rounded overflow-x-auto">
                {JSON.stringify(calendarTest.details, null, 2)}
              </pre>
            )}
          </div>
        )}
      </div>

      {/* Instrucciones */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
        <h2 className="text-xl font-semibold mb-4 text-yellow-800">📋 Instrucciones</h2>
        <div className="space-y-2 text-yellow-700">
          <p>1. <strong>Prueba la conexión</strong> primero para verificar que Supabase esté accesible</p>
          <p>2. <strong>Prueba la tabla appointments</strong> para diagnosticar problemas de estructura</p>
          <p>3. <strong>Prueba la tabla calendar_appointments</strong> para verificar el calendario</p>
          <p>4. Si hay errores, verifica que hayas ejecutado el script <code>supabase-calendar-setup.sql</code> en tu proyecto Supabase</p>
          <p>5. Revisa los permisos de la tabla en la configuración de RLS (Row Level Security) de Supabase</p>
        </div>
      </div>

      {/* Solución para tabla faltante */}
      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
        <h2 className="text-xl font-semibold mb-4 text-red-800">🚨 Si la tabla calendar_appointments no existe:</h2>
        <div className="space-y-2 text-red-700">
          <p>1. Ve a tu proyecto en <a href="https://supabase.com/dashboard" target="_blank" rel="noopener noreferrer" className="underline">Supabase Dashboard</a></p>
          <p>2. Haz clic en &quot;SQL Editor&quot; en el menú lateral</p>
          <p>3. Copia y pega el contenido del archivo <code>supabase-calendar-setup.sql</code></p>
          <p>4. Ejecuta el script completo</p>
          <p>5. Verifica que la tabla se haya creado en &quot;Table Editor&quot;</p>
        </div>
      </div>
    </div>
  );
};

export default SupabaseTest;
