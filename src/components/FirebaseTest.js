import React, { useState } from 'react';
import { firebaseConnectionService } from '../services/firebaseConnectionService';
import { firestoreAppointmentService } from '../services/firestoreAppointmentService';

const FirebaseTest = () => {
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');

  const testFirebaseConnection = async () => {
    setStatus('testing');
    setMessage('🔍 Ejecutando diagnóstico completo de Firebase...');
    
    try {
      const results = await firebaseConnectionService.runFullDiagnostic();
      
      if (results.overall) {
        setStatus('success');
        setMessage(`✅ Diagnóstico completo exitoso:
• Conexión básica: ${results.basicConnection ? '✅' : '❌'}
• Estado de red: ${results.networkStatus ? '✅' : '❌'}
• Conexión completa: ${results.fullConnection ? '✅' : '❌'}
• Documento de prueba: ${results.testDocument ? '✅' : '❌'}`);
      } else {
        setStatus('error');
        setMessage(`⚠️ Diagnóstico parcial:
• Conexión básica: ${results.basicConnection ? '✅' : '❌'}
• Estado de red: ${results.networkStatus ? '✅' : '❌'}
• Conexión completa: ${results.fullConnection ? '✅' : '❌'}
• Documento de prueba: ${results.testDocument ? '✅' : '❌'}`);
      }
    } catch (error) {
      setStatus('error');
      setMessage(`❌ Error durante el diagnóstico: ${error.message}`);
    }
  };

  const testAppointmentCreation = async () => {
    try {
      setStatus('testing');
      setMessage('📅 Probando creación de cita en Firestore...');

      const appointmentData = {
        employeeNumber: 'TEST001',
        employeeName: 'Empleado de Prueba',
        date: new Date().toISOString().split('T')[0],
        time: '10:00',
        service: 'Entrenamiento de Prueba',
        status: 'active',
        notes: 'Cita de prueba para verificar Firebase',
        createdAt: new Date().toISOString(),
        isGlobal: true
      };

      const docRef = await firestoreAppointmentService.createGlobalAppointment(appointmentData);
      
      setMessage(`✅ Cita creada en Firestore! ID: ${docRef.id}`);
      setStatus('success');

    } catch (error) {
      console.error('❌ Error al crear cita:', error);
      setMessage(`❌ Error: ${error.message}`);
      setStatus('error');
    }
  };

  const clearTestData = async () => {
    try {
      setStatus('testing');
      setMessage('🧹 Limpiando datos de prueba...');

      const deletedCount = await firebaseConnectionService.cleanupTestDocuments();
      setMessage(`✅ ${deletedCount} documentos de prueba eliminados`);
      setStatus('success');

    } catch (error) {
      console.error('❌ Error al limpiar:', error);
      setMessage(`❌ Error: ${error.message}`);
      setStatus('error');
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">
        🔥 Prueba de Conexión Firebase
      </h1>

      <div className="space-y-4 mb-6">
        <button
          onClick={testFirebaseConnection}
          disabled={status === 'testing'}
          className="w-full px-4 py-2 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white rounded-md font-medium"
        >
          {status === 'testing' ? 'Probando...' : '🧪 Probar Conexión Firebase'}
        </button>

        <button
          onClick={testAppointmentCreation}
          disabled={status === 'testing'}
          className="w-full px-4 py-2 bg-green-500 hover:bg-green-600 disabled:bg-gray-400 text-white rounded-md font-medium"
        >
          {status === 'testing' ? 'Probando...' : '📅 Crear Cita de Prueba'}
        </button>

        <button
          onClick={clearTestData}
          disabled={status === 'testing'}
          className="w-full px-4 py-2 bg-red-500 hover:bg-red-600 disabled:bg-gray-400 text-white rounded-md font-medium"
        >
          🗑️ Limpiar Datos de Prueba
        </button>
      </div>

      <div className={`p-4 rounded-lg border ${
        status === 'success' ? 'bg-green-100 border-green-400 text-green-800' :
        status === 'error' ? 'bg-red-100 border-red-400 text-red-800' :
        status === 'testing' ? 'bg-blue-100 border-blue-400 text-blue-800' :
        'bg-gray-100 border-gray-400 text-gray-800'
      }`}>
        <h3 className="font-semibold mb-2">Estado de la Prueba:</h3>
        <p>{message || 'Haz clic en un botón para comenzar las pruebas...'}</p>
      </div>

      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
        <h3 className="font-semibold text-gray-800 mb-2">📋 Información de Debug:</h3>
        <div className="text-sm text-gray-600 space-y-1">
          <p>• Servicio de conexión: ✅ Disponible</p>
          <p>• Proyecto: gymhunterapp</p>
          <p>• Colección objetivo: global_appointments</p>
          <p>• Estado actual: {status}</p>
        </div>
      </div>

      <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
        <h3 className="font-semibold text-yellow-800 mb-2">⚠️ Pasos de Verificación:</h3>
        <div className="text-sm text-yellow-700 space-y-1">
          <p>1. Asegúrate de que las reglas de Firestore permitan escritura</p>
          <p>2. Verifica que no haya errores en la consola del navegador</p>
          <p>3. Confirma que el proyecto gymhunterapp esté seleccionado</p>
          <p>4. Revisa que Firestore Database esté habilitado</p>
        </div>
      </div>
    </div>
  );
};

export default FirebaseTest;
