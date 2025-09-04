import React, { useState, useEffect } from 'react';
import { 
  checkBiometricSupport, 
  createBiometricCredential, 
  authenticateBiometric as authenticateBiometricApi, 
  saveBiometricRegistration, 
  getBiometricRegistration, 
  // clearBiometricRegistration, // si lo necesitas, descomenta y úsalo
  validateEmployeeLogin
} from '../utils/biometricUtils';
import SecretAppointmentsManager from './SecretAppointmentsManager';

const PureNativeBiometricLogin = ({ onLoginSuccess, isDarkMode }) => {
  const [employeeNumber, setEmployeeNumber] = useState('');
  const [hireDate, setHireDate] = useState('');
  const [isBiometricSupported, setIsBiometricSupported] = useState(false);
  const [biometricDetails, setBiometricDetails] = useState({});
  const [isRegistered, setIsRegistered] = useState(false);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [step, setStep] = useState('input'); // 'input', 'biometric', 'success'
  const [secretTapCount, setSecretTapCount] = useState(0);
  const [showSecretModal, setShowSecretModal] = useState(false);
  const [secretPassword, setSecretPassword] = useState('');
  const [secretError, setSecretError] = useState('');
  const [showSecretAppointments, setShowSecretAppointments] = useState(false);


  // Verificar soporte al montar
  useEffect(() => {
    checkBiometricSupportLocal();
  }, []);

  // Re-evaluar registro cuando cambia el número
  useEffect(() => {
    if (!employeeNumber) {
      setIsRegistered(false);
      return;
    }
    const { isRegisteredForEmployee } = getBiometricRegistration(employeeNumber);
    setIsRegistered(!!isRegisteredForEmployee);
  }, [employeeNumber]);

  const checkBiometricSupportLocal = async () => {
    try {
      const result = await checkBiometricSupport();
      setIsBiometricSupported(result.supported);
      setBiometricDetails(result);
      console.log('🔍 Estado de biometría nativa:', result);
    } catch (e) {
      console.log('❌ Biometría nativa no disponible:', e);
      setIsBiometricSupported(false);
    }
  };

  const handleEmployeeNumberChange = (e) => {
    const value = e.target.value;
    if (/^\d{0,5}$/.test(value)) {
      setEmployeeNumber(value);
      setError('');
    }
  };

  const handleContinue = () => {
    const result = validateEmployeeLogin(employeeNumber, hireDate);
    if (!result.valid) {
      setError(result.error);
      return;
    }
    setError('');
    setStep('biometric');
  };

  // Función para manejar el espacio secreto
  const handleLogoClick = () => {
    const newCount = secretTapCount + 1;
    setSecretTapCount(newCount);
    
    if (newCount === 3) {
      setShowSecretModal(true);
      setSecretTapCount(0);
    }
    
    // Reset del contador después de 3 segundos
    setTimeout(() => {
      setSecretTapCount(0);
    }, 3000);
  };

  const handleSecretPasswordSubmit = () => {
    if (secretPassword === '10335') {
      setSecretError('');
      setShowSecretModal(false);
      setSecretPassword('');
      // Mostrar el gestor de citas del espacio secreto
      setShowSecretAppointments(true);
    } else {
      setSecretError('Contraseña incorrecta');
      setSecretPassword('');
    }
  };

  const handleCloseSecretModal = () => {
    setShowSecretModal(false);
    setSecretPassword('');
    setSecretError('');
    setSecretTapCount(0);
  };

  const handleCloseSecretAppointments = () => {
    setShowSecretAppointments(false);
  };



  const registerBiometric = async () => {
    const v = validateEmployeeLogin(employeeNumber, hireDate);
    if (!v.valid) {
      setError(v.error);
      return;
    }
    setIsAuthenticating(true);
    setError('');
    setSuccess('');

    try {
      console.log('🚀 Iniciando registro biométrico (WebAuthn plataforma)...');
      const result = await createBiometricCredential(employeeNumber);
      
      if (result.success) {
        console.log('✅ Credencial creada, guardando registro...');
        const saveResult = saveBiometricRegistration(employeeNumber);
        
        if (saveResult.success) {
          setIsRegistered(true);
          setSuccess('¡Biometría registrada exitosamente!');
          setStep('success');

          setTimeout(() => {
            onLoginSuccess({ employeeNumber, employee: v.employee });
          }, 1500);
        } else {
          setError('Error al guardar registro: ' + (saveResult.error || 'Desconocido'));
        }
      } else {
        console.log('❌ Error en creación de credencial:', result);
        setError('Error al crear credencial: ' + (result.error || 'Desconocido'));
      }
    } catch (e) {
      console.error('❌ Error al registrar biometría:', e);
      setError('Error al registrar biometría. Intenta de nuevo.');
    } finally {
      setIsAuthenticating(false);
    }
  };

  // Handler local renombrado para evitar colisión con la importación
  const handleAuthenticateBiometric = async () => {
    if (!isRegistered) return;

    setIsAuthenticating(true);
    setError('');
    setSuccess('');

    try {
      console.log('🚀 Iniciando autenticación biométrica (WebAuthn plataforma)...');
      const result = await authenticateBiometricApi(employeeNumber);
      
      if (result.success) {
        setSuccess('¡Autenticación exitosa!');
        setStep('success');

        setTimeout(() => {
          const employee = validateEmployeeLogin(employeeNumber, hireDate).employee;
          onLoginSuccess({ employeeNumber, employee });
        }, 1000);
      } else {
        console.log('❌ Error en autenticación:', result);
        setError('Error en autenticación: ' + (result.error || 'Desconocido'));
      }
    } catch (e) {
      console.error('❌ Error en autenticación biométrica:', e);
      setError('Error en autenticación. Intenta de nuevo.');
    } finally {
      setIsAuthenticating(false);
    }
  };

  const goBack = () => {
    setStep('input');
    setError('');
    setSuccess('');
    setHireDate('');
  };

  // Renderizado del paso de entrada
  if (step === 'input') {
    return (
      <div className={`min-h-screen flex items-center justify-center p-4 relative overflow-hidden ${
        isDarkMode 
          ? 'bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900' 
          : 'bg-gradient-to-br from-blue-50 via-indigo-100 to-purple-50'
      }`}>
        {/* Fondo animado con partículas */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-gradient-to-r from-blue-400/20 to-purple-400/20 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-gradient-to-r from-indigo-400/20 to-pink-400/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-gradient-to-r from-yellow-400/20 to-orange-400/20 rounded-full blur-2xl animate-bounce delay-500"></div>
        </div>

        {/* Contenedor principal con glassmorphism */}
        <div className={`relative z-10 max-w-md w-full p-8 rounded-3xl backdrop-blur-xl border ${
          isDarkMode 
            ? 'bg-black/20 border-white/20 shadow-2xl shadow-purple-500/20' 
            : 'bg-white/80 border-white/30 shadow-2xl shadow-blue-500/20'
        }`}>
                     {/* Logo mejorado */}
           <div className="text-center mb-8">
             <div className="relative mb-4">
               <img 
                 src="/images/logo-ehs.png" 
                 alt="GymHunter Logo" 
                 className="w-28 h-28 mx-auto mb-3 transform hover:scale-110 transition-transform duration-300 object-contain cursor-pointer"
                 onClick={handleLogoClick}
                 title="Presiona 3 veces para acceder al espacio secreto"
               />
               <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full blur-xl opacity-30"></div>
             </div>
                         <h1 className="text-4xl font-black mb-2 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
               GymHunter
             </h1>
             <p className={`text-sm font-medium ${
               isDarkMode ? 'text-gray-200' : 'text-gray-600'
             }`}>
               Autenticación Biométrica de Dispositivo
             </p>
             <div className="w-24 h-1 bg-gradient-to-r from-blue-500 to-purple-500 mx-auto mt-2 rounded-full"></div>
          </div>

          {/* Estado de biometría mejorado */}
          {isBiometricSupported && (
            <div className={`mb-8 p-4 rounded-2xl border-2 backdrop-blur-sm ${
              isDarkMode 
                ? 'bg-green-500/10 border-green-400/30' 
                : 'bg-green-100/80 border-green-300/50'
            }`}>
              <div className="flex items-center">
                <div className="relative mr-3">
                  <span className="text-2xl">✅</span>
                  <div className="absolute inset-0 bg-green-400 rounded-full blur-sm opacity-50 animate-ping"></div>
                </div>
                <div>
                  <p className={`text-sm font-semibold ${
                    isDarkMode ? 'text-green-300' : 'text-green-800'
                  }`}>
                    Biometría disponible
                  </p>
                  <p className={`text-xs ${
                    isDarkMode ? 'text-green-400' : 'text-green-600'
                  }`}>
                    {biometricDetails.platform === 'android' ? '🤖 Android - Huella / Rostro' 
                      : biometricDetails.platform === 'ios' ? '🍎 iOS - Face ID / Touch ID' 
                      : '💻 Plataforma compatible'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Formulario mejorado */}
          <div className="space-y-6">
            <div className="relative">
              <label className={`block text-sm font-bold mb-3 ${
                isDarkMode ? 'text-gray-100' : 'text-gray-700'
              }`}>
                Número de Empleado
                <span className="text-xs font-normal text-gray-500 ml-2">(1-15,000)</span>
              </label>
              <div className="relative">
                <input
                  type="number"
                  value={employeeNumber}
                  onChange={handleEmployeeNumberChange}
                  placeholder="Ej: 10335"
                  className={`w-full px-6 py-4 text-lg border-2 rounded-2xl focus:outline-none focus:ring-4 transition-all duration-300 ${
                    isDarkMode 
                      ? 'bg-gray-800/50 border-gray-600 text-white focus:ring-purple-500/30 focus:border-purple-400' 
                      : 'bg-white/80 border-gray-300 text-gray-800 focus:ring-blue-500/30 focus:border-blue-400'
                  }`}
                  min="1"
                  max="15000"
                  autoFocus
                />
                <div className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400">
                  🔢
                </div>
              </div>
            </div>

            <div className="relative">
              <label className={`block text-sm font-bold mb-3 ${
                isDarkMode ? 'text-gray-100' : 'text-gray-700'
              }`}>
                Fecha de Ingreso
                <span className="text-xs font-normal text-gray-500 ml-2">(Selecciona la fecha de tu ingreso a la empresa)</span>
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={hireDate}
                  onChange={(e) => setHireDate(e.target.value)}
                  className={`w-full px-6 py-4 text-lg border-2 rounded-2xl focus:outline-none focus:ring-4 transition-all duration-300 ${
                    isDarkMode 
                      ? 'bg-gray-800/50 border-gray-600 text-white focus:ring-purple-500/30 focus:border-purple-400' 
                      : 'bg-white/80 border-gray-300 text-gray-800 focus:ring-blue-500/30 focus:border-blue-400'
                  }`}
                  required
                />
                <div className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400">
                  📅
                </div>
              </div>
            </div>
            
            <button
              onClick={handleContinue}
              disabled={!employeeNumber || !hireDate || isAuthenticating}
              className={`w-full py-4 px-8 rounded-2xl font-bold text-lg transition-all duration-300 transform ${
                !employeeNumber || !hireDate || isAuthenticating
                  ? 'bg-gray-400 cursor-not-allowed scale-95'
                  : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-2xl hover:shadow-blue-500/50 hover:scale-105 active:scale-95'
              }`}
            >
              {!employeeNumber || !hireDate || isAuthenticating ? (
                'Completa ambos campos'
              ) : (
                <span className="flex items-center justify-center">
                  <span className="mr-2">🚀</span>
                  Continuar con Biometría
                  <span className="ml-2">🔐</span>
                </span>
              )}
            </button>
          </div>

          {/* Mensaje de error mejorado */}
          {error && (
            <div className={`mt-6 p-4 rounded-2xl border-2 backdrop-blur-sm ${
              isDarkMode 
                ? 'bg-red-500/10 border-red-400/30' 
                : 'bg-red-100/80 border-red-300/50'
            }`}>
              <div className="flex items-center">
                <span className="text-red-500 mr-3 text-xl">⚠️</span>
                <p className={`text-sm font-medium ${
                  isDarkMode ? 'text-red-300' : 'text-red-700'
                }`}>
                  {error}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Renderizado del paso de biometría
  if (step === 'biometric') {
    return (
      <div className={`min-h-screen flex items-center justify-center p-4 relative overflow-hidden ${
        isDarkMode 
          ? 'bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900' 
          : 'bg-gradient-to-br from-blue-50 via-indigo-100 to-purple-50'
      }`}>
        {/* Fondo animado con partículas */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-gradient-to-r from-green-400/20 to-blue-400/20 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-gradient-to-r from-purple-400/20 to-pink-400/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-gradient-to-r from-yellow-400/20 to-orange-400/20 rounded-full blur-2xl animate-bounce delay-500"></div>
        </div>

        {/* Contenedor principal con glassmorphism */}
        <div className={`relative z-10 max-w-md w-full p-8 rounded-3xl backdrop-blur-xl border ${
          isDarkMode 
            ? 'bg-black/20 border-white/20 shadow-2xl shadow-purple-500/20' 
            : 'bg-white/80 border-white/30 shadow-2xl shadow-blue-500/20'
        }`}>
          {/* Header mejorado */}
          <div className="text-center mb-10">
            <div className="relative mb-6">
              <div className="text-6xl mb-3 transform hover:scale-110 transition-transform duration-300">🔐</div>
              <div className="absolute inset-0 bg-gradient-to-r from-green-400 to-blue-400 rounded-full blur-xl opacity-30 animate-pulse"></div>
            </div>
            <h2 className="text-3xl font-black mb-3 bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
              Empleado {employeeNumber}
            </h2>
            {(() => {
              const employee = validateEmployeeLogin(employeeNumber, hireDate).employee;
              return employee ? (
                <p className={`text-lg font-semibold mb-2 ${
                  isDarkMode ? 'text-gray-100' : 'text-gray-700'
                }`}>
                  {employee.name}
                </p>
              ) : null;
            })()}
            <p className={`text-lg font-semibold mb-2 ${
              isDarkMode ? 'text-gray-100' : 'text-gray-700'
            }`}>
              {isRegistered ? 'Autenticación Biométrica' : 'Registro Biométrico'}
            </p>
            <p className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-500'}`}>
              {isRegistered 
                ? 'Usa Face ID / Touch ID / Huella del dispositivo'
                : 'Registra tu biometría para acceso rápido'
              }
            </p>
            <div className="w-24 h-1 bg-gradient-to-r from-green-500 to-blue-500 mx-auto mt-3 rounded-full"></div>
          </div>

          {/* Estado de biometría mejorado */}
          {isBiometricSupported && (
            <div className={`mb-8 p-4 rounded-2xl border-2 backdrop-blur-sm ${
              isDarkMode 
                ? 'bg-blue-500/10 border-blue-400/30' 
                : 'bg-blue-100/80 border-blue-300/50'
            }`}>
              <div className="flex items-center">
                <div className="relative mr-3">
                  <span className="text-2xl">ℹ️</span>
                  <div className="absolute inset-0 bg-blue-400 rounded-full blur-sm opacity-50 animate-ping"></div>
                </div>
                <div>
                  <p className={`text-sm font-semibold ${
                    isDarkMode ? 'text-blue-300' : 'text-blue-800'
                  }`}>
                    Dispositivo compatible
                  </p>
                  <p className={`text-xs ${
                    isDarkMode ? 'text-blue-400' : 'text-blue-600'
                  }`}>
                    {biometricDetails.platform === 'android' ? '🤖 Android - Huella / Rostro' 
                      : biometricDetails.platform === 'ios' ? '🍎 iOS - Face ID / Touch ID' 
                      : '💻 Plataforma compatible'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Opciones de biometría mejoradas */}
          <div className="space-y-5">
            {isRegistered ? (
              <button
                onClick={handleAuthenticateBiometric}
                disabled={isAuthenticating}
                className={`w-full py-5 px-8 rounded-2xl font-bold text-lg transition-all duration-300 transform ${
                  isAuthenticating
                    ? 'bg-gray-400 cursor-not-allowed scale-95'
                    : 'bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white shadow-2xl hover:shadow-green-500/50 hover:scale-105 active:scale-95'
                }`}
              >
                {isAuthenticating ? (
                  <span className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white mr-3"></div>
                    Autenticando...
                  </span>
                ) : (
                  <span className="flex items-center justify-center">
                    <span className="mr-2">🔐</span>
                    Autenticar con Biometría
                    <span className="ml-2">🚀</span>
                  </span>
                )}
              </button>
            ) : (
              <button
                onClick={registerBiometric}
                disabled={isAuthenticating}
                className={`w-full py-5 px-8 rounded-2xl font-bold text-lg transition-all duration-300 transform ${
                  isAuthenticating
                    ? 'bg-gray-400 cursor-not-allowed scale-95'
                    : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-2xl hover:shadow-blue-500/50 hover:scale-105 active:scale-95'
                }`}
              >
                {isAuthenticating ? (
                  <span className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white mr-3"></div>
                    Registrando...
                  </span>
                ) : (
                  <span className="flex items-center justify-center">
                    <span className="mr-2">📱</span>
                    Registrar Biometría
                    <span className="ml-2">✨</span>
                  </span>
                )}
              </button>
            )}

                         <button
               disabled={true}
               className="w-full py-4 px-6 rounded-2xl font-semibold transition-all duration-300 bg-gray-400 cursor-not-allowed text-gray-500 shadow-lg transform scale-95"
             >
               <span className="flex items-center justify-center">
                 <span className="mr-2">⚡</span>
                 Acceder sin Biometría
                 <span className="ml-2">💨</span>
               </span>
             </button>

            <button
              onClick={goBack}
              className="w-full py-3 px-4 rounded-2xl font-medium transition-all duration-300 border-2 border-gray-300 hover:bg-gray-50 text-gray-700 transform hover:scale-105"
            >
              <span className="flex items-center justify-center">
                <span className="mr-2">←</span>
                Volver
                <span className="ml-2">↩️</span>
              </span>
            </button>
          </div>

          {/* Mensajes de estado mejorados */}
          {error && (
            <div className={`mt-6 p-4 rounded-2xl border-2 backdrop-blur-sm ${
              isDarkMode 
                ? 'bg-red-500/10 border-red-400/30' 
                : 'bg-red-100/80 border-red-300/50'
            }`}>
              <div className="flex items-center">
                <span className="text-red-500 mr-3 text-xl">⚠️</span>
                <p className={`text-sm font-medium ${
                  isDarkMode ? 'text-red-300' : 'text-red-700'
                }`}>
                  {error}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Renderizado del paso de éxito
  if (step === 'success') {
    return (
      <div className={`min-h-screen flex items-center justify-center p-4 relative overflow-hidden ${
        isDarkMode 
          ? 'bg-gradient-to-br from-slate-900 via-green-900 to-slate-900' 
          : 'bg-gradient-to-br from-green-50 via-emerald-100 to-green-50'
      }`}>
        {/* Fondo animado con partículas de éxito */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-gradient-to-r from-green-400/30 to-emerald-400/30 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-gradient-to-r from-emerald-400/30 to-teal-400/30 rounded-full blur-3xl animate-pulse delay-1000"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-gradient-to-r from-green-400/30 to-yellow-400/30 rounded-full blur-2xl animate-bounce delay-500"></div>
        </div>

        {/* Contenedor principal con glassmorphism */}
        <div className={`relative z-10 max-w-md w-full p-8 rounded-3xl backdrop-blur-xl border ${
          isDarkMode 
            ? 'bg-black/20 border-white/20 shadow-2xl shadow-green-500/20' 
            : 'bg-white/80 border-white/30 shadow-2xl shadow-green-500/20'
        }`}>
          <div className="text-center">
            {/* Icono de éxito animado */}
            <div className="relative mb-8">
              <div className="text-8xl mb-4 transform animate-bounce">✅</div>
              <div className="absolute inset-0 bg-gradient-to-r from-green-400 to-emerald-400 rounded-full blur-xl opacity-30 animate-pulse"></div>
              {/* Partículas de celebración */}
              <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                <span className="absolute text-2xl text-yellow-400 animate-bounce delay-100">✨</span>
                <span className="absolute text-2xl text-blue-400 animate-bounce delay-200" style={{left: '-20px'}}>🎉</span>
                <span className="absolute text-2xl text-purple-400 animate-bounce delay-300" style={{right: '-20px'}}>🚀</span>
              </div>
            </div>
            
            {/* Título con gradiente */}
            <h2 className="text-3xl font-black mb-4 bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
              ¡Acceso Exitoso!
            </h2>
            
            {/* Mensaje de éxito */}
            <div className={`p-4 rounded-2xl border-2 backdrop-blur-sm mb-6 ${
              isDarkMode 
                ? 'bg-green-500/10 border-green-400/30' 
                : 'bg-green-100/80 border-green-300/50'
            }`}>
              <p className={`text-lg font-semibold ${
                isDarkMode ? 'text-green-300' : 'text-green-700'
              }`}>
                {success}
              </p>
            </div>
            
            {/* Indicador de redirección */}
            <div className="flex items-center justify-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-green-500 rounded-full animate-bounce delay-100"></div>
              <div className="w-2 h-2 bg-green-500 rounded-full animate-bounce delay-200"></div>
            </div>
            
            <p className={`text-sm font-medium mt-4 ${
              isDarkMode ? 'text-gray-300' : 'text-gray-600'
            }`}>
              Redirigiendo a la aplicación...
            </p>
            
            {/* Línea decorativa */}
            <div className="w-32 h-1 bg-gradient-to-r from-green-500 to-emerald-500 mx-auto mt-4 rounded-full"></div>
          </div>
        </div>
      </div>
    );
  }

  // Modal del Espacio Secreto
  if (showSecretModal) {
    return (
      <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-3xl p-8 max-w-6xl w-full shadow-2xl border border-gray-200">
          {/* Header del modal */}
          <div className="text-center mb-6">
            <div className="text-6xl mb-4">🔐</div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">
              Espacio Secreto
            </h2>
            <p className="text-gray-600">
              Ingresa la contraseña para acceder
            </p>
          </div>

          {/* Formulario de contraseña */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Contraseña
              </label>
              <input
                type="password"
                value={secretPassword}
                onChange={(e) => setSecretPassword(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSecretPasswordSubmit()}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                placeholder="Ingresa la contraseña"
                autoFocus
              />
            </div>

            {/* Mensaje de error */}
            {secretError && (
              <div className="p-3 bg-red-100 border border-red-300 rounded-lg">
                <p className="text-red-700 text-sm font-medium">
                  {secretError}
                </p>
              </div>
            )}

            {/* Botones */}
            <div className="flex space-x-3 pt-4">
              <button
                onClick={handleSecretPasswordSubmit}
                className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 px-6 rounded-xl font-semibold hover:from-blue-700 hover:to-purple-700 transition-all transform hover:scale-105"
              >
                🔓 Acceder
              </button>
              <button
                onClick={handleCloseSecretModal}
                className="flex-1 bg-gray-200 text-gray-700 py-3 px-6 rounded-xl font-semibold hover:bg-gray-300 transition-all"
              >
                ❌ Cancelar
              </button>
            </div>
          </div>

          {/* Indicador de seguridad */}
          <div className="mt-6 text-center">
            <p className="text-xs text-gray-500">
              ⚠️ Este espacio es confidencial
            </p>
          </div>


        </div>
      </div>
    );
  }

  return (
    <>
      {/* Componente del Espacio Secreto */}
      <SecretAppointmentsManager 
        isVisible={showSecretAppointments}
        onClose={handleCloseSecretAppointments}
      />
    </>
  );
};

export default PureNativeBiometricLogin;
