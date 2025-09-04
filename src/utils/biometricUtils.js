import { getDeviceSpecificConfig, validateBiometricConfig, getLocalizedErrorMessage } from '../config/biometricConfig';
import { validateEmployeeCredentials } from '../data/employees';

// Función para validar número de empleado
export const validateEmployeeNumber = (employeeNumber) => {
  // Convertimos a número y validamos
  const num = Number(employeeNumber);

  if (!Number.isInteger(num) || num < 1 || num > 15000) {
    return { valid: false, error: 'El número de empleado debe ser un entero entre 1 y 15,000' };
  }

  return { valid: true, employeeNumber: num };
};

// Nueva función para validar credenciales completas del empleado
export const validateEmployeeLogin = (employeeNumber, hireDate) => {
  // Primero validamos el formato del número
  const numberValidation = validateEmployeeNumber(employeeNumber);
  if (!numberValidation.valid) {
    return numberValidation;
  }

  // Luego validamos las credenciales completas
  const credentialsValidation = validateEmployeeCredentials(employeeNumber, hireDate);
  
  if (!credentialsValidation.isValid) {
    return { 
      valid: false, 
      error: credentialsValidation.error || 'Credenciales inválidas',
      employee: null
    };
  }

  return { 
    valid: true, 
    employeeNumber: numberValidation.employeeNumber,
    employee: credentialsValidation.employee
  };
};

// Función para generar un challenge aleatorio
const generateChallenge = () => {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return array;
};

// Función para verificar soporte de biometría
export const checkBiometricSupport = async () => {
  try {
    // Verificar si WebAuthn está disponible
    if (typeof window === 'undefined' || !window.PublicKeyCredential || !navigator.credentials) {
      return { 
        supported: false, 
        error: 'WebAuthn no disponible en este entorno',
        code: 'NOT_SUPPORTED'
      };
    }

    // Obtener configuración específica del dispositivo
    const deviceConfig = getDeviceSpecificConfig();
    
    // Verificar si la configuración es válida
    if (!validateBiometricConfig(deviceConfig)) {
      return { 
        supported: false, 
        error: 'Configuración biométrica inválida',
        code: 'INVALID_CONFIG'
      };
    }

    // Verificar si el dispositivo soporta autenticadores de plataforma
    const isPlatformAuthenticatorSupported = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
    
    if (!isPlatformAuthenticatorSupported) {
      return { 
        supported: false, 
        error: 'No hay autenticador de plataforma disponible',
        code: 'NO_PLATFORM_AUTHENTICATOR'
      };
    }

    return {
      supported: true,
      platform: deviceConfig.platform,
      config: deviceConfig,
      code: 'SUPPORTED'
    };

  } catch (error) {
    console.error('❌ Error verificando soporte biométrico:', error);
    return { 
      supported: false, 
      error: error.message,
      code: error.name || 'UNKNOWN_ERROR'
    };
  }
};

// Función para crear credencial biométrica
export const createBiometricCredential = async (employeeNumber) => {
  try {
    if (typeof window === 'undefined' || !window.PublicKeyCredential || !navigator.credentials) {
      return { success: false, error: 'WebAuthn no disponible en este entorno', code: 'NOT_SUPPORTED' };
    }

    const challenge = generateChallenge();
    const deviceConfig = getDeviceSpecificConfig();
    
    const publicKeyOptions = {
      challenge: challenge,
      rp: {
        name: deviceConfig.appName,
        id: window.location.hostname || 'localhost'
      },
      user: {
        id: new Uint8Array(16),
        name: `employee_${employeeNumber}`,
        displayName: `Empleado ${employeeNumber}`
      },
      pubKeyCredParams: deviceConfig.webauthn.pubKeyCredParams,
      timeout: deviceConfig.webauthn.timeout,
      attestation: deviceConfig.webauthn.attestation,
      authenticatorSelection: deviceConfig.webauthn.authenticatorSelection
    };

    console.log('🔐 Opciones de WebAuthn:', publicKeyOptions);

    const credential = await navigator.credentials.create({
      publicKey: publicKeyOptions
    });

    return { success: true, credential };

  } catch (error) {
    console.error('❌ Error creando credencial biométrica:', error);
    
    // Manejar errores específicos
    let errorMessage = 'Error desconocido';
    let errorCode = 'UNKNOWN_ERROR';
    
    if (error.name === 'NotAllowedError') {
      errorMessage = 'Operación cancelada por el usuario';
      errorCode = 'USER_CANCELLED';
    } else if (error.name === 'NotSupportedError') {
      errorMessage = 'Tu dispositivo no soporta este tipo de autenticación';
      errorCode = 'NOT_SUPPORTED';
    } else if (error.name === 'InvalidStateError') {
      errorMessage = 'Ya existe una credencial para este usuario';
      errorCode = 'ALREADY_EXISTS';
    } else if (error.name === 'SecurityError') {
      errorMessage = 'Error de seguridad. Verifica que estés en HTTPS';
      errorCode = 'SECURITY_ERROR';
    } else if (error.name === 'AbortError') {
      errorMessage = 'Operación cancelada por timeout';
      errorCode = 'TIMEOUT';
    } else {
      errorMessage = error.message || 'Error desconocido';
      errorCode = error.name || 'UNKNOWN_ERROR';
    }
    
    return { 
      success: false, 
      error: errorMessage, 
      code: errorCode 
    };
  }
};

// Función para autenticar con biometría
export const authenticateBiometric = async () => {
  try {
    if (typeof window === 'undefined' || !window.PublicKeyCredential || !navigator.credentials) {
      return { success: false, error: 'WebAuthn no disponible en este entorno', code: 'NOT_SUPPORTED' };
    }

    const challenge = generateChallenge();
    const deviceConfig = getDeviceSpecificConfig();
    
    const publicKeyOptions = {
      challenge: challenge,
      rpId: window.location.hostname || 'localhost',
      allowCredentials: [], // Se llenará con las credenciales existentes
      userVerification: 'required',
      timeout: deviceConfig.webauthn.timeout
    };

    console.log('🔐 Opciones de autenticación WebAuthn:', publicKeyOptions);

    const assertion = await navigator.credentials.get({
      publicKey: publicKeyOptions
    });

    return { success: true, assertion };

  } catch (error) {
    console.error('❌ Error en autenticación biométrica:', error);
    
    // Manejar errores específicos
    let errorMessage = 'Error desconocido';
    let errorCode = 'UNKNOWN_ERROR';
    
    if (error.name === 'NotAllowedError') {
      errorMessage = 'Autenticación cancelada por el usuario';
      errorCode = 'USER_CANCELLED';
    } else if (error.name === 'NotSupportedError') {
      errorMessage = 'Tu dispositivo no soporta este tipo de autenticación';
      errorCode = 'NOT_SUPPORTED';
    } else if (error.name === 'InvalidStateError') {
      errorMessage = 'No hay credenciales registradas para este usuario';
      errorCode = 'NO_CREDENTIALS';
    } else if (error.name === 'SecurityError') {
      errorMessage = 'Error de seguridad. Verifica que estés en HTTPS';
      errorCode = 'SECURITY_ERROR';
    } else if (error.name === 'AbortError') {
      errorMessage = 'Autenticación cancelada por timeout';
      errorCode = 'TIMEOUT';
    } else {
      errorMessage = error.message || 'Error desconocido';
      errorCode = error.name || 'UNKNOWN_ERROR';
    }
    
    return { 
      success: false, 
      error: errorMessage, 
      code: errorCode 
    };
  }
};

// Función para guardar registro biométrico
export const saveBiometricRegistration = (employeeNumber) => {
  try {
    const registrations = JSON.parse(localStorage.getItem('biometricRegistrations') || '{}');
    registrations[employeeNumber] = {
      employeeNumber,
      registeredAt: new Date().toISOString(),
      platform: getDeviceSpecificConfig().platform
    };
    
    localStorage.setItem('biometricRegistrations', JSON.stringify(registrations));
    console.log('✅ Registro biométrico guardado para empleado:', employeeNumber);
    
    return { success: true };
  } catch (error) {
    console.error('❌ Error guardando registro biométrico:', error);
    return { success: false, error: error.message };
  }
};

// Función para obtener registro biométrico
export const getBiometricRegistration = (employeeNumber) => {
  try {
    const registrations = JSON.parse(localStorage.getItem('biometricRegistrations') || '{}');
    const registration = registrations[employeeNumber];
    
    if (registration) {
      console.log('✅ Registro biométrico encontrado para empleado:', employeeNumber);
      return { 
        isRegisteredForEmployee: true, 
        registration 
      };
    } else {
      console.log('❌ No hay registro biométrico para empleado:', employeeNumber);
      return { 
        isRegisteredForEmployee: false 
      };
    }
  } catch (error) {
    console.error('❌ Error obteniendo registro biométrico:', error);
    return { 
      isRegisteredForEmployee: false, 
      error: error.message 
    };
  }
};

// Función para limpiar registro biométrico
export const clearBiometricRegistration = (employeeNumber) => {
  try {
    let registrations = JSON.parse(localStorage.getItem('biometricRegistrations') || '{}');
    
    if (employeeNumber) {
      // Limpiar registro específico
      delete registrations[employeeNumber];
      console.log('🗑️ Registro biométrico eliminado para empleado:', employeeNumber);
    } else {
      // Limpiar todos los registros
      registrations = {};
      console.log('🗑️ Todos los registros biométricos eliminados');
    }
    
    localStorage.setItem('biometricRegistrations', JSON.stringify(registrations));
    return { success: true };
  } catch (error) {
    console.error('❌ Error limpiando registro biométrico:', error);
    return { success: false, error: error.message };
  }
};

// Función para verificar si la biometría está disponible en el dispositivo
export const checkDeviceBiometricSupport = async () => {
  try {
    const deviceConfig = getDeviceSpecificConfig();
    
    if (deviceConfig.platform === 'android') {
      // Verificar soporte de biometría en Android
      if ('credentials' in navigator && 'preventSilentAccess' in navigator.credentials) {
        return { supported: true, platform: 'android', types: ['fingerprint', 'face'] };
      }
    } else if (deviceConfig.platform === 'ios') {
      // Verificar soporte de biometría en iOS
      if ('credentials' in navigator) {
        return { supported: true, platform: 'ios', types: ['face', 'touchid'] };
      }
    }
    
    return { supported: false, platform: 'unknown' };
  } catch (error) {
    console.error('❌ Error verificando soporte de biometría del dispositivo:', error);
    return { supported: false, platform: 'unknown', error: error.message };
  }
};

// Función para obtener mensaje de error localizado
export const getBiometricErrorMessage = (errorCode, language = 'es') => {
  return getLocalizedErrorMessage(errorCode, language);
};

// Función para limpiar todas las credenciales biométricas
export const clearAllBiometricRegistrations = () => {
  try {
    localStorage.removeItem('biometricRegistrations');
    console.log('🗑️ Todos los registros biométricos eliminados');
    return { success: true };
  } catch (error) {
    console.error('❌ Error limpiando todos los registros biométricos:', error);
    return { success: false, error: error.message };
  }
};
