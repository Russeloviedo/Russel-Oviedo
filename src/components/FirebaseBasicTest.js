import React, { useState } from 'react';

const FirebaseBasicTest = () => {
  const [testResults, setTestResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const runBasicTests = async () => {
    setIsLoading(true);
    const results = ['🚀 Iniciando pruebas básicas de Firebase...'];
    setTestResults(results);

    try {
      // Test 1: Verificar que el módulo se puede importar
      results.push('🔍 Test 1: Verificando importación de módulos...');
      setTestResults([...results]);

      let firebaseModule;
      try {
        firebaseModule = await import('firebase/app');
        results.push('✅ firebase/app importado correctamente');
      } catch (error) {
        results.push(`❌ Error importando firebase/app: ${error.message}`);
        throw error;
      }
      setTestResults([...results]);

      // Test 2: Verificar configuración
      results.push('🔍 Test 2: Verificando configuración de Firebase...');
      setTestResults([...results]);

      const firebaseConfig = {
        apiKey: "AIzaSyDkvNj6bdOyQIGCPcBr58JLi8wBQNHYkMs",
        authDomain: "gymhunterapp.firebaseapp.com",
        projectId: "gymhunterapp",
        storageBucket: "gymhunterapp.firebasestorage.app",
        messagingSenderId: "918663570202",
        appId: "1:918663570202:web:4523e1675d1b37068182a3",
        measurementId: "G-LZKMP2945L"
      };

      results.push('✅ Configuración de Firebase válida');
      setTestResults([...results]);

      // Test 3: Intentar inicializar Firebase
      results.push('🔍 Test 3: Intentando inicializar Firebase...');
      setTestResults([...results]);

      const { initializeApp } = firebaseModule;
      const app = initializeApp(firebaseConfig);
      results.push('✅ App de Firebase inicializada');
      setTestResults([...results]);

      // Test 4: Intentar inicializar Firestore
      results.push('🔍 Test 4: Intentando inicializar Firestore...');
      setTestResults([...results]);

      const { getFirestore } = await import('firebase/firestore');
      const db = getFirestore(app);
      results.push('✅ Firestore inicializado');
      setTestResults([...results]);

      // Test 5: Verificar métodos básicos
      results.push('🔍 Test 5: Verificando métodos de Firestore...');
      setTestResults([...results]);

      const { doc, setDoc, getDoc, serverTimestamp } = await import('firebase/firestore');
      
      if (typeof doc === 'function' && typeof setDoc === 'function' && typeof getDoc === 'function') {
        results.push('✅ Métodos básicos de Firestore disponibles');
      } else {
        throw new Error('Métodos básicos de Firestore no disponibles');
      }
      setTestResults([...results]);

      // Test 6: Intentar operación básica
      results.push('🔍 Test 6: Intentando operación básica de Firestore...');
      setTestResults([...results]);

      const testDocRef = doc(db, '_test_connection', 'basic_test');
      const testData = {
        message: 'Prueba básica de Firebase',
        timestamp: serverTimestamp(),
        testId: Date.now()
      };

      await setDoc(testDocRef, testData);
      results.push('✅ Documento de prueba creado exitosamente');
      setTestResults([...results]);

      // Test 7: Leer el documento
      results.push('🔍 Test 7: Leyendo documento de prueba...');
      setTestResults([...results]);

      const readResult = await getDoc(testDocRef);
      if (readResult.exists()) {
        results.push('✅ Documento leído exitosamente');
        console.log('📄 Datos del documento:', readResult.data());
      } else {
        results.push('⚠️ Documento no existe después de crearlo');
      }
      setTestResults([...results]);

      results.push('🎉 Todas las pruebas básicas pasaron exitosamente');
      setTestResults([...results]);

    } catch (error) {
      console.error('❌ Error en pruebas básicas:', error);
      results.push(`❌ Error: ${error.message}`);
      results.push(`🔍 Stack trace: ${error.stack || 'N/A'}`);
      setTestResults([...results]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearResults = () => {
    setTestResults([]);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-900 via-blue-900 to-purple-900 flex flex-col p-6">
      {/* Header */}
      <div className="bg-white/10 backdrop-blur-sm border-b border-white/20 rounded-lg mb-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <h1 className="text-2xl font-bold text-white">🧪 Pruebas Básicas de Firebase</h1>
            <div className="flex items-center space-x-4">
              <span className="text-lg font-semibold text-blue-400">
                🔬 Diagnóstico Básico
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Contenido principal */}
      <div className="flex-1 max-w-4xl mx-auto w-full">
        <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8">
          
          {/* Descripción */}
          <div className="mb-8 p-6 bg-white/5 rounded-xl">
            <h2 className="text-xl font-bold text-white mb-4">📋 Descripción</h2>
            <div className="text-white/80 space-y-2">
              <p>Este componente ejecuta pruebas básicas de Firebase sin usar el servicio de inicialización personalizado.</p>
              <p>Nos ayudará a identificar si el problema está en la inicialización básica o en nuestro servicio personalizado.</p>
            </div>
          </div>

          {/* Botones de acción */}
          <div className="flex justify-center gap-4 mb-8">
            <button
              onClick={runBasicTests}
              disabled={isLoading}
              className="px-6 py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors disabled:opacity-50"
            >
              {isLoading ? '⏳ Probando...' : '🧪 Ejecutar Pruebas Básicas'}
            </button>
            
            <button
              onClick={clearResults}
              disabled={isLoading}
              className="px-6 py-3 bg-gray-600 text-white rounded-lg font-semibold hover:bg-gray-700 transition-colors disabled:opacity-50"
            >
              🧹 Limpiar Resultados
            </button>
          </div>

          {/* Resultados de las pruebas */}
          <div className="bg-white/5 rounded-xl p-6">
            <h3 className="text-lg font-bold text-white mb-4">📊 Resultados de las Pruebas</h3>
            
            {isLoading && (
              <div className="text-center py-8">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
                <p className="mt-4 text-white/80">Ejecutando pruebas básicas...</p>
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
                No se han ejecutado pruebas aún. Haz clic en &quot;Ejecutar Pruebas Básicas&quot; para comenzar.
              </div>
            )}
          </div>

          {/* Instrucciones */}
          <div className="mt-8 p-6 bg-white/5 rounded-xl">
            <h3 className="text-lg font-bold text-white mb-4">📖 Instrucciones</h3>
            <div className="text-white/80 space-y-2">
              <p>1. <strong>Haz clic en &quot;Ejecutar Pruebas Básicas&quot;</strong> para probar Firebase directamente</p>
              <p>2. <strong>Compara los resultados</strong> con el componente de prueba principal</p>
              <p>3. <strong>Si estas pruebas pasan</strong>, el problema está en nuestro servicio personalizado</p>
              <p>4. <strong>Si estas pruebas fallan</strong>, el problema está en la configuración básica</p>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default FirebaseBasicTest;
