import React, { useState, useEffect } from 'react';

const SecurityGate = ({ onAuthenticationSuccess, isDarkMode }) => {
  const [employeeNumber, setEmployeeNumber] = useState('');
  const [error, setError] = useState('');
  const [step, setStep] = useState('gate'); // 'gate', 'biometric', 'success'
  const [isBiometricSupported, setIsBiometricSupported] = useState(false);
  const [isBiometricAvailable, setIsBiometricAvailable] = useState(false);
  const [biometricType, setBiometricType] = useState(''); // 'face', 'fingerprint', 'unknown'

  // Verificar soporte de biometría nativa
  useEffect(() => {
    const checkBiometricSupport = async () => {
      try {
        // Verificar si el navegador soporta WebAuthn
        if (window.PublicKeyCredential) {
          setIsBiometricSupported(true);
          
          // Verificar si hay autenticadores disponibles
          const available = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
          setIsBiometricAvailable(available);
          
          // Detectar tipo de biometría disponible
          if (available) {
            // Detectar si es iPhone (iOS)
            const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
            // Detectar si es Android
            const isAndroid = /Android/.test(navigator.userAgent);
            
            if (isIOS) {
              // iPhone: Face ID o Touch ID
              const hasFaceID = window.screen && window.screen.width >= 375 && window.screen.height >= 812;
              setBiometricType(hasFaceID ? 'face' : 'fingerprint');
            } else if (isAndroid) {
              // Android: Huella dactilar o reconocimiento facial
              setBiometricType('fingerprint'); // La mayoría de Android usa huella
            } else {
              setBiometricType('unknown');
            }
          }
          
          console.log('✅ WebAuthn soportado:', available);
          console.log('📱 Tipo de biometría:', biometricType);
        } else {
          console.log('❌ WebAuthn no soportado');
        }
      } catch (error) {
        console.error('❌ Error verificando soporte biométrico:', error);
      }
    };

    checkBiometricSupport();
  }, [biometricType]);

  const validateEmployeeNumber = (number) => {
    const num = parseInt(number);
    if (isNaN(num) || num < 1 || num > 15000) {
      return { valid: false, error: 'El número de empleado debe estar entre 1 y 15,000' };
    }
    return { valid: true };
  };

  const handleContinue = async () => {
    const result = validateEmployeeNumber(employeeNumber);
    if (!result.valid) {
      setError(result.error);
      return;
    }

    if (!isBiometricSupported) {
      setError('Tu navegador no soporta autenticación biométrica. Usa un navegador moderno.');
      return;
    }

    if (!isBiometricAvailable) {
      setError('No hay autenticador biométrico disponible en tu dispositivo.');
      return;
    }

    // Proceder a autenticación biométrica nativa
    setStep('biometric');
    await handleNativeBiometricAuthentication();
  };

  const handleNativeBiometricAuthentication = async () => {
    try {
      console.log('🔐 Iniciando autenticación biométrica nativa...');
      
      // Generar challenge aleatorio
      const challenge = new Uint8Array(32);
      crypto.getRandomValues(challenge);

      // Crear opciones para activar biometría nativa
      const publicKeyOptions = {
        challenge: challenge,
        rpId: window.location.hostname,
        userVerification: 'required', // Esto activa Face ID/Touch ID/Huella
        timeout: 60000,
        authenticatorSelection: {
          authenticatorAttachment: 'platform', // Usa autenticador del dispositivo
          userVerification: 'required'
        }
      };

      console.log('📱 Solicitando autenticación biométrica nativa...');
      
      // Solicitar autenticación biométrica nativa
      const credential = await navigator.credentials.get({
        publicKey: publicKeyOptions
      });

      if (credential) {
        console.log('✅ Autenticación biométrica nativa exitosa');
        setStep('success');
        
        // Crear datos del empleado
        const employeeData = {
          id: employeeNumber,
          employeeNumber: employeeNumber,
          fullName: `Empleado ${employeeNumber}`,
          timestamp: new Date().toISOString(),
          biometricVerified: true,
          biometricType: biometricType
        };
        
        // Simular delay para mostrar éxito
        setTimeout(() => {
          onAuthenticationSuccess(employeeData);
        }, 2000);
      }
    } catch (error) {
      console.error('❌ Error en autenticación biométrica nativa:', error);
      
      if (error.name === 'NotAllowedError') {
        setError('Autenticación biométrica cancelada por el usuario');
      } else if (error.name === 'NotSupportedError') {
        setError('Tu dispositivo no soporta este tipo de autenticación');
      } else if (error.name === 'SecurityError') {
        setError('Error de seguridad en la autenticación');
      } else if (error.name === 'InvalidStateError') {
        setError('No hay credenciales biométricas registradas. Usa la configuración del sistema.');
      } else {
        setError('Error en la autenticación biométrica: ' + error.message);
      }
      
      setStep('gate');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleContinue();
    }
  };

  // Pantalla de éxito
  if (step === 'success') {
    return (
      <div className={`min-h-screen flex items-center justify-center ${isDarkMode ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-900'}`}>
        <div className="text-center">
          <div className="text-6xl mb-4">✅</div>
          <h2 className="text-2xl font-bold mb-2">¡Autenticación Biométrica Exitosa!</h2>
          <p className="text-lg mb-4">
            {biometricType === 'face' && 'Face ID verificado correctamente'}
            {biometricType === 'fingerprint' && 'Huella dactilar verificada correctamente'}
            {biometricType === 'unknown' && 'Biometría verificada correctamente'}
          </p>
          <p className="text-lg">Redirigiendo a la aplicación...</p>
          <div className="mt-4">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
          </div>
        </div>
      </div>
    );
  }

  // Pantalla de autenticación biométrica
  if (step === 'biometric') {
    return (
      <div className={`min-h-screen flex items-center justify-center ${isDarkMode ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-900'}`}>
        <div className="max-w-md w-full mx-4 text-center">
          <div className="text-8xl mb-6">
            {biometricType === 'face' && '📱'}
            {biometricType === 'fingerprint' && '👆'}
            {biometricType === 'unknown' && '🔐'}
          </div>
          <h2 className="text-2xl font-bold mb-4">
            {biometricType === 'face' && 'Verificación Face ID'}
            {biometricType === 'fingerprint' && 'Verificación de Huella'}
            {biometricType === 'unknown' && 'Verificación Biométrica'}
          </h2>
          <p className="text-lg mb-6">
            {biometricType === 'face' && 'Mira directamente a tu iPhone para Face ID'}
            {biometricType === 'fingerprint' && 'Coloca tu dedo en el sensor de huella'}
            {biometricType === 'unknown' && 'Completa la verificación biométrica'}
          </p>
          
          <div className="mb-6">
            <div className="animate-pulse text-6xl">
              {biometricType === 'face' && '📱'}
              {biometricType === 'fingerprint' && '👆'}
              {biometricType === 'unknown' && '🔐'}
            </div>
          </div>
          
          <p className="text-sm opacity-70 mb-4">
            Empleado: {employeeNumber}
          </p>
          
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          
          <p className="text-sm opacity-60 mb-4">
            {biometricType === 'face' && 'Esperando verificación Face ID...'}
            {biometricType === 'fingerprint' && 'Esperando verificación de huella...'}
            {biometricType === 'unknown' && 'Esperando verificación biométrica...'}
          </p>
          
          <button
            onClick={() => setStep('gate')}
            className="mt-6 px-4 py-2 text-sm bg-gray-500 text-white rounded-lg hover:bg-gray-600"
          >
            Cancelar
          </button>
        </div>
      </div>
    );
  }

  // Pantalla principal del SecurityGate
  return (
    <div className={`min-h-screen flex items-center justify-center ${isDarkMode ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-900'}`}>
      <div className="max-w-md w-full mx-4">
        {/* Logo y Título */}
        <div className="text-center mb-8">
          <div className="text-8xl mb-4">🏢</div>
          <h1 className="text-3xl font-bold mb-2">Portería de Seguridad</h1>
          <p className="text-lg opacity-80">GymHunter Wellness Center</p>
          <p className="text-sm opacity-60 mt-2">Autenticación Biométrica Nativa</p>
        </div>

        {/* Formulario de Acceso */}
        <div className={`p-8 rounded-2xl shadow-2xl backdrop-blur-sm ${isDarkMode ? 'bg-gray-800/80 border border-gray-700' : 'bg-white/80 border border-gray-200'}`}>
          <div className="mb-6">
            <label className="block text-sm font-medium mb-2">
              Número de Empleado
            </label>
            <input
              type="number"
              value={employeeNumber}
              onChange={(e) => setEmployeeNumber(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ingrese su número (1-15,000)"
              className={`w-full px-4 py-3 rounded-lg border-2 transition-all duration-300 focus:outline-none focus:ring-4 ${
                isDarkMode 
                  ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-blue-400 focus:ring-blue-400/20' 
                  : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:border-blue-500 focus:ring-blue-500/20'
              }`}
            />
          </div>

          {/* Estado de soporte biométrico */}
          <div className="mb-4 p-3 rounded-lg text-sm">
            {isBiometricSupported ? (
              isBiometricAvailable ? (
                <div className="bg-green-500/10 border border-green-500/20 text-green-600">
                  ✅ {biometricType === 'face' && 'Face ID disponible'}
                  {biometricType === 'fingerprint' && 'Huella dactilar disponible'}
                  {biometricType === 'unknown' && 'Autenticación biométrica disponible'}
                </div>
              ) : (
                <div className="bg-yellow-500/10 border border-yellow-500/20 text-yellow-600">
                  ⚠️ No hay autenticador biométrico disponible
                </div>
              )
            ) : (
              <div className="bg-red-500/10 border border-red-500/20 text-red-600">
                ❌ Navegador no soporta autenticación biométrica
              </div>
            )}
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-600 text-sm">
              {error}
            </div>
          )}

          <button
            onClick={handleContinue}
            disabled={!employeeNumber.trim() || !isBiometricSupported || !isBiometricAvailable}
            className={`w-full py-3 px-6 rounded-lg font-semibold text-lg transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed ${
              isDarkMode 
                ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-600/25' 
                : 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-600/25'
            }`}
          >
            {biometricType === 'face' && '📱 Verificar con Face ID'}
            {biometricType === 'fingerprint' && '👆 Verificar con Huella'}
            {biometricType === 'unknown' && '🔐 Verificar con Biometría'}
          </button>

          <div className="mt-6 text-center text-sm opacity-70">
            <p>Ingrese su número de empleado para continuar</p>
            <p className="mt-1">Se requerirá verificación biométrica nativa</p>
            <p className="mt-1">
              {biometricType === 'face' && 'Face ID en iPhone, reconocimiento facial en Android'}
              {biometricType === 'fingerprint' && 'Touch ID en iPhone, huella dactilar en Android'}
              {biometricType === 'unknown' && 'Biometría nativa del dispositivo'}
            </p>
          </div>
        </div>

        {/* Información de Seguridad */}
        <div className="mt-8 text-center text-sm opacity-60">
          <p>🔒 Acceso Restringido - Solo Personal Autorizado</p>
          <p className="mt-1">
            {biometricType === 'face' && '📱 Verificación Face ID Obligatoria'}
            {biometricType === 'fingerprint' && '👆 Verificación de Huella Obligatoria'}
            {biometricType === 'unknown' && '🔐 Verificación Biométrica Obligatoria'}
          </p>
          <p className="mt-1">⏰ Horario: 24/7 - Monitoreo Continuo</p>
        </div>
      </div>
    </div>
  );
};

export default SecurityGate;
