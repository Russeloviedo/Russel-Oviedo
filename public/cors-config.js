// Configuración CORS para desarrollo local
// Este archivo ayuda a resolver problemas de CORS en desarrollo

console.log('🔧 Configuración CORS para desarrollo local cargada');

// Configurar Firebase para desarrollo local
if (window.location.hostname === 'localhost') {
  // Deshabilitar credenciales automáticas para desarrollo
  window.__FIREBASE_DISABLE_CREDENTIALS__ = true;
  
  console.log('🌐 Modo desarrollo detectado - CORS configurado');
}

// Función para verificar configuración CORS
window.checkCORSConfig = () => {
  console.log('🔍 Verificando configuración CORS...');
  console.log('• Hostname:', window.location.hostname);
  console.log('• Puerto:', window.location.port);
  console.log('• Protocolo:', window.location.protocol);
  console.log('• Credenciales deshabilitadas:', window.__FIREBASE_DISABLE_CREDENTIALS__);
};

