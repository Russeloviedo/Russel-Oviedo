// Configuración CORS para Firebase
(function() {
  'use strict';
  
  console.log('🔧 Configurando CORS para Firebase...');
  
  // Configurar Firebase para desarrollo local
  if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    console.log('🏠 Entorno de desarrollo detectado');
    window.__FIREBASE_DISABLE_CREDENTIALS__ = true;
  }
  
  // Configurar para producción
  if (window.location.hostname === 'gymhunterapp.web.app') {
    console.log('🌐 Entorno de producción detectado');
    // Configurar CORS específico para producción
    window.__FIREBASE_CORS_CONFIG__ = {
      allowCredentials: false,
      allowOrigin: 'https://gymhunterapp.web.app'
    };
  }
  
  // Interceptar solicitudes de Firebase para configurar CORS
  if (window.fetch) {
    const originalFetch = window.fetch;
    window.fetch = function(url, options = {}) {
      // Si es una solicitud a Firebase, configurar CORS
      if (url.includes('firestore.googleapis.com') || url.includes('firebaseapp.com')) {
        options.mode = 'cors';
        options.credentials = 'omit'; // No enviar credenciales automáticamente
        
        // Agregar headers CORS si no existen
        if (!options.headers) {
          options.headers = {};
        }
        
        options.headers['Content-Type'] = 'application/json';
      }
      
      return originalFetch(url, options);
    };
    console.log('✅ Fetch interceptado para configurar CORS en Firebase');
  }
  
  // Configurar XMLHttpRequest también
  if (window.XMLHttpRequest) {
    const originalOpen = window.XMLHttpRequest.prototype.open;
    window.XMLHttpRequest.prototype.open = function(method, url, ...args) {
      // Si es una solicitud a Firebase, configurar CORS
      if (url.includes('firestore.googleapis.com') || url.includes('firebaseapp.com')) {
        this.withCredentials = false; // No enviar credenciales
      }
      return originalOpen.call(this, method, url, ...args);
    };
    console.log('✅ XMLHttpRequest interceptado para configurar CORS en Firebase');
  }
  
  console.log('✅ Configuración CORS completada');
  console.log('• Credenciales deshabilitadas:', window.__FIREBASE_DISABLE_CREDENTIALS__);
  console.log('• Configuración CORS:', window.__FIREBASE_CORS_CONFIG__);
  
})();

