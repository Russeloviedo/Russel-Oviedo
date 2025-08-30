// 👤 SERVICIO DE USUARIOS CON SUPABASE
// Servicio de usuarios usando Supabase

import { supabase } from '../lib/supabase';
import { getUserId, getCurrentUser } from './supabaseAuthService';

// 📝 CREAR PERFIL DE USUARIO
export const createUserProfile = async (profileData) => {
  try {
    const currentUser = getCurrentUser();
    
    if (!currentUser) {
      throw new Error('Usuario no autenticado');
    }

    const profile = {
      id: currentUser.id,
      email: currentUser.email,
      full_name: profileData.fullName || currentUser.user_metadata?.full_name || '',
      phone: profileData.phone || '',
      birth_date: profileData.birthDate || null,
      gender: profileData.gender || '',
      height: profileData.height || null,
      weight: profileData.weight || null,
      fitness_level: profileData.fitnessLevel || 'beginner',
      goals: profileData.goals || [],
      medical_conditions: profileData.medicalConditions || [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const { data, error } = await supabase
      .from('users')
      .insert([profile])
      .select()
      .single();

    if (error) throw error;

    console.log('✅ Perfil de usuario creado:', data.id);
    return { success: true, profile: data };
  } catch (error) {
    console.error('❌ Error creando perfil:', error);
    return { success: false, error: error.message };
  }
};

// 🔍 OBTENER PERFIL DEL USUARIO
export const getUserProfile = async () => {
  try {
    const userId = getUserId();
    
    if (!userId) {
      throw new Error('Usuario no autenticado');
    }

    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) throw error;

    return { success: true, profile: data };
  } catch (error) {
    console.error('❌ Error obteniendo perfil:', error);
    return { success: false, error: error.message };
  }
};

// ✏️ ACTUALIZAR PERFIL DEL USUARIO
export const updateUserProfile = async (updates) => {
  try {
    const userId = getUserId();
    
    if (!userId) {
      throw new Error('Usuario no autenticado');
    }

    const updateData = {
      ...updates,
      updated_at: new Date().toISOString()
    };

    const { data, error } = await supabase
      .from('users')
      .update(updateData)
      .eq('id', userId)
      .select()
      .single();

    if (error) throw error;

    console.log('✅ Perfil actualizado:', data.id);
    return { success: true, profile: data };
  } catch (error) {
    console.error('❌ Error actualizando perfil:', error);
    return { success: false, error: error.message };
  }
};

// 📊 OBTENER ESTADÍSTICAS DEL USUARIO
export const getUserStats = async () => {
  try {
    const userId = getUserId();
    
    if (!userId) {
      throw new Error('Usuario no autenticado');
    }

    // Obtener perfil del usuario
    const { data: profile, error: profileError } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .single();

    if (profileError) throw profileError;

    // Obtener citas del usuario
    const { data: appointments, error: appointmentsError } = await supabase
      .from('appointments')
      .select('*')
      .eq('user_id', userId);

    if (appointmentsError) throw appointmentsError;

    const stats = {
      profile: profile,
      appointments: {
        total: appointments?.length || 0,
        confirmed: appointments?.filter(a => a.status === 'confirmed').length || 0,
        completed: appointments?.filter(a => a.status === 'completed').length || 0,
        cancelled: appointments?.filter(a => a.status === 'cancelled').length || 0
      },
      memberSince: profile?.created_at || new Date().toISOString(),
      lastActivity: profile?.updated_at || new Date().toISOString()
    };

    return { success: true, stats };
  } catch (error) {
    console.error('❌ Error obteniendo estadísticas del usuario:', error);
    return { success: false, error: error.message, stats: {} };
  }
};

// 🔐 VERIFICAR SI EL USUARIO TIENE PERFIL
export const hasUserProfile = async () => {
  try {
    const userId = getUserId();
    
    if (!userId) {
      return false;
    }

    const { data, error } = await supabase
      .from('users')
      .select('id')
      .eq('id', userId)
      .single();

    if (error) return false;

    return !!data;
  } catch (error) {
    console.error('❌ Error verificando perfil:', error);
    return false;
  }
};

// 📱 ACTUALIZAR INFORMACIÓN DE CONTACTO
export const updateContactInfo = async (contactData) => {
  try {
    const userId = getUserId();
    
    if (!userId) {
      throw new Error('Usuario no autenticado');
    }

    const updateData = {
      phone: contactData.phone || '',
      updated_at: new Date().toISOString()
    };

    const { data, error } = await supabase
      .from('users')
      .update(updateData)
      .eq('id', userId)
      .select()
      .single();

    if (error) throw error;

    console.log('✅ Información de contacto actualizada');
    return { success: true, profile: data };
  } catch (error) {
    console.error('❌ Error actualizando información de contacto:', error);
    return { success: false, error: error.message };
  }
};

// 🏃 ACTUALIZAR INFORMACIÓN FÍSICA
export const updatePhysicalInfo = async (physicalData) => {
  try {
    const userId = getUserId();
    
    if (!userId) {
      throw new Error('Usuario no autenticado');
    }

    const updateData = {
      height: physicalData.height || null,
      weight: physicalData.weight || null,
      fitness_level: physicalData.fitnessLevel || 'beginner',
      updated_at: new Date().toISOString()
    };

    const { data, error } = await supabase
      .from('users')
      .update(updateData)
      .eq('id', userId)
      .select()
      .single();

    if (error) throw error;

    console.log('✅ Información física actualizada');
    return { success: true, profile: data };
  } catch (error) {
    console.error('❌ Error actualizando información física:', error);
    return { success: false, error: error.message };
  }
};

// 🎯 ACTUALIZAR OBJETIVOS
export const updateGoals = async (goals) => {
  try {
    const userId = getUserId();
    
    if (!userId) {
      throw new Error('Usuario no autenticado');
    }

    const updateData = {
      goals: goals || [],
      updated_at: new Date().toISOString()
    };

    const { data, error } = await supabase
      .from('users')
      .update(updateData)
      .eq('id', userId)
      .select()
      .single();

    if (error) throw error;

    console.log('✅ Objetivos actualizados');
    return { success: true, profile: data };
  } catch (error) {
    console.error('❌ Error actualizando objetivos:', error);
    return { success: false, error: error.message };
  }
};
