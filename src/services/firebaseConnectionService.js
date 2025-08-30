import { getDb } from '../config/firebase';
import { 
  collection, 
  doc, 
  addDoc, 
  getDoc, 
  getDocs,
  enableNetwork,
  disableNetwork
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
      
      // Obtener instancia de Firestore
      const db = await getDb();
      
      // Intentar una operación simple
      const testDoc = doc(db, '_test_connection', 'basic_test');
      await getDoc(testDoc);
      
      this.isConnected = true;
      this.connectionAttempts = 0;
      console.log('✅ Conexión básica establecida');
      return true;
    } catch (error) {
      console.warn('⚠️ Error de conexión básica:', error.message);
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
      
      // Intentar leer de una colección
      const testCollection = collection(db, '_test_connection');
      await getDocs(testCollection);
      
      this.isConnected = true;
      this.connectionAttempts = 0;
      console.log('✅ Conexión completa establecida');
      return true;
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
      
      const testData = {
        timestamp: new Date(),
        test: true,
        message: 'Documento de prueba para verificar conectividad',
        environment: process.env.NODE_ENV || 'development'
      };
      
      const docRef = await addDoc(collection(db, '_test_connection'), testData);
      console.log('✅ Documento de prueba creado con ID:', docRef.id);
      return docRef.id;
    } catch (error) {
      console.error('❌ Error al crear documento de prueba:', error);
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
      
      // Obtener instancia de Firestore
      const db = await getDb();
      
      // Intentar habilitar/deshabilitar red para verificar estado
      await disableNetwork(db);
      await enableNetwork(db);
      
      console.log('✅ Red de Firestore funcionando correctamente');
      return true;
    } catch (error) {
      console.warn('⚠️ Problema con la red de Firestore:', error.message);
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
      // 1. Verificar conexión básica
      results.basicConnection = await this.checkBasicConnection();
      
      // 2. Verificar estado de red
      results.networkStatus = await this.checkNetworkStatus();
      
      // 3. Verificar conexión completa
      results.fullConnection = await this.checkFullConnection();
      
      // 4. Crear documento de prueba
      if (results.fullConnection) {
        await this.createTestDocument();
        results.testDocument = true;
      }
      
      // 5. Evaluar resultado general
      results.overall = results.basicConnection && results.networkStatus && results.fullConnection;
      
      console.log('📊 Resultados del diagnóstico:', results);
      return results;
      
    } catch (error) {
      console.error('❌ Error durante el diagnóstico:', error);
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
