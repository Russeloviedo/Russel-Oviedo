// Configuración para autenticación biométrica
// Optimizada para dispositivos Android con Face ID y huella dactilar

export const BIOMETRIC_CONFIG = {
  // Configuración general
  appName: 'GymHunter',
  appId: 'com.gymhunter.app',
  
  // Configuración de WebAuthn
  webauthn: {
    // Algoritmos soportados
    algorithms: [
      { type: 'public-key', alg: -7 },  // ES256 (ECDSA con P-256 y SHA-256)
      { type: 'public-key', alg: -257 }, // RS256 (RSASSA-PKCS1-v1_5 con SHA-256)
      { type: 'public-key', alg: -37 },  // PS256 (RSASSA-PSS con SHA-256)
    ],
    
    // Configuración del autenticador
    authenticatorSelection: {
      authenticatorAttachment: 'platform', // Solo autenticador de plataforma (dispositivo)
      userVerification: 'required',        // Requerir verificación biométrica
      requireResidentKey: false,           // No requerir clave residente
    },
    
    // Configuración de la credencial
    pubKeyCredParams: [
      {
        type: 'public-key',
        alg: -7 // ES256 (recomendado para dispositivos móviles)
      }
    ],
    
    // Timeouts
    timeout: 60000, // 60 segundos
    
    // Configuración de attestation
    attestation: 'none', // No requerir attestation para desarrollo
    
    // Configuración del usuario
    user: {
      idLength: 16, // Longitud del ID de usuario en bytes
    }
  },
  
  // Configuración específica para Android
  android: {
    // Configuración de biometría
    biometric: {
      // Tipos de biometría soportados
      types: ['fingerprint', 'face', 'iris'],
      
      // Configuración de Face ID
      faceId: {
        livenessDetection: true,    // Detección de vivacidad
        spoofingProtection: true,   // Protección contra spoofing
        timeout: 30000,             // 30 segundos para Face ID
      },
      
      // Configuración de huella dactilar
      fingerprint: {
        qualityThreshold: 0.8,      // Umbral de calidad mínimo
        timeout: 30000,             // 30 segundos para huella
        maxAttempts: 3,             // Máximo 3 intentos
      }
    },
    
    // Configuración de seguridad
    security: {
      requireStrongBiometrics: true,  // Requerir biometría fuerte
      fallbackToPassword: false,      // No permitir fallback a contraseña
      encryptionLevel: 'hardware',    // Encriptación a nivel de hardware
    }
  },
  
  // Configuración de fallbacks
  fallbacks: {
    // Si la biometría falla, qué hacer
    onBiometricFailure: 'retry',     // 'retry', 'fallback', 'block'
    maxRetries: 3,                   // Máximo 3 reintentos
    fallbackMethod: 'manual',        // 'manual', 'password', 'none'
    
    // Mensajes de error
    errorMessages: {
      notSupported: 'Tu dispositivo no soporta autenticación biométrica',
      notEnrolled: 'No tienes biometría configurada en tu dispositivo',
      lockedOut: 'Demasiados intentos fallidos. Intenta de nuevo más tarde',
      cancelled: 'Autenticación cancelada por el usuario',
      timeout: 'Tiempo de espera agotado. Intenta de nuevo',
      hardwareError: 'Error en el hardware biométrico',
      unknown: 'Error desconocido. Intenta de nuevo',
    }
  },
  
  // Configuración de desarrollo
  development: {
    // Habilitar logs detallados en desarrollo
    enableLogs: process.env.NODE_ENV === 'development',
    
    // Simular biometría en desarrollo
    simulateBiometrics: false,
    
    // Configuración de testing
    testing: {
      mockBiometricResponse: false,
      mockBiometricDelay: 1000, // 1 segundo de delay simulado
    }
  }
};

// Función para obtener la configuración según el dispositivo
export const getDeviceSpecificConfig = () => {
  const userAgent = navigator.userAgent.toLowerCase();
  const isAndroid = userAgent.includes('android');
  const isIOS = /iphone|ipad|ipod/.test(userAgent);
  
  if (isAndroid) {
    return {
      ...BIOMETRIC_CONFIG,
      platform: 'android',
      specificConfig: BIOMETRIC_CONFIG.android
    };
  } else if (isIOS) {
    return {
      ...BIOMETRIC_CONFIG,
      platform: 'ios',
      specificConfig: {
        biometric: {
          types: ['face', 'touchid'],
          faceId: {
            livenessDetection: true,
            spoofingProtection: true,
            timeout: 30000,
          },
          touchId: {
            qualityThreshold: 0.8,
            timeout: 30000,
            maxAttempts: 3,
          }
        }
      }
    };
  } else {
    return {
      ...BIOMETRIC_CONFIG,
      platform: 'desktop',
      specificConfig: {
        biometric: {
          types: ['fingerprint'],
          fingerprint: {
            qualityThreshold: 0.8,
            timeout: 30000,
            maxAttempts: 3,
          }
        }
      }
    };
  }
};

// Función para validar si la configuración es válida
export const validateBiometricConfig = (config) => {
  const required = ['appName', 'webauthn', 'fallbacks'];
  const missing = required.filter(key => !config[key]);
  
  if (missing.length > 0) {
    console.error('❌ Configuración biométrica incompleta. Faltan:', missing);
    return false;
  }
  
  return true;
};

// Función para obtener mensajes de error localizados
export const getLocalizedErrorMessage = (errorCode, language = 'es') => {
  const messages = {
    es: {
      notSupported: 'Tu dispositivo no soporta autenticación biométrica',
      notEnrolled: 'No tienes biometría configurada en tu dispositivo',
      lockedOut: 'Demasiados intentos fallidos. Intenta de nuevo más tarde',
      cancelled: 'Autenticación cancelada por el usuario',
      timeout: 'Tiempo de espera agotado. Intenta de nuevo',
      hardwareError: 'Error en el hardware biométrico',
      unknown: 'Error desconocido. Intenta de nuevo',
    },
    en: {
      notSupported: 'Your device does not support biometric authentication',
      notEnrolled: 'You do not have biometrics configured on your device',
      lockedOut: 'Too many failed attempts. Try again later',
      cancelled: 'Authentication cancelled by user',
      timeout: 'Timeout. Try again',
      hardwareError: 'Biometric hardware error',
      unknown: 'Unknown error. Try again',
    }
  };
  
  return messages[language]?.[errorCode] || messages.es[errorCode] || messages.es.unknown;
};

export default BIOMETRIC_CONFIG;
