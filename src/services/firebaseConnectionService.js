import { getDb } from '../config/firebase';
import { 
  collection, 
  doc, 
  addDoc, 
  getDoc, 
  getDocs
} from 'firebase/firestore';

class FirebaseConnectionService {
  constructor() {
    this.isConnected = false;
    this.connectionAttempts = 0;
    this.maxRetries = 3;
  }

  // Verificar conectividad básica
  async checkBasicConnection() {
    try {
      console.log('🔍 Verificando conexión básica a Firebase...');
      
      // Primero verificar configuración del proyecto
      console.log('🔧 Verificando configuración del proyecto...');
      const expectedDomain = 'gymhunterapp.firebaseapp.com';
      
      if (window.location.hostname !== expectedDomain && !window.location.hostname.includes('localhost')) {
        console.warn('⚠️ Hostname no coincide con el proyecto Firebase:', window.location.hostname);
      }
      
      // Verificar si el proyecto está activo haciendo una llamada HTTP
      try {
        console.log('🌐 Verificando estado del proyecto Firebase...');
        const projectStatusUrl = 'https://gymhunterapp.firebaseapp.com/.well-known/__/firebase/init.json';
        
        await fetch(projectStatusUrl, {
          method: 'GET',
          mode: 'no-cors',
          cache: 'no-cache'
        });
        
        console.log('✅ Proyecto Firebase responde:', projectStatusUrl);
      } catch (statusError) {
        console.warn('⚠️ No se pudo verificar estado del proyecto:', statusError.message);
      }
      
      // Obtener instancia de Firestore
      const db = await getDb();
      
      // Intentar una operación simple con manejo de CORS
      try {
        const testDoc = doc(db, '_test_connection', 'basic_test');
        await getDoc(testDoc);
        
        this.isConnected = true;
        this.connectionAttempts = 0;
        console.log('✅ Conexión básica establecida');
        return true;
      } catch (corsError) {
        if (corsError.message.includes('CORS') || corsError.message.includes('Access-Control')) {
          console.warn('⚠️ Error de CORS detectado, intentando configuración alternativa...');
          
          // Intentar con configuración CORS alternativa
          if (window.__FIREBASE_CORS_CONFIG__) {
            console.log('🔄 Aplicando configuración CORS alternativa...');
            // Aquí podrías implementar lógica adicional para CORS
          }
          
          this.isConnected = false;
          return false;
        }
        
        // Verificar si es un error de proyecto no encontrado
        if (corsError.message.includes('project not found') || corsError.message.includes('not found')) {
          console.error('❌ Proyecto Firebase no encontrado o no accesible');
          return false;
        }
        
        throw corsError;
      }
    } catch (error) {
      console.warn('⚠️ Error de conexión básica:', error.message);
      
      // Log detallado del error
      if (error.code) {
        console.error('🔍 Código de error Firebase:', error.code);
      }
      if (error.message) {
        console.error('🔍 Mensaje de error:', error.message);
      }
      
      this.isConnected = false;
      return false;
    }
  }

  // Verificar conectividad completa
  async checkFullConnection() {
    try {
      console.log('🔍 Verificando conexión completa a Firestore...');
      
      // Obtener instancia de Firestore
      const db = await getDb();
      
      // Verificar reglas de Firestore
      console.log('🔒 Verificando reglas de Firestore...');
      
      try {
        // Intentar leer de una colección
        const testCollection = collection(db, '_test_connection');
        await getDocs(testCollection);
        
        console.log('✅ Reglas de lectura funcionando');
        
        this.isConnected = true;
        this.connectionAttempts = 0;
        console.log('✅ Conexión completa establecida');
        return true;
        
      } catch (rulesError) {
        console.warn('⚠️ Error en reglas de Firestore:', rulesError.message);
        
        // Verificar si es un error de permisos
        if (rulesError.message.includes('permission-denied') || rulesError.message.includes('Permission denied')) {
          console.error('❌ Error de permisos en Firestore - verifica las reglas');
          return false;
        }
        
        if (rulesError.message.includes('unavailable') || rulesError.message.includes('unavailable')) {
          console.error('❌ Firestore no disponible - verifica el estado del servicio');
          return false;
        }
        
        throw rulesError;
      }
      
    } catch (error) {
      console.warn('⚠️ Error de conexión completa:', error.message);
      this.isConnected = false;
      return false;
    }
  }

  // Crear documento de prueba
  async createTestDocument() {
    try {
      console.log('📝 Creando documento de prueba...');
      
      // Obtener instancia de Firestore
      const db = await getDb();
      console.log('🔍 Instancia de Firestore obtenida:', !!db);
      
      const testData = {
        timestamp: new Date(),
        test: true,
        message: 'Documento de prueba para verificar conectividad',
        environment: process.env.NODE_ENV || 'development'
      };
      
      console.log('📊 Datos de prueba preparados:', testData);
      
      // Agregar timeout para evitar que se cuelgue
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Timeout: Operación tardó más de 10 segundos')), 10000);
      });
      
      const addDocPromise = addDoc(collection(db, '_test_connection'), testData);
      
      // Competir entre timeout y operación real
      const docRef = await Promise.race([addDocPromise, timeoutPromise]);
      
      console.log('✅ Documento de prueba creado con ID:', docRef.id);
      return docRef.id;
    } catch (error) {
      console.error('❌ Error al crear documento de prueba:', error);
      
      // Log detallado del error
      if (error.code) {
        console.error('🔍 Código de error Firebase:', error.code);
      }
      if (error.message) {
        console.error('🔍 Mensaje de error:', error.message);
      }
      
      throw error;
    }
  }

  // Limpiar documentos de prueba
  async cleanupTestDocuments() {
    try {
      console.log('🧹 Limpiando documentos de prueba...');
      
      // Obtener instancia de Firestore
      const db = await getDb();
      
      const testCollection = collection(db, '_test_connection');
      const snapshot = await getDocs(testCollection);
      
      let deletedCount = 0;
      for (const doc of snapshot.docs) {
        await doc.ref.delete();
        deletedCount++;
      }
      
      console.log(`✅ ${deletedCount} documentos de prueba eliminados`);
      return deletedCount;
    } catch (error) {
      console.error('❌ Error al limpiar documentos de prueba:', error);
      throw error;
    }
  }

  // Verificar estado de la red
  async checkNetworkStatus() {
    try {
      console.log('🌐 Verificando estado de la red...');
      
      // Verificar si hay conexión a internet
      const hasInternet = navigator.onLine;
      if (!hasInternet) {
        console.warn('⚠️ No hay conexión a internet');
        return false;
      }
      
      // Verificar conectividad específica a Firebase
      try {
        // Verificar conectividad específica a Firebase
        const testUrl = 'https://firestore.googleapis.com';
        await fetch(testUrl, { 
          method: 'HEAD',
          mode: 'no-cors',
          cache: 'no-cache'
        });
        
        console.log('✅ Red de Firestore funcionando correctamente');
        return true;
        
      } catch (firebaseError) {
        console.warn('⚠️ Error específico de Firebase:', firebaseError.message);
        
        // Intentar ping a Google (alternativa)
        try {
          await fetch('https://www.google.com', { 
            method: 'HEAD',
            mode: 'no-cors',
            cache: 'no-cache'
          });
          console.log('✅ Conectividad general a Google disponible');
          return true;
        } catch (googleError) {
          console.error('❌ No hay conectividad ni a Firebase ni a Google');
          return false;
        }
      }
      
    } catch (error) {
      console.error('❌ Error al verificar estado de red:', error);
      return false;
    }
  }

  // Diagnóstico completo
  async runFullDiagnostic() {
    console.log('🔍 Iniciando diagnóstico completo de Firebase...');
    
    const results = {
      basicConnection: false,
      fullConnection: false,
      networkStatus: false,
      testDocument: false,
      overall: false
    };
    
    try {
      // Agregar timeout global para todo el diagnóstico
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Timeout: Diagnóstico completo tardó más de 30 segundos')), 30000);
      });
      
      const diagnosticPromise = (async () => {
        // 1. Verificar conexión básica
        console.log('🔄 Paso 1/4: Verificando conexión básica...');
        results.basicConnection = await this.checkBasicConnection();
        console.log('📊 Resultado conexión básica:', results.basicConnection);
        
        // 2. Verificar estado de red
        console.log('🔄 Paso 2/4: Verificando estado de red...');
        results.networkStatus = await this.checkNetworkStatus();
        console.log('📊 Resultado estado de red:', results.networkStatus);
        
        // 3. Verificar conexión completa
        console.log('🔄 Paso 3/4: Verificando conexión completa...');
        results.fullConnection = await this.checkFullConnection();
        console.log('📊 Resultado conexión completa:', results.fullConnection);
        
        // 4. Crear documento de prueba
        if (results.fullConnection) {
          console.log('🔄 Paso 4/4: Creando documento de prueba...');
          try {
            await this.createTestDocument();
            results.testDocument = true;
            console.log('📊 Resultado documento de prueba:', results.testDocument);
          } catch (error) {
            console.error('❌ Error en documento de prueba:', error);
            results.testDocument = false;
          }
        } else {
          console.log('⚠️ Saltando documento de prueba - conexión completa falló');
        }
        
        // 5. Evaluar resultado general
        results.overall = results.basicConnection && results.networkStatus && results.fullConnection && results.testDocument;
        
        console.log('📊 Resultados del diagnóstico finalizado:', results);
        return results;
      })();
      
      // Competir entre timeout y diagnóstico
      return await Promise.race([diagnosticPromise, timeoutPromise]);
      
    } catch (error) {
      console.error('❌ Error durante el diagnóstico:', error);
      
      // Log detallado del error
      if (error.message.includes('Timeout')) {
        console.error('⏰ Timeout detectado - el diagnóstico tardó demasiado');
      }
      
      return results;
    }
  }

  // Obtener estado actual
  getConnectionStatus() {
    return {
      isConnected: this.isConnected,
      connectionAttempts: this.connectionAttempts,
      maxRetries: this.maxRetries
    };
  }
}

export const firebaseConnectionService = new FirebaseConnectionService();
export default firebaseConnectionService;
