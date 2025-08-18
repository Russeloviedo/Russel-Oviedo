// 🔧 CONFIGURACIÓN DE SUPABASE
// ⚠️ IMPORTANTE: Reemplaza estos valores con los de tu proyecto Supabase

export const supabaseConfig = {
  // 🔑 OBTENER DESDE: https://supabase.com/dashboard/project/[TU_PROYECTO]/settings/api
  url: 'https://shjofumrafjiqrgvzeih.supabase.co',
  anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNoam9mdW1yYWZqaXFyZ3Z6ZWloIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQ4NjQ4NTUsImV4cCI6MjA3MDQ0MDg1NX0.eLx3ZSYg4PYajQlf1zfxb3TSTZxScBzhuyfdZS_0-MY',
  
  // 📊 CONFIGURACIÓN DE LA BASE DE DATOS
  database: {
    // 🔍 TABLAS QUE VAMOS A CREAR
    tables: {
      users: 'users',
      appointments: 'appointments',
      employees: 'employees',
      gyms: 'gyms',
      test: 'test' // Para pruebas
    }
  }
};

// 🚨 FUNCIÓN DE VERIFICACIÓN
export const validateSupabaseConfig = () => {
  const issues = [];
  
  if (supabaseConfig.url === 'TU_URL_SUPABASE_AQUI') {
    issues.push('❌ URL de Supabase no configurada');
  }
  
  if (supabaseConfig.anonKey === 'TU_ANON_KEY_AQUI') {
    issues.push('❌ API Key de Supabase no configurada');
  }
  
  if (issues.length === 0) {
    issues.push('✅ Configuración de Supabase válida');
  }
  
  return issues;
};

// 📝 INSTRUCCIONES PARA OBTENER LAS CREDENCIALES
export const getSupabaseCredentials = () => {
  return `
🔑 PARA OBTENER TUS CREDENCIALES DE SUPABASE:

1. Ve a tu proyecto en: https://supabase.com/dashboard
2. Haz clic en "Settings" → "API"
3. Copia la "Project URL" y pégala en 'url'
4. Copia la "anon public" key y pégala en 'anonKey'
5. Guarda el archivo y reinicia la aplicación

⚠️ IMPORTANTE: Nunca compartas estas credenciales públicamente
  `;
};
