// 🔄 SERVICIO DE MIGRACIÓN AUTOMÁTICA
// Migra automáticamente datos de localStorage a Supabase

import { supabase } from '../lib/supabase';
import { createUserProfile, getUserProfile } from './supabaseUserService';
import { createAppointment } from './supabaseAppointmentService';
import { getCurrentUser } from './supabaseAuthService';

// 📊 MIGRAR DATOS DEL USUARIO
export const migrateUserData = async (localUserData) => {
  try {
    if (!localUserData) {
      console.log('ℹ️ No hay datos de usuario para migrar');
      return { success: false, message: 'No hay datos para migrar' };
    }

    const currentUser = getCurrentUser();
    if (!currentUser) {
      console.log('ℹ️ Usuario no autenticado, no se puede migrar');
      return { success: false, message: 'Usuario no autenticado' };
    }

    // Verificar si ya existe el perfil
    const existingProfile = await getUserProfile();
    if (existingProfile.success && existingProfile.profile) {
      console.log('ℹ️ El perfil ya existe, no es necesario migrar');
      return { success: true, message: 'Perfil ya existe', profile: existingProfile.profile };
    }

    // Preparar datos para migración
    const profileData = {
      fullName: `${localUserData.firstName || ''} ${localUserData.lastName || ''}`.trim(),
      phone: localUserData.phone || '',
      birthDate: localUserData.birthDate || null,
      gender: localUserData.gender || '',
      height: localUserData.height || null,
      weight: localUserData.weight || null,
      fitnessLevel: localUserData.fitnessLevel || 'beginner',
      goals: localUserData.goals || [localUserData.goal || 'general_fitness'],
      medicalConditions: localUserData.medicalConditions || []
    };

    // Crear perfil en Supabase
    const result = await createUserProfile(profileData);
    
    if (result.success) {
      console.log('✅ Datos de usuario migrados exitosamente');
      
      // Limpiar datos del localStorage
      localStorage.removeItem(`gymUserData_${currentUser.id}`);
      
      return { 
        success: true, 
        message: 'Datos migrados exitosamente',
        profile: result.profile
      };
    } else {
      throw new Error(result.error);
    }
  } catch (error) {
    console.error('❌ Error migrando datos de usuario:', error);
    return { success: false, error: error.message };
  }
};

// 📅 MIGRAR CITAS
export const migrateAppointments = async () => {
  try {
    const currentUser = getCurrentUser();
    if (!currentUser) {
      console.log('ℹ️ Usuario no autenticado, no se pueden migrar citas');
      return { success: false, message: 'Usuario no autenticado' };
    }

    // Obtener citas del localStorage
    const localAppointments = JSON.parse(localStorage.getItem('appointments')) || [];
    
    if (localAppointments.length === 0) {
      console.log('ℹ️ No hay citas para migrar');
      return { success: true, message: 'No hay citas para migrar', count: 0 };
    }

    let migratedCount = 0;
    const errors = [];

    // Migrar cada cita
    for (const appointment of localAppointments) {
      try {
        // Solo migrar citas que tengan datos válidos
        if (appointment.date && appointment.time && appointment.employeeNumber) {
          const appointmentData = {
            date: appointment.date,
            time: appointment.time,
            service: appointment.service || 'Entrenamiento',
            notes: appointment.notes || '',
            employeeNumber: appointment.employeeNumber,
            fullName: appointment.fullName || 'Empleado'
          };

          const result = await createAppointment(appointmentData);
          
          if (result.success) {
            migratedCount++;
            console.log(`✅ Cita migrada: ${appointment.date} ${appointment.time}`);
          } else {
            errors.push(`Error migrando cita ${appointment.date} ${appointment.time}: ${result.error}`);
          }
        }
      } catch (error) {
        errors.push(`Error migrando cita: ${error.message}`);
      }
    }

    // Limpiar citas del localStorage si se migraron exitosamente
    if (migratedCount > 0 && errors.length === 0) {
      localStorage.removeItem('appointments');
      console.log(`✅ ${migratedCount} citas migradas exitosamente`);
    }

    return {
      success: true,
      message: `Migración completada: ${migratedCount} citas migradas`,
      count: migratedCount,
      errors: errors
    };
  } catch (error) {
    console.error('❌ Error migrando citas:', error);
    return { success: false, error: error.message };
  }
};

// 📊 MIGRAR ESTADÍSTICAS
export const migrateStats = async () => {
  try {
    const currentUser = getCurrentUser();
    if (!currentUser) {
      console.log('ℹ️ Usuario no autenticado, no se pueden migrar estadísticas');
      return { success: false, message: 'Usuario no autenticado' };
    }

    // Obtener estadísticas del localStorage
    const localStats = JSON.parse(localStorage.getItem('gymStats')) || {};
    
    if (Object.keys(localStats).length === 0) {
      console.log('ℹ️ No hay estadísticas para migrar');
      return { success: true, message: 'No hay estadísticas para migrar' };
    }

    // Aquí podrías migrar las estadísticas a una tabla específica en Supabase
    // Por ahora, solo las guardamos en el perfil del usuario
    const statsData = {
      stats: localStats
    };

    const result = await supabase
      .from('users')
      .update(statsData)
      .eq('id', currentUser.id)
      .select();

    if (result.error) throw result.error;

    console.log('✅ Estadísticas migradas exitosamente');
    
    // Limpiar estadísticas del localStorage
    localStorage.removeItem('gymStats');
    
    return { success: true, message: 'Estadísticas migradas exitosamente' };
  } catch (error) {
    console.error('❌ Error migrando estadísticas:', error);
    return { success: false, error: error.message };
  }
};

// 🔄 MIGRACIÓN COMPLETA
export const performFullMigration = async () => {
  try {
    console.log('🚀 Iniciando migración completa a Supabase...');
    
    const results = {
      user: null,
      appointments: null,
      stats: null
    };

    // 1. Migrar datos del usuario
    const localUserData = JSON.parse(localStorage.getItem('gymUserData'));
    
    if (localUserData) {
      console.log('📝 Migrando datos de usuario...');
      results.user = await migrateUserData(localUserData);
    }

    // 2. Migrar citas
    console.log('📅 Migrando citas...');
    results.appointments = await migrateAppointments();

    // 3. Migrar estadísticas
    console.log('📊 Migrando estadísticas...');
    results.stats = await migrateStats();

    console.log('✅ Migración completa finalizada');
    
    return {
      success: true,
      message: 'Migración completa finalizada',
      results: results
    };
  } catch (error) {
    console.error('❌ Error en migración completa:', error);
    return { success: false, error: error.message };
  }
};

// 🔍 VERIFICAR ESTADO DE MIGRACIÓN
export const checkMigrationStatus = async () => {
  try {
    const currentUser = getCurrentUser();
    if (!currentUser) {
      return { 
        needsMigration: false, 
        message: 'Usuario no autenticado' 
      };
    }

    // Verificar si existe perfil en Supabase
    const profile = await getUserProfile();
    const hasProfile = profile.success && profile.profile;

    // Verificar si hay datos en localStorage
    const hasLocalData = !!(localStorage.getItem('gymUserData') || 
                           localStorage.getItem('appointments'));

    if (hasProfile && !hasLocalData) {
      return { 
        needsMigration: false, 
        message: 'Migración ya completada' 
      };
    }

    if (hasLocalData && !hasProfile) {
      return { 
        needsMigration: true, 
        message: 'Necesita migración' 
      };
    }

    return { 
      needsMigration: false, 
      message: 'Estado indeterminado' 
    };
  } catch (error) {
    console.error('❌ Error verificando estado de migración:', error);
    return { 
      needsMigration: false, 
      error: error.message 
    };
  }
};
