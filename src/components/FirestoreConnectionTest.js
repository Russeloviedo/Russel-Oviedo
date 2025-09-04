import React, { useState, useEffect } from 'react';
import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs,
  serverTimestamp 
} from 'firebase/firestore';
import { getDb } from '../config/firebase';

const FirestoreConnectionTest = () => {
  const [connectionStatus, setConnectionStatus] = useState('idle');
  const [testResults, setTestResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);


  useEffect(() => {
    // No ejecutar automáticamente, solo mostrar estado inicial
    setConnectionStatus('ready');
    setTestResults(['🚀 Componente de prueba cargado. Haz clic en "Probar Conexión" para comenzar.']);
  }, []);

  const testFirestoreConnection = async () => {
    setIsLoading(true);
    setConnectionStatus('checking');
    const results = ['🔍 Iniciando pruebas de conectividad...'];
    setTestResults(results);

    try {
      // Test 1: Verificar que getDb esté disponible
      results.push('🔍 Verificando función getDb...');
      setTestResults([...results]);
      
      if (typeof getDb !== 'function') {
        throw new Error('getDb no es una función');
      }
      results.push('✅ Función getDb disponible');
      setTestResults([...results]);

      // Test 2: Intentar obtener instancia de Firestore
      results.push('🔍 Obteniendo instancia de Firestore...');
      setTestResults([...results]);
      
      console.log('🔄 Llamando a getDb()...');
      const db = await getDb();
      console.log('📊 Resultado de getDb():', db);
      
      if (!db) {
        throw new Error('getDb() retornó null o undefined');
      }
      results.push('✅ Instancia de Firestore obtenida');
      setTestResults([...results]);

      // Test 3: Verificar métodos básicos de Firestore
      results.push('🔍 Verificando métodos de Firestore...');
      setTestResults([...results]);
      
      if (typeof doc !== 'function' || typeof setDoc !== 'function') {
        throw new Error('Métodos de Firestore no disponibles');
      }
      results.push('✅ Métodos de Firestore disponibles');
      setTestResults([...results]);

      // Test 4: Intentar escribir un documento de prueba
      results.push('📝 Intentando escribir documento de prueba...');
      setTestResults([...results]);
      
      const testDocRef = doc(db, '_test_connection', 'connection_test');
      const testData = {
        timestamp: serverTimestamp(),
        message: 'Prueba de conectividad desde la aplicación',
        testId: Date.now(),
        debugInfo: {
          userAgent: navigator.userAgent,
          timestamp: new Date().toISOString()
        }
      };
      
      console.log('📝 Escribiendo documento:', testData);
      await setDoc(testDocRef, testData);
      results.push('✅ Documento de prueba escrito exitosamente');
      setTestResults([...results]);

      // Test 5: Intentar leer el documento
      results.push('📖 Intentando leer documento de prueba...');
      setTestResults([...results]);
      
      const readResult = await getDoc(testDocRef);
      if (readResult.exists()) {
        const data = readResult.data();
        results.push('✅ Documento leído exitosamente');
        results.push(`📄 Contenido: ${JSON.stringify(data, null, 2)}`);
        console.log('📄 Datos del documento:', data);
      } else {
        results.push('⚠️ Documento no existe después de escribirlo');
      }
      setTestResults([...results]);

      // Test 6: Crear documento en global_usage_stats
      results.push('📊 Creando documento de estadísticas de prueba...');
      setTestResults([...results]);
      
      const statsDocRef = doc(db, 'global_usage_stats', 'test_week');
      const statsData = {
        weekStart: '2025-01-26',
        lastUpdated: serverTimestamp(),
        totalSessions: 1,
        uniqueUsersCount: 1,
        uniqueUsers: ['test_user'],
        sections: {
          test: {
            totalCount: 1,
            totalTimeMinutes: 5,
            lastAccess: new Date().toISOString(),
            dailyUsage: { 1: 1 },
            weeklyTrend: 1
          }
        },
        userActivity: {
          test_user: {
            lastSeen: serverTimestamp(),
            sections: ['test'],
            userData: {
              firstName: 'Usuario',
              goal: 'test'
            }
          }
        }
      };

      await setDoc(statsDocRef, statsData);
      results.push('✅ Documento de estadísticas creado exitosamente');
      setTestResults([...results]);

      // Test 7: Listar colecciones
      results.push('📚 Listando colecciones disponibles...');
      setTestResults([...results]);
      
      try {
        const collections = await getDocs(collection(db, '_test_connection'));
        results.push(`✅ Colección _test_connection accesible (${collections.size} documentos)`);
      } catch (error) {
        results.push(`❌ Error accediendo a colección: ${error.message}`);
      }
      setTestResults([...results]);

      setConnectionStatus('success');
      results.push('🎉 Todas las pruebas de conectividad pasaron exitosamente');
      setTestResults([...results]);

    } catch (error) {
      console.error('❌ Error en prueba de conectividad:', error);
      results.push(`❌ Error: ${error.message}`);
      results.push(`🔍 Código de error: ${error.code || 'N/A'}`);
      results.push(`📍 Stack trace: ${error.stack || 'N/A'}`);
      
      if (error.code === 'permission-denied') {
        results.push('🚨 Error de permisos - Verifica las reglas de Firestore');
      } else if (error.code === 'unavailable') {
        results.push('🌐 Error de conectividad - Verifica tu conexión a internet');
      } else if (error.code === 'unauthenticated') {
        results.push('🔐 Error de autenticación - Verifica la configuración de Firebase');
      }
      
      setConnectionStatus('error');
      setTestResults([...results]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearTestData = async () => {
    try {
      setIsLoading(true);
      const clearResults = ['🧹 Limpiando datos de prueba...'];
      setTestResults(prev => [...prev, ...clearResults]);
      
      const db = await getDb();
      const testDocRef = doc(db, '_test_connection', 'connection_test');
      await setDoc(testDocRef, { deleted: true, timestamp: serverTimestamp() });
      
      const statsDocRef = doc(db, 'global_usage_stats', 'test_week');
      await setDoc(statsDocRef, { deleted: true, timestamp: serverTimestamp() });
      
      clearResults.push('✅ Datos de prueba limpiados');
      setTestResults(prev => [...prev, ...clearResults]);
      
    } catch (error) {
      console.error('Error limpiando datos:', error);
      setTestResults(prev => [...prev, `❌ Error limpiando: ${error.message}`]);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = () => {
    switch (connectionStatus) {
      case 'success': return 'text-green-600';
      case 'error': return 'text-red-600';
      case 'checking': return 'text-yellow-600';
      case 'ready': return 'text-blue-600';
      default: return 'text-gray-600';
    }
  };

  const getStatusIcon = () => {
    switch (connectionStatus) {
      case 'success': return '✅';
      case 'error': return '❌';
      case 'checking': return '⏳';
      case 'ready': return '🚀';
      default: return '❓';
    }
  };

  const getStatusText = () => {
    switch (connectionStatus) {
      case 'success': return 'Conectado';
      case 'error': return 'Error de Conexión';
      case 'checking': return 'Verificando...';
      case 'ready': return 'Listo para Probar';
      default: return 'Desconocido';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 flex flex-col p-6">
      {/* Header */}
      <div className="bg-white/10 backdrop-blur-sm border-b border-white/20 rounded-lg mb-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <h1 className="text-2xl font-bold text-white">🔍 Prueba de Conectividad Firestore</h1>
            <div className="flex items-center space-x-4">
              <span className={`text-lg font-semibold ${getStatusColor()}`}>
                {getStatusIcon()} {getStatusText()}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Contenido principal */}
      <div className="flex-1 max-w-4xl mx-auto w-full">
        <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8">
          
          {/* Información del proyecto */}
          <div className="mb-8 p-6 bg-white/5 rounded-xl">
            <h2 className="text-xl font-bold text-white mb-4">📋 Información del Proyecto</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-white">
              <div>
                <strong>Proyecto ID:</strong> gymhunterapp
              </div>
              <div>
                <strong>Dominio:</strong> gymhunterapp.firebaseapp.com
              </div>
              <div>
                <strong>API Key:</strong> AIzaSyDkvNj6bdOyQIGCPcBr58JLi8wBQNHYkMs
              </div>
              <div>
                <strong>Estado:</strong> 
                <span className={`ml-2 ${getStatusColor()}`}>
                  {getStatusText()}
                </span>
              </div>
            </div>
          </div>

          {/* Botones de acción */}
          <div className="flex justify-center gap-4 mb-8">
            <button
              onClick={testFirestoreConnection}
              disabled={isLoading}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {isLoading ? '⏳ Probando...' : '🔄 Probar Conexión'}
            </button>
            
            {connectionStatus === 'success' && (
              <button
                onClick={clearTestData}
                disabled={isLoading}
                className="px-6 py-3 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition-colors disabled:opacity-50"
              >
                🧹 Limpiar Datos de Prueba
              </button>
            )}
          </div>

          {/* Resultados de las pruebas */}
          <div className="bg-white/5 rounded-xl p-6">
            <h3 className="text-lg font-bold text-white mb-4">📊 Resultados de las Pruebas</h3>
            
            {isLoading && (
              <div className="text-center py-8">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
                <p className="mt-4 text-white/80">Ejecutando pruebas de conectividad...</p>
              </div>
            )}

            {!isLoading && testResults.length > 0 && (
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {testResults.map((result, index) => (
                  <div key={index} className="text-white p-3 bg-white/10 rounded-lg text-sm font-mono">
                    {result}
                  </div>
                ))}
              </div>
            )}

            {!isLoading && testResults.length === 0 && (
              <div className="text-center py-8 text-white/60">
                No se han ejecutado pruebas aún. Haz clic en &quot;Probar Conexión&quot; para comenzar.
              </div>
            )}
          </div>

          {/* Instrucciones */}
          <div className="mt-8 p-6 bg-white/5 rounded-xl">
            <h3 className="text-lg font-bold text-white mb-4">📖 Instrucciones</h3>
            <div className="text-white/80 space-y-2">
              <p>1. <strong>Haz clic en &quot;Probar Conexión&quot;</strong> para ejecutar las pruebas paso a paso</p>
              <p>2. <strong>Verifica los resultados</strong> en la consola del navegador (F12)</p>
              <p>3. <strong>Revisa Firestore Console</strong> para ver si se crearon los documentos de prueba</p>
              <p>4. <strong>Si hay errores</strong>, comparte los mensajes de error para diagnóstico</p>
            </div>
          </div>

          {/* Enlaces útiles */}
          <div className="mt-8 p-6 bg-white/5 rounded-xl">
            <h3 className="text-lg font-bold text-white mb-4">🔗 Enlaces Útiles</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <a 
                href="https://console.firebase.google.com/project/gymhunterapp/firestore"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-400 hover:text-blue-300 underline"
              >
                🌐 Firestore Console
              </a>
              <a 
                href="https://console.firebase.google.com/project/gymhunterapp/overview"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-400 hover:text-blue-300 underline"
              >
                🏠 Firebase Console
              </a>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default FirestoreConnectionTest;
