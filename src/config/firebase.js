import firebaseInitService from '../services/firebaseInitService';

// Inicializar Firebase de manera controlada
let app, db, auth, analytics;

// Función para obtener instancias de Firebase
export const getFirebaseInstances = async () => {
  if (!app) {
    const instances = await firebaseInitService.initialize();
    app = instances.app;
    db = instances.db;
    auth = instances.auth;
    analytics = instances.analytics;
  }
  return { app, db, auth, analytics };
};

// Exportar instancias (se inicializarán automáticamente)
export const getDb = async () => {
  const instances = await getFirebaseInstances();
  return instances.db;
};

export const getAuth = async () => {
  const instances = await getFirebaseInstances();
  return instances.auth;
};

export const getAnalytics = async () => {
  const instances = await getFirebaseInstances();
  return instances.analytics;
};

export { db, auth, analytics };

// Función para verificar conectividad
export const checkConnectivity = async () => {
  try {
    // Intentar una operación simple para verificar conectividad
    const { doc, getDoc } = await import('firebase/firestore');
    const instances = await getFirebaseInstances();
    const testDoc = doc(instances.db, '_test_connection', 'test');
    await getDoc(testDoc);
    console.log('✅ Conexión a Firestore establecida correctamente');
    return true;
  } catch (error) {
    console.warn('⚠️ Sin conectividad a Firestore:', error.message);
    return false;
  }
};

// Función para habilitar/deshabilitar red
export const toggleNetwork = async (enabled) => {
  try {
    const { enableNetwork, disableNetwork } = await import('firebase/firestore');
    if (enabled) {
      await enableNetwork(db);
      console.log('✅ Red de Firestore habilitada');
    } else {
      await disableNetwork(db);
      console.log('🔄 Red de Firestore deshabilitada (modo offline)');
    }
  } catch (error) {
    console.error('❌ Error al cambiar estado de red:', error);
  }
};

export default app;
