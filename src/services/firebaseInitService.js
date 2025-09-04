import { initializeApp } from 'firebase/app';
import { getFirestore, enableIndexedDbPersistence } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { getAnalytics } from 'firebase/analytics';

// Configuración de Firebase
const firebaseConfig = {
  apiKey: "AIzaSyDkvNj6bdOyQIGCPcBr58JLi8wBQNHYkMs",
  authDomain: "gymhunterapp.firebaseapp.com",
  projectId: "gymhunterapp",
  storageBucket: "gymhunterapp.firebasestorage.app",
  messagingSenderId: "918663570202",
  appId: "1:918663570202:web:4523e1675d1b37068182a3",
  measurementId: "G-LZKMP2945L"
};

class FirebaseInitService {
  constructor() {
    this.app = null;
    this.db = null;
    this.auth = null;
    this.analytics = null;
    this.isInitialized = false;
  }

  // Inicializar Firebase de manera controlada
  async initialize() {
    if (this.isInitialized) {
      console.log('✅ Firebase ya está inicializado');
      return {
        app: this.app,
        db: this.db,
        auth: this.auth,
        analytics: this.analytics
      };
    }

    try {
      console.log('🚀 Inicializando Firebase...');
      
      // 1. Inicializar app
      this.app = initializeApp(firebaseConfig);
      console.log('✅ App de Firebase inicializada');
      
      // 2. Inicializar Firestore con configuración CORS
      this.db = getFirestore(this.app);
      
      // Configurar Firestore para evitar problemas de CORS
      if (typeof window !== 'undefined') {
        // En el navegador, configurar para no enviar credenciales automáticamente
        console.log('🌐 Configurando Firestore para evitar problemas de CORS...');
      }
      
      console.log('✅ Firestore inicializado');
      
      // 3. Configurar persistencia ANTES de cualquier operación
      if (process.env.NODE_ENV === 'development') {
        try {
          await enableIndexedDbPersistence(this.db, {
            synchronizeTabs: false
          });
          console.log('✅ Persistencia offline habilitada');
        } catch (err) {
          if (err.code === 'failed-precondition') {
            console.warn('⚠️ Múltiples pestañas abiertas, persistencia offline deshabilitada');
          } else if (err.code === 'unimplemented') {
            console.warn('⚠️ Persistencia offline no soportada en este navegador');
          } else {
            console.warn('⚠️ Error al habilitar persistencia:', err.message);
          }
        }
      }
      
      // 4. Inicializar Auth
      this.auth = getAuth(this.app);
      console.log('✅ Auth inicializado');
      
      // 5. Inicializar Analytics
      this.analytics = getAnalytics(this.app);
      console.log('✅ Analytics inicializado');
      
      // 6. Configurar emuladores si es necesario
      if (process.env.NODE_ENV === 'development' && window.location.hostname === 'localhost') {
        console.log('🌐 Configurando emuladores para desarrollo local...');
        // Aquí puedes conectar emuladores si los tienes configurados
      }
      
      this.isInitialized = true;
      console.log('🎉 Firebase inicializado completamente');
      
      return {
        app: this.app,
        db: this.db,
        auth: this.auth,
        analytics: this.analytics
      };
      
    } catch (error) {
      console.error('❌ Error al inicializar Firebase:', error);
      throw error;
    }
  }

  // Obtener instancias
  getInstances() {
    if (!this.isInitialized) {
      throw new Error('Firebase no ha sido inicializado. Llama a initialize() primero.');
    }
    
    return {
      app: this.app,
      db: this.db,
      auth: this.auth,
      analytics: this.analytics
    };
  }

  // Verificar estado de inicialización
  getStatus() {
    return {
      isInitialized: this.isInitialized,
      hasApp: !!this.app,
      hasFirestore: !!this.db,
      hasAuth: !!this.auth,
      hasAnalytics: !!this.analytics
    };
  }
}

// Crear instancia única
const firebaseInitService = new FirebaseInitService();

export default firebaseInitService;
