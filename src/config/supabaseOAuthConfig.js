// 🔐 CONFIGURACIÓN DE OAUTH PARA SUPABASE
// Configuración para autenticación con Google y otros proveedores

// 🌐 URL DE REDIRECCIÓN
export const getRedirectUrl = () => {
  // En desarrollo, usar localhost
  if (process.env.NODE_ENV === 'development') {
    return 'http://localhost:3000/auth/callback';
  }
  
  // En producción, usar tu dominio
  return 'https://tu-dominio.com/auth/callback';
};

// 🔑 CONFIGURACIÓN DE GOOGLE OAUTH
export const googleOAuthConfig = {
  provider: 'google',
  options: {
    redirectTo: getRedirectUrl(),
    queryParams: {
      access_type: 'offline',
      prompt: 'consent'
    }
  }
};

// 📱 CONFIGURACIÓN DE REDIRECCIÓN MÓVIL
export const getMobileRedirectUrl = () => {
  // Para aplicaciones móviles o PWA
  return 'gymhunter://auth/callback';
};

// 🔄 CONFIGURACIÓN DE TOKENS
export const tokenConfig = {
  // Tiempo de expiración del token de acceso (en segundos)
  accessTokenExpiry: 3600, // 1 hora
  
  // Tiempo de expiración del token de refresco (en segundos)
  refreshTokenExpiry: 2592000, // 30 días
  
  // Configuración de persistencia
  persistSession: true,
  
  // Auto-refresh de tokens
  autoRefreshToken: true
};

// 📋 CONFIGURACIÓN DE PERMISOS
export const permissionsConfig = {
  // Permisos por defecto para usuarios autenticados
  defaultPermissions: [
    'read:own_profile',
    'read:own_appointments',
    'create:own_appointments',
    'update:own_appointments',
    'delete:own_appointments'
  ],
  
  // Permisos para administradores
  adminPermissions: [
    'read:all_profiles',
    'read:all_appointments',
    'create:all_appointments',
    'update:all_appointments',
    'delete:all_appointments',
    'manage:users',
    'manage:system'
  ]
};

// 🎯 CONFIGURACIÓN DE ROLES
export const rolesConfig = {
  // Roles disponibles en el sistema
  roles: {
    user: {
      name: 'Usuario',
      permissions: permissionsConfig.defaultPermissions,
      description: 'Usuario regular del gimnasio'
    },
    trainer: {
      name: 'Entrenador',
      permissions: [
        ...permissionsConfig.defaultPermissions,
        'read:client_profiles',
        'create:client_appointments',
        'update:client_appointments'
      ],
      description: 'Entrenador personal'
    },
    admin: {
      name: 'Administrador',
      permissions: permissionsConfig.adminPermissions,
      description: 'Administrador del sistema'
    }
  }
};

// 🔒 CONFIGURACIÓN DE SEGURIDAD
export const securityConfig = {
  // Configuración de contraseñas
  password: {
    minLength: 8,
    requireUppercase: true,
    requireLowercase: true,
    requireNumbers: true,
    requireSpecialChars: true
  },
  
  // Configuración de sesiones
  session: {
    maxConcurrentSessions: 3,
    sessionTimeout: 7200, // 2 horas
    rememberMe: true
  },
  
  // Configuración de intentos de login
  login: {
    maxAttempts: 5,
    lockoutDuration: 900, // 15 minutos
    requireCaptcha: true
  }
};

// 📊 CONFIGURACIÓN DE AUDITORÍA
export const auditConfig = {
  // Habilitar logging de auditoría
  enabled: true,
  
  // Eventos a registrar
  events: [
    'user_login',
    'user_logout',
    'user_registration',
    'appointment_creation',
    'appointment_update',
    'appointment_deletion',
    'profile_update',
    'permission_change'
  ],
  
  // Retención de logs (en días)
  retentionDays: 365
};

// 🚀 CONFIGURACIÓN DE DESPLIEGUE
export const deploymentConfig = {
  // Entornos disponibles
  environments: {
    development: {
      name: 'Desarrollo',
      url: 'http://localhost:3000',
      apiUrl: 'http://localhost:54321',
      debug: true
    },
    staging: {
      name: 'Staging',
      url: 'https://staging.tu-dominio.com',
      apiUrl: 'https://staging.supabase.co',
      debug: false
    },
    production: {
      name: 'Producción',
      url: 'https://tu-dominio.com',
      apiUrl: 'https://shjofumrafjiqrgvzeih.supabase.co',
      debug: false
    }
  },
  
  // Entorno actual
  current: process.env.NODE_ENV || 'development'
};

// 🔧 FUNCIÓN DE VALIDACIÓN DE CONFIGURACIÓN
export const validateOAuthConfig = () => {
  const issues = [];
  
  try {
    const redirectUrl = getRedirectUrl();
    
    if (!redirectUrl) {
      issues.push('❌ URL de redirección no configurada');
    }
    
    if (redirectUrl.includes('localhost') && deploymentConfig.current === 'production') {
      issues.push('⚠️ URL de redirección apunta a localhost en producción');
    }
    
    if (deploymentConfig.current === 'development' && !redirectUrl.includes('localhost')) {
      issues.push('⚠️ URL de redirección no apunta a localhost en desarrollo');
    }
    
  } catch (error) {
    issues.push(`❌ Error validando configuración OAuth: ${error.message}`);
  }
  
  if (issues.length === 0) {
    issues.push('✅ Configuración OAuth válida');
  }
  
  return issues;
};

// 📝 INSTRUCCIONES DE CONFIGURACIÓN
export const getOAuthSetupInstructions = () => {
  return `
🔐 CONFIGURACIÓN DE OAUTH EN SUPABASE:

1. Ve a tu proyecto en: https://supabase.com/dashboard
2. Haz clic en "Authentication" → "Providers"
3. Habilita "Google" y configura:
   - Client ID de Google Console
   - Client Secret de Google Console
   - Redirect URL: ${getRedirectUrl()}
4. En Google Console, agrega la URL de redirección
5. Guarda la configuración

🌐 CONFIGURACIÓN DE DOMINIOS:
- Agrega tu dominio en Supabase → Authentication → URL Configuration
- Configura Site URL y Redirect URLs
- Para desarrollo: http://localhost:3000
- Para producción: https://tu-dominio.com

⚠️ IMPORTANTE: Nunca compartas las claves secretas
  `;
};
