import React, { useState, useEffect } from 'react';
import { 
  checkBiometricSupport, 
  createBiometricCredential, 
  authenticateBiometric, 
  saveBiometricRegistration, 
  getBiometricRegistration, 
  clearBiometricRegistration, 
  validateEmployeeNumber 
} from '../utils/biometricUtils';

const NativeBiometricLogin = ({ onLoginSuccess, onNavigate, isDarkMode }) => {
  const [employeeNumber, setEmployeeNumber] = useState('');
  const [isBiometricSupported, setIsBiometricSupported] = useState(false);
  const [biometricDetails, setBiometricDetails] = useState({});
  const [isRegistered, setIsRegistered] = useState(false);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [step, setStep] = useState('input'); // 'input', 'biometric', 'success'

  // Verificar si el dispositivo soporta biometría
  useEffect(() => {
    checkBiometricSupportLocal();
    checkExistingRegistration();
  }, []);

  const checkBiometricSupportLocal = async () => {
    try {
      const result = await checkBiometricSupport();
      setIsBiometricSupported(result.supported);
      setBiometricDetails(result);
      console.log('🔍 Estado de biometría nativa:', result);
    } catch (error) {
      console.log('❌ Biometría nativa no disponible:', error);
      setIsBiometricSupported(false);
    }
  };

  const checkExistingRegistration = () => {
    const result = getBiometricRegistration();
    setIsRegistered(result.isRegistered);
  };

  const handleEmployeeNumberChange = (e) => {
    const value = e.target.value;
    if (/^\d{0,5}$/.test(value)) {
      setEmployeeNumber(value);
      setError('');
    }
  };

  const handleContinue = () => {
    const result = validateEmployeeNumber(employeeNumber);
    if (!result.valid) {
      setError(result.error);
      return;
    }

    // Siempre ir al paso de biometría después de validar el número
    setStep('biometric');
  };

  const handleDirectLogin = () => {
    // Login directo sin biometría
    const employeeData = {
      fullName: `Empleado ${employeeNumber}`,
      employeeNumber: employeeNumber,
      phoneNumber: 'N/A'
    };
    
    localStorage.setItem('employeeData', JSON.stringify(employeeData));
    onLoginSuccess({ employeeNumber });
  };

  const registerBiometric = async () => {
    if (!validateEmployeeNumber(employeeNumber).valid) return;
    
    setIsAuthenticating(true);
    setError('');

    try {
      console.log('🚀 Iniciando registro biométrico NATIVO...');
      const result = await createBiometricCredential(employeeNumber);
      
      if (result.success) {
        console.log('✅ Credencial nativa creada, guardando registro...');
        const saveResult = saveBiometricRegistration(employeeNumber);
        
        if (saveResult.success) {
          setIsRegistered(true);
          setSuccess('¡Biometría nativa registrada exitosamente!');
          setStep('success');
          
          // Login exitoso después de 1.5 segundos
          setTimeout(() => {
            onLoginSuccess({ employeeNumber });
          }, 1500);
        } else {
          setError('Error al guardar registro: ' + saveResult.error);
        }
      } else {
        console.log('❌ Error en creación de credencial nativa:', result);
        setError('Error al crear credencial: ' + result.error);
      }
    } catch (error) {
      console.error('❌ Error al registrar biometría nativa:', error);
      setError('Error al registrar biometría. Intenta de nuevo.');
    } finally {
      setIsAuthenticating(false);
    }
  };

  const authenticateBiometric = async () => {
    if (!isRegistered) return;
    
    setIsAuthenticating(true);
    setError('');

    try {
      console.log('🚀 Iniciando autenticación biométrica NATIVA...');
      const result = await authenticateBiometric(employeeNumber);
      
      if (result.success) {
        setSuccess('¡Autenticación nativa exitosa!');
        setStep('success');
        
        // Login exitoso después de 1 segundo
        setTimeout(() => {
          onLoginSuccess({ employeeNumber: localStorage.getItem('currentEmployee') });
        }, 1000);
      } else {
        console.log('❌ Error en autenticación nativa:', result);
        setError('Error en autenticación: ' + result.error);
      }
    } catch (error) {
      console.error('❌ Error en autenticación biométrica nativa:', error);
      setError('Error en autenticación. Intenta de nuevo.');
    } finally {
      setIsAuthenticating(false);
    }
  };

  const goBack = () => {
    setStep('input');
    setError('');
    setSuccess('');
  };

  // Renderizado del paso de entrada
  if (step === 'input') {
    return (
      <div className={`min-h-screen flex items-center justify-center p-4 ${
        isDarkMode ? 'bg-gray-900' : 'bg-gradient-to-br from-blue-50 to-purple-50'
      }`}>
        <div className={`max-w-sm w-full p-8 rounded-2xl shadow-2xl ${
          isDarkMode ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
        }`}>
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="text-5xl mb-4">🏋️</div>
            <h1 className="text-3xl font-bold mb-2">GymHunter</h1>
            <p className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
              Autenticación Biométrica Nativa
            </p>
          </div>

          {/* Estado de biometría */}
          {isBiometricSupported && (
            <div className="mb-6 p-3 bg-green-100 border border-green-300 rounded-lg">
              <div className="flex items-center">
                <span className="text-green-600 mr-2">✅</span>
                <div>
                  <p className="text-green-800 text-sm font-medium">Biometría Nativa Disponible</p>
                  <p className="text-green-600 text-xs">
                    {biometricDetails.platform === 'android' ? '🤖 Android - Face ID + Huella' : '🍎 iOS - Face ID + Touch ID'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Formulario */}
          <div className="space-y-4">
            <div>
              <label className={`block text-sm font-medium mb-2 ${
                isDarkMode ? 'text-gray-200' : 'text-gray-700'
              }`}>
                Número de Empleado (1-15,000)
              </label>
              <input
                type="number"
                value={employeeNumber}
                onChange={handleEmployeeNumberChange}
                placeholder="Ej: 10335"
                className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition ${
                  isDarkMode 
                    ? 'bg-gray-700 border-gray-600 text-white focus:ring-blue-400' 
                    : 'bg-gray-50 border-gray-300 text-gray-800 focus:ring-blue-500'
                }`}
                min="1"
                max="15000"
                autoFocus
              />
            </div>
            
            <button
              onClick={handleContinue}
              disabled={!employeeNumber || isAuthenticating}
              className={`w-full py-3 px-6 rounded-lg font-semibold transition-all duration-200 ${
                !employeeNumber || isAuthenticating
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg hover:shadow-xl transform hover:scale-105'
              }`}
            >
              Continuar con Biometría Nativa
            </button>
          </div>

          {/* Mensaje de error */}
          {error && (
            <div className="mt-4 p-3 bg-red-100 border border-red-300 rounded-lg">
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Renderizado del paso de biometría
  if (step === 'biometric') {
    return (
      <div className={`min-h-screen flex items-center justify-center p-4 ${
        isDarkMode ? 'bg-gray-900' : 'bg-gradient-to-br from-blue-50 to-purple-50'
      }`}>
        <div className={`max-w-sm w-full p-8 rounded-2xl shadow-2xl ${
          isDarkMode ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
        }`}>
          {/* Header */}
          <div className="text-center mb-8">
            <div className="text-5xl mb-4">🔐</div>
            <h2 className="text-2xl font-bold mb-2">Empleado {employeeNumber}</h2>
            <p className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
              {isRegistered ? 'Autenticación Biométrica Nativa' : 'Registro Biométrico Nativo'}
            </p>
            <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`} style={{marginTop: '8px'}}>
              {isRegistered 
                ? 'Usa Face ID o huella dactilar de tu dispositivo'
                : 'Registra tu Face ID o huella dactilar nativa'
              }
            </p>
          </div>

          {/* Estado de biometría */}
          {isBiometricSupported && (
            <div className="mb-6 p-3 bg-blue-100 border border-blue-300 rounded-lg">
              <div className="flex items-center">
                <span className="text-blue-600 mr-2">ℹ️</span>
                <div>
                  <p className="text-blue-800 text-sm font-medium">Dispositivo Compatible</p>
                  <p className="text-blue-600 text-xs">
                    {biometricDetails.platform === 'android' ? '🤖 Android - Face ID + Huella nativos' : '🍎 iOS - Face ID + Touch ID nativos'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Opciones de biometría */}
          <div className="space-y-4">
            {isRegistered ? (
              <button
                onClick={authenticateBiometric}
                disabled={isAuthenticating}
                className={`w-full py-4 px-6 rounded-lg font-semibold text-lg transition-all duration-200 ${
                  isAuthenticating
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-green-600 hover:bg-green-700 text-white shadow-lg hover:shadow-xl transform hover:scale-105'
                }`}
              >
                {isAuthenticating ? '🔄 Autenticando...' : '🔐 Autenticar con Biometría Nativa'}
              </button>
            ) : (
              <button
                onClick={registerBiometric}
                disabled={isAuthenticating}
                className={`w-full py-4 px-6 rounded-lg font-semibold text-lg transition-all duration-200 ${
                  isAuthenticating
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg hover:shadow-xl transform hover:scale-105'
                }`}
              >
                {isAuthenticating ? '🔄 Registrando...' : '📱 Registrar Biometría Nativa'}
              </button>
            )}

            <button
              onClick={handleDirectLogin}
              className="w-full py-3 px-6 rounded-lg font-medium transition-colors bg-gray-500 hover:bg-gray-600 text-white"
            >
              Acceder sin Biometría
            </button>

            <button
              onClick={goBack}
              className="w-full py-2 px-4 rounded-lg font-medium transition-colors border border-gray-300 hover:bg-gray-50 text-gray-700"
            >
              ← Volver
            </button>
          </div>

          {/* Mensajes de estado */}
          {error && (
            <div className="mt-4 p-3 bg-red-100 border border-red-300 rounded-lg">
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Renderizado del paso de éxito
  if (step === 'success') {
    return (
      <div className={`min-h-screen flex items-center justify-center p-4 ${
        isDarkMode ? 'bg-gray-900' : 'bg-gradient-to-br from-blue-50 to-purple-50'
      }`}>
        <div className={`max-w-sm w-full p-8 rounded-2xl shadow-2xl ${
          isDarkMode ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
        }`}>
          <div className="text-center">
            <div className="text-6xl mb-4">✅</div>
            <h2 className="text-2xl font-bold mb-2">¡Acceso Exitoso!</h2>
            <p className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
              {success}
            </p>
            <p className="text-xs text-gray-500 mt-2">
              Redirigiendo a la aplicación...
            </p>
          </div>
        </div>
      </div>
    );
  }

  return null;
};

export default NativeBiometricLogin;
