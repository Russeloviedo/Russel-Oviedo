// 🔄 COMPONENTE DE MIGRACIÓN AUTOMÁTICA
// Se ejecuta automáticamente para migrar datos a Supabase

import React, { useState, useEffect, useCallback } from 'react';
import { checkMigrationStatus, performFullMigration } from '../services/migrationService';
import { getCurrentUser } from '../services/supabaseAuthService';

const AutoMigration = ({ onMigrationComplete }) => {
  const [migrationStatus, setMigrationStatus] = useState('checking'); // 'checking', 'needed', 'in-progress', 'completed', 'error'
  const [migrationProgress, setMigrationProgress] = useState('');
  const [migrationResults, setMigrationResults] = useState(null);
  const [error, setError] = useState('');

  const checkMigrationStatusAndExecute = useCallback(async () => {
    try {
      setMigrationStatus('checking');
      setMigrationProgress('Verificando estado de migración...');

      const status = await checkMigrationStatus();
      
      if (status.needsMigration) {
        setMigrationStatus('needed');
        setMigrationProgress('Se detectaron datos que necesitan migración');
        
        // Ejecutar migración automáticamente después de un breve delay
        setTimeout(() => {
          executeMigration();
        }, 2000);
      } else {
        setMigrationStatus('completed');
        setMigrationProgress(status.message);
        
        if (onMigrationComplete) {
          onMigrationComplete();
        }
      }
    } catch (error) {
      console.error('❌ Error verificando estado de migración:', error);
      setMigrationStatus('error');
      setError(error.message);
    }
  }, [onMigrationComplete]);

  // Verificar estado de migración al montar el componente
  useEffect(() => {
    checkMigrationStatusAndExecute();
    
    // Cleanup function para evitar memory leaks
    return () => {
      // Limpiar cualquier listener o suscripción si es necesario
    };
  }, [checkMigrationStatusAndExecute]); // Agregar checkMigrationStatusAndExecute como dependencia

  const executeMigration = async () => {
    try {
      setMigrationStatus('in-progress');
      setMigrationProgress('Iniciando migración automática...');

      const results = await performFullMigration();
      
      if (results.success) {
        setMigrationStatus('completed');
        setMigrationProgress(results.message);
        setMigrationResults(results.results);
        
        console.log('✅ Migración automática completada:', results);
        
        if (onMigrationComplete) {
          onMigrationComplete(results);
        }
      } else {
        throw new Error(results.error || 'Error desconocido en la migración');
      }
    } catch (error) {
      console.error('❌ Error en migración automática:', error);
      setMigrationStatus('error');
      setError(error.message);
    }
  };

  const retryMigration = () => {
    setError('');
    executeMigration();
  };

  // No mostrar nada si la migración está completada
  if (migrationStatus === 'completed') {
    return null;
  }

  // Mostrar indicador de migración
  return (
    <div className="fixed top-4 right-4 z-50 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 p-4 max-w-sm">
      <div className="flex items-center space-x-3">
        {/* Icono de estado */}
        <div className="flex-shrink-0">
          {migrationStatus === 'checking' && (
            <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          )}
          {migrationStatus === 'needed' && (
            <div className="w-6 h-6 text-yellow-500">⚠️</div>
          )}
          {migrationStatus === 'in-progress' && (
            <div className="w-6 h-6 text-blue-500">🔄</div>
          )}
          {migrationStatus === 'error' && (
            <div className="w-6 h-6 text-red-500">❌</div>
          )}
        </div>

        {/* Contenido */}
        <div className="flex-1 min-w-0">
          <div className="text-sm font-medium text-gray-900 dark:text-white">
            {migrationStatus === 'checking' && 'Verificando migración...'}
            {migrationStatus === 'needed' && 'Migración necesaria'}
            {migrationStatus === 'in-progress' && 'Migrando datos...'}
            {migrationStatus === 'error' && 'Error en migración'}
          </div>
          
          <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            {migrationProgress}
          </div>

          {/* Resultados de migración */}
          {migrationResults && (
            <div className="mt-2 text-xs text-green-600 dark:text-green-400">
              {migrationResults.user && '👤 Usuario migrado • '}
              {migrationResults.appointments && `📅 ${migrationResults.appointments.count} citas migradas • `}
              {migrationResults.stats && '📊 Estadísticas migradas'}
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="mt-2 text-xs text-red-600 dark:text-red-400">
              {error}
            </div>
          )}
        </div>

        {/* Botón de reintentar en caso de error */}
        {migrationStatus === 'error' && (
          <button
            onClick={retryMigration}
            className="flex-shrink-0 bg-blue-500 hover:bg-blue-600 text-white text-xs px-2 py-1 rounded transition-colors"
          >
            Reintentar
          </button>
        )}
      </div>
    </div>
  );
};

export default AutoMigration;
