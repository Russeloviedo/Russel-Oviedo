// 🔧 CLIENTE DE SUPABASE
import { createClient } from '@supabase/supabase-js';
import { supabaseConfig } from '../config/supabaseConfig';

// 🚀 CREAR CLIENTE DE SUPABASE
export const supabase = createClient(
  supabaseConfig.url,
  supabaseConfig.anonKey
);

// 🔍 FUNCIÓN DE PRUEBA DE CONEXIÓN
export const testSupabaseConnection = async () => {
  try {
    console.log('🧪 Probando conexión a Supabase...');
    
    // Intentar hacer una consulta simple
    const { data, error } = await supabase
      .from('test')
      .select('*')
      .limit(1);
    
    if (error) {
      // Si la tabla no existe, es normal en la primera vez
      if (error.code === 'PGRST116') {
        console.log('✅ Conexión exitosa - Tabla de prueba no existe aún');
        return { success: true, message: 'Conectado (tabla de prueba no existe)' };
      }
      throw error;
    }
    
    console.log('✅ Conexión exitosa a Supabase');
    return { success: true, message: 'Conectado exitosamente', data };
    
  } catch (error) {
    console.error('❌ Error conectando a Supabase:', error);
    return { 
      success: false, 
      message: error.message,
      error: error 
    };
  }
};

// 📊 FUNCIONES DE BASE DE DATOS
export const supabaseDB = {
  // 👥 USUARIOS
  users: {
    async create(userData) {
      const { data, error } = await supabase
        .from('users')
        .insert(userData)
        .select();
      
      if (error) throw error;
      return data[0];
    },
    
    async getById(id) {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', id)
        .single();
      
      if (error) throw error;
      return data;
    },
    
    async update(id, updates) {
      const { data, error } = await supabase
        .from('users')
        .update(updates)
        .eq('id', id)
        .select();
      
      if (error) throw error;
      return data[0];
    }
  },
  
  // 📅 CITAS
  appointments: {
    async create(appointmentData) {
      const { data, error } = await supabase
        .from('appointments')
        .insert(appointmentData)
        .select();
      
      if (error) throw error;
      return data[0];
    },
    
    async getAll() {
      const { data, error } = await supabase
        .from('appointments')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data;
    },
    
    async getByDate(date) {
      const { data, error } = await supabase
        .from('appointments')
        .select('*')
        .eq('date', date);
      
      if (error) throw error;
      return data;
    }
  },
  
  // 🧪 TABLA DE PRUEBA
  test: {
    async create(testData) {
      const { data, error } = await supabase
        .from('test')
        .insert(testData)
        .select();
      
      if (error) throw error;
      return data[0];
    },
    
    async getAll() {
      const { data, error } = await supabase
        .from('test')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data;
    },
    
    async deleteAll() {
      const { error } = await supabase
        .from('test')
        .delete()
        .neq('id', 0); // Eliminar todos
      
      if (error) throw error;
      return true;
    }
  }
};

// 🔐 FUNCIONES DE AUTENTICACIÓN
export const supabaseAuth = {
  async signUp(email, password) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password
    });
    
    if (error) throw error;
    return data;
  },
  
  async signIn(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });
    
    if (error) throw error;
    return data;
  },
  
  async signInWithGoogle() {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google'
    });
    
    if (error) throw error;
    return data;
  },
  
  async signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    return true;
  },
  
  async getCurrentUser() {
    const { data: { user } } = await supabase.auth.getUser();
    return user;
  },
  
  onAuthStateChange(callback) {
    return supabase.auth.onAuthStateChange(callback);
  }
};
