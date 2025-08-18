// 🔐 SERVICIO DE AUTENTICACIÓN CON SUPABASE
// Servicio de autenticación usando Supabase

import { supabase } from '../lib/supabase';
import { getRedirectUrl } from '../config/supabaseOAuthConfig';

// 👤 ESTADO DEL USUARIO
let currentUser = null;
let authListeners = [];

// 🔍 OBTENER USUARIO ACTUAL
export const getCurrentUser = () => currentUser;

// 📡 SUSCRIBIRSE A CAMBIOS DE AUTENTICACIÓN
export const onAuthStateChanged = (callback) => {
  authListeners.push(callback);
  
  // Ejecutar callback inmediatamente si hay usuario
  if (currentUser) {
    callback(currentUser);
  }
  
  // Retornar función para cancelar suscripción
  return () => {
    const index = authListeners.indexOf(callback);
    if (index > -1) {
      authListeners.splice(index, 1);
    }
  };
};

// 🔔 NOTIFICAR CAMBIOS A TODOS LOS LISTENERS
const notifyAuthChange = (user) => {
  currentUser = user;
  authListeners.forEach(callback => callback(user));
};

// 🚀 INICIAR LISTENER DE AUTENTICACIÓN
export const initializeAuth = async () => {
  try {
    // Obtener sesión actual
    const { data: { session } } = await supabase.auth.getSession();
    
    if (session?.user) {
      notifyAuthChange(session.user);
    }
    
    // Escuchar cambios de autenticación
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('🔐 Evento de autenticación:', event, session?.user?.id);
        
        if (event === 'SIGNED_IN' && session?.user) {
          notifyAuthChange(session.user);
        } else if (event === 'SIGNED_OUT') {
          notifyAuthChange(null);
        }
      }
    );
    
    // Retornar función de limpieza válida
    return () => {
      if (subscription && typeof subscription.unsubscribe === 'function') {
        subscription.unsubscribe();
      }
    };
  } catch (error) {
    console.error('❌ Error inicializando autenticación:', error);
    // Retornar función de limpieza vacía en caso de error
    return () => {};
  }
};

// 🔑 INICIAR SESIÓN CON GOOGLE
export const signInWithGoogle = async () => {
  try {
    const { data } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: getRedirectUrl()
      }
    });
    
    console.log('✅ Inicio de sesión con Google iniciado');
    return { success: true, data };
  } catch (error) {
    console.error('❌ Error iniciando sesión con Google:', error);
    return { success: false, error: error.message };
  }
};

// 📧 INICIAR SESIÓN CON EMAIL
export const signInWithEmail = async (email, password) => {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });
    
    if (error) throw error;
    
    console.log('✅ Inicio de sesión exitoso:', data.user?.id);
    return { success: true, user: data.user };
  } catch (error) {
    console.error('❌ Error iniciando sesión:', error);
    return { success: false, error: error.message };
  }
};

// 📝 REGISTRARSE CON EMAIL
export const signUpWithEmail = async (email, password) => {
  try {
    const { data } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: getRedirectUrl()
      }
    });
    
    return { success: true, user: data.user };
  } catch (error) {
    console.error('❌ Error en registro:', error);
    return { success: false, error: error.message };
  }
};

// 🚪 CERRAR SESIÓN
export const logOut = async () => {
  try {
    const { error } = await supabase.auth.signOut();
    
    if (error) throw error;
    
    console.log('✅ Sesión cerrada exitosamente');
    return { success: true };
  } catch (error) {
    console.error('❌ Error cerrando sesión:', error);
    return { success: false, error: error.message };
  }
};

// 🔐 VERIFICAR SI EL USUARIO ESTÁ AUTENTICADO
export const isAuthenticated = () => {
  return currentUser !== null;
};

// 👤 OBTENER ID DEL USUARIO
export const getUserId = () => {
  return currentUser?.id || null;
};

// 📧 OBTENER EMAIL DEL USUARIO
export const getUserEmail = () => {
  return currentUser?.email || null;
};

// 🎯 OBTENER NOMBRE DEL USUARIO
export const getUserName = () => {
  return currentUser?.user_metadata?.full_name || 
         currentUser?.user_metadata?.name || 
         currentUser?.email?.split('@')[0] || 
         'Usuario';
};
