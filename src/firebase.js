// Firebase core
import { initializeApp } from "firebase/app";

// Firebase servicios
import { getFirestore } from "firebase/firestore";
import { getAuth, GoogleAuthProvider, signInWithPopup, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "firebase/auth";

// Configuración del proyecto Firebase
const firebaseConfig = {
  apiKey: "AIzaSyD9PduH2vB_BWd_A7Ev_t4Upr2CIE2e1x8",
  authDomain: "gimnasiohunterapp.firebaseapp.com",
  projectId: "gimnasiohunterapp",
  storageBucket: "gimnasiohunterapp.appspot.com",
  messagingSenderId: "416283291670",
  appId: "1:416283291670:web:a6ea8b1de09d0cf0710537",
  measurementId: "G-NYFGGSFJVD"
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);

// Inicializar servicios
const db = getFirestore(app);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

// Configurar Google Auth Provider
googleProvider.setCustomParameters({
  prompt: 'select_account'
});

// Funciones de autenticación
const signInWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error) {
    console.error('Error al iniciar sesión con Google:', error);
    throw error;
  }
};

const signUpWithEmail = async (email, password) => {
  try {
    const result = await createUserWithEmailAndPassword(auth, email, password);
    return result.user;
  } catch (error) {
    console.error('Error al crear cuenta:', error);
    throw error;
  }
};

const signInWithEmail = async (email, password) => {
  try {
    const result = await signInWithEmailAndPassword(auth, email, password);
    return result.user;
  } catch (error) {
    console.error('Error al iniciar sesión:', error);
    throw error;
  }
};

const logOut = async () => {
  try {
    await signOut(auth);
  } catch (error) {
    console.error('Error al cerrar sesión:', error);
    throw error;
  }
};

// Función wrapper para onAuthStateChanged
const onAuthStateChangedWrapper = (callback) => {
  return onAuthStateChanged(auth, callback);
};

// Exportar todo
export { 
  db, 
  auth, 
  googleProvider,
  signInWithGoogle,
  signUpWithEmail,
  signInWithEmail,
  logOut,
  onAuthStateChangedWrapper as onAuthStateChanged
}; 