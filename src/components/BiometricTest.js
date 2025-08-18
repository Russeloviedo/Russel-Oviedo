import React, { useState, useEffect } from 'react';
import { checkBiometricSupport, createBiometricCredential, authenticateBiometric } from '../utils/biometricUtils';
import { getDeviceSpecificConfig } from '../config/biometricConfig';

const BiometricTest = () => {
  const [testResults, setTestResults] = useState({});
  const [isRunning, setIsRunning] = useState(false);
  const [logs, setLogs] = useState([]);

  const addLog = (message, type = 'info') => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs(prev => [...prev, { timestamp, message, type }]);
  };

  const runBiometricTest = async () => {
    setIsRunning(true);
    setLogs([]);
    setTestResults({});

    try {
      addLog('🚀 Iniciando pruebas de biometría...', 'info');

      // 1. Verificar soporte biométrico
      addLog('📱 Verificando soporte biométrico...', 'info');
      const support = await checkBiometricSupport();
      setTestResults(prev => ({ ...prev, support }));
      addLog(`✅ Soporte biométrico: ${support.supported ? 'SÍ' : 'NO'}`, support.supported ? 'success' : 'error');
      
      if (support.supported) {
        addLog(`📱 Plataforma detectada: ${support.platform}`, 'info');
        addLog(`👆 Huella dactilar: ${support.features.fingerprint ? 'SÍ' : 'NO'}`, 'info');
        addLog(`📱 Face ID: ${support.features.faceRecognition ? 'SÍ' : 'NO'}`, 'info');
      }

      // 2. Obtener configuración del dispositivo
      addLog('⚙️ Obteniendo configuración del dispositivo...', 'info');
      const deviceConfig = getDeviceSpecificConfig();
      setTestResults(prev => ({ ...prev, deviceConfig }));
      addLog(`✅ Configuración obtenida para: ${deviceConfig.platform}`, 'success');

      // 3. Probar creación de credencial (solo simulación)
      addLog('🔐 Probando creación de credencial (simulación)...', 'info');
      try {
        const credentialResult = await createBiometricCredential('12345');
        setTestResults(prev => ({ ...prev, credentialTest: credentialResult }));
        
        if (credentialResult.success) {
          addLog('✅ Credencial creada exitosamente', 'success');
        } else {
          addLog(`❌ Error en credencial: ${credentialResult.error}`, 'error');
        }
      } catch (error) {
        addLog(`❌ Excepción en credencial: ${error.message}`, 'error');
      }

      // 4. Verificar características del navegador
      addLog('🌐 Verificando características del navegador...', 'info');
      const browserFeatures = {
        hasNavigatorCredentials: !!navigator.credentials,
        hasPublicKeyCredential: !!window.PublicKeyCredential,
        hasCrypto: !!window.crypto,
        hasMediaDevices: !!navigator.mediaDevices,
        userAgent: navigator.userAgent,
        isSecureContext: window.isSecureContext,
        protocol: window.location.protocol,
        hostname: window.location.hostname
      };
      setTestResults(prev => ({ ...prev, browserFeatures }));
      addLog(`✅ Navegador compatible: ${browserFeatures.hasNavigatorCredentials ? 'SÍ' : 'NO'}`, 'info');
      addLog(`🔒 Contexto seguro: ${browserFeatures.isSecureContext ? 'SÍ' : 'NO'}`, 'info');
      addLog(`🌐 Protocolo: ${browserFeatures.protocol}`, 'info');

      addLog('✅ Pruebas completadas', 'success');

    } catch (error) {
      addLog(`❌ Error en las pruebas: ${error.message}`, 'error');
    } finally {
      setIsRunning(false);
    }
  };

  const clearLogs = () => {
    setLogs([]);
    setTestResults({});
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h1 className="text-2xl font-bold mb-4">🧪 Pruebas de Biometría</h1>
          
          <div className="flex gap-4 mb-6">
            <button
              onClick={runBiometricTest}
              disabled={isRunning}
              className={`px-4 py-2 rounded-lg font-medium ${
                isRunning
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`}
            >
              {isRunning ? '🔄 Ejecutando...' : '🚀 Ejecutar Pruebas'}
            </button>
            
            <button
              onClick={clearLogs}
              className="px-4 py-2 rounded-lg font-medium bg-gray-500 hover:bg-gray-600 text-white"
            >
              🗑️ Limpiar Logs
            </button>
          </div>

          {/* Resultados de las pruebas */}
          {Object.keys(testResults).length > 0 && (
            <div className="mb-6">
              <h2 className="text-xl font-semibold mb-3">📊 Resultados de las Pruebas</h2>
              
              {testResults.support && (
                <div className="mb-4 p-4 bg-blue-50 rounded-lg">
                  <h3 className="font-medium mb-2">🔍 Soporte Biométrico</h3>
                  <pre className="text-sm bg-white p-2 rounded border">
                    {JSON.stringify(testResults.support, null, 2)}
                  </pre>
                </div>
              )}

              {testResults.deviceConfig && (
                <div className="mb-4 p-4 bg-green-50 rounded-lg">
                  <h3 className="font-medium mb-2">⚙️ Configuración del Dispositivo</h3>
                  <pre className="text-sm bg-white p-2 rounded border">
                    {JSON.stringify(testResults.deviceConfig, null, 2)}
                  </pre>
                </div>
              )}

              {testResults.browserFeatures && (
                <div className="mb-4 p-4 bg-yellow-50 rounded-lg">
                  <h3 className="font-medium mb-2">🌐 Características del Navegador</h3>
                  <pre className="text-sm bg-white p-2 rounded border">
                    {JSON.stringify(testResults.browserFeatures, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          )}

          {/* Logs en tiempo real */}
          <div>
            <h2 className="text-xl font-semibold mb-3">📝 Logs de Ejecución</h2>
            <div className="bg-gray-900 text-green-400 p-4 rounded-lg font-mono text-sm max-h-96 overflow-y-auto">
              {logs.length === 0 ? (
                <div className="text-gray-500">No hay logs disponibles. Ejecuta las pruebas para ver los resultados.</div>
              ) : (
                logs.map((log, index) => (
                  <div key={index} className={`mb-1 ${
                    log.type === 'error' ? 'text-red-400' :
                    log.type === 'success' ? 'text-green-400' :
                    'text-blue-400'
                  }`}>
                    <span className="text-gray-500">[{log.timestamp}]</span> {log.message}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BiometricTest;
