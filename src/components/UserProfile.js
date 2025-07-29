import React, { useState, useEffect } from 'react';
import { getCurrentWeekStats, getStatsHistory } from '../services/statsService';

const UserProfile = ({ userData, onDeleteData, onLogout }) => {
  // Todos los hooks deben estar al inicio, antes de cualquier return condicional
  const [showStatsModal, setShowStatsModal] = useState(false);
  const [statsPassword, setStatsPassword] = useState('');
  const [statsError, setStatsError] = useState('');
  const [showStats, setShowStats] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  
  // Estados para estadísticas de Firebase
  const [usageStatsCurrent, setUsageStatsCurrent] = useState({});
  const [usageStatsHistory, setUsageStatsHistory] = useState([]);
  const [currentWeekStart, setCurrentWeekStart] = useState('');
  const [current, setCurrent] = useState({ uniqueUsers: [] });
  const [statsLoading, setStatsLoading] = useState(false);

  // Cargar estadísticas de Firebase
  useEffect(() => {
    const loadStats = async () => {
      if (showStats) {
        setStatsLoading(true);
        try {
          const currentStats = await getCurrentWeekStats();
          const historyStats = await getStatsHistory();
          
          setUsageStatsCurrent(currentStats.stats || {});
          setCurrentWeekStart(currentStats.weekStart || '');
          setCurrent({
            ...currentStats,
            uniqueUsers: currentStats.uniqueUsers || []
          });
          setUsageStatsHistory(historyStats);
        } catch (error) {
          console.error('Error al cargar estadísticas:', error);
        } finally {
          setStatsLoading(false);
        }
      }
    };

    loadStats();
  }, [showStats]);

  if (!userData) {
    
    return (
      <div className="p-6 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-xl shadow-xl max-w-md mx-auto my-8 text-center">
        <div className="text-6xl mb-4">👤</div>
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">No hay datos de perfil</h2>
        <p className="text-gray-600 dark:text-gray-300 mb-6">
          Parece que no tienes datos de perfil guardados. Completa el formulario inicial para crear tu perfil.
        </p>
        
        
        
        <div className="space-y-3">
          <button
            onClick={() => window.location.reload()}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors mr-3"
          >
            Ir al Inicio
          </button>
          <button
            onClick={() => {
              localStorage.clear();
              window.location.reload();
            }}
            className="bg-red-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-red-700 transition-colors"
          >
            Limpiar Datos
          </button>
        </div>
      </div>
    );
  }

  const getGoalDisplayName = (goal) => {
    const goalNames = {
      'muscle_gain': 'Ganar Masa Muscular',
      'weight_loss': 'Perder Peso',
      'strength': 'Aumentar Fuerza',
      'endurance': 'Mejorar Resistencia',
      'general_fitness': 'Fitness General'
    };
    return goalNames[goal] || goal;
  };

  const getGenderDisplayName = (gender) => {
    return gender === 'male' ? 'Hombre' : gender === 'female' ? 'Mujer' : gender;
  };

  const handleStatsClick = () => {
    setShowStatsModal(true);
    setStatsPassword('');
    setStatsError('');
    setShowStats(false);
  };

  const handleStatsPassword = (e) => {
    e.preventDefault();
    if (statsPassword === '123') {
      setShowStats(true);
      setStatsError('');
    } else {
      setStatsError('Contraseña incorrecta');
      setShowStats(false);
    }
  };



  // Utilidades para mostrar fechas y días
  function formatDateTime(dt) {
    if (!dt) return '-';
    const d = new Date(dt);
    return d.toLocaleString();
  }
  function getDayName(day) {
    return ['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'][day] || '-';
  }
  function getMostActiveDay(daysObj) {
    if (!daysObj) return '-';
    let max = 0, maxDay = null;
    for (const d in daysObj) {
      if (daysObj[d] > max) { max = daysObj[d]; maxDay = d; }
    }
    return maxDay !== null ? getDayName(Number(maxDay)) : '-';
  }

  return (
    <div className="p-6 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-xl shadow-xl max-w-md mx-auto my-8">
      <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-6 text-center">Mi Perfil</h2>
      <div className="space-y-4 text-gray-700 dark:text-gray-200 text-lg">
        <div className="flex justify-between items-center border-b pb-2 border-gray-200 dark:border-gray-600">
          <span className="font-semibold">Nombre:</span>
          <span>{userData.firstName} {userData.lastName}</span>
        </div>
        <div className="flex justify-between items-center border-b pb-2 border-gray-200 dark:border-gray-600">
          <span className="font-semibold">Peso:</span>
          <span>{userData.weight} kg</span>
        </div>
        <div className="flex justify-between items-center border-b pb-2 border-gray-200 dark:border-gray-600">
          <span className="font-semibold">Altura:</span>
          <span>{userData.height} cm</span>
        </div>
        <div className="flex justify-between items-center border-b pb-2 border-gray-200 dark:border-gray-600">
          <span className="font-semibold">Edad:</span>
          <span>{userData.age} años</span>
        </div>
        <div className="flex justify-between items-center border-b pb-2 border-gray-200 dark:border-gray-600">
          <span className="font-semibold">Género:</span>
          <span>{getGenderDisplayName(userData.gender)}</span>
        </div>
        <div className="flex justify-between items-center border-b pb-2 border-gray-200 dark:border-gray-600">
          <span className="font-semibold">Objetivo:</span>
          <span>{getGoalDisplayName(userData.goal)}</span>
        </div>
        {userData.bodyType && (
          <div className="flex justify-between items-center pt-4">
            <span className="font-semibold">Complexión:</span>
            <span className="text-blue-600 dark:text-blue-400 font-bold">{userData.bodyType}</span>
          </div>
        )}
      </div>
      <div className="space-y-4 mt-8">
        <button
          onClick={onLogout}
          className="w-full bg-gradient-to-r from-red-500 to-red-600 text-white py-4 rounded-xl hover:from-red-600 hover:to-red-700 transition-all duration-300 font-bold text-lg shadow-lg transform hover:scale-105 flex items-center justify-center space-x-2"
        >
          <span>🚪</span>
          <span>Cerrar Sesión</span>
        </button>
        <button
          onClick={onDeleteData}
          className="w-full bg-gray-600 text-white py-3 rounded-lg hover:bg-gray-700 transition-colors font-semibold text-lg shadow-md transform hover:scale-105"
        >
          Borrar mis datos y reiniciar
        </button>
        <button
          onClick={handleStatsClick}
          className="w-full bg-blue-500 text-white py-3 rounded-lg hover:bg-blue-600 transition-colors font-semibold text-lg shadow-md transform hover:scale-105"
        >
          Ver estadísticas
        </button>
      </div>
      {/* Modal de estadísticas */}
      {showStatsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white rounded-xl shadow-xl p-16 w-full h-full max-w-none max-h-none overflow-y-auto relative">
            <button
              className="absolute top-10 right-10 text-gray-400 hover:text-gray-700 text-4xl font-bold z-10"
              onClick={() => { setShowStatsModal(false); setShowHistory(false); }}
            >
              ×
            </button>
            {!showStats ? (
              <div className="flex items-center justify-center h-full">
                <form onSubmit={handleStatsPassword} className="max-w-md w-full">
                  <h3 className="text-2xl font-bold mb-8 text-center">Contraseña para ver estadísticas</h3>
                  <input
                    type="password"
                    className="w-full px-6 py-4 border rounded-lg mb-6 focus:outline-none focus:ring-2 focus:ring-blue-500 text-lg"
                    value={statsPassword}
                    onChange={e => setStatsPassword(e.target.value)}
                    placeholder="Contraseña"
                    autoFocus
                  />
                  {statsError && <div className="text-red-600 text-base mb-4 text-center">{statsError}</div>}
                  <button
                    type="submit"
                    className="w-full bg-blue-600 text-white py-4 rounded-lg font-semibold hover:bg-blue-700 transition-colors text-lg"
                  >
                    Entrar
                  </button>
                </form>
              </div>
            ) : !showHistory ? (
              <div className="h-full py-8">
                <h3 className="text-3xl font-bold mb-8 text-center">Estadísticas GLOBALES de uso (semana actual)</h3>
                {statsLoading ? (
                  <div className="text-center py-8">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    <p className="mt-4 text-gray-600">Cargando estadísticas...</p>
                  </div>
                ) : (
                  <>
                    <div className="text-lg text-center text-gray-500 mb-8">Semana iniciada: {currentWeekStart || '-'}</div>
                <div className="mb-10 text-base text-gray-700 dark:text-gray-300 bg-gray-50 p-6 rounded-lg">
                  <div className="mb-3"><b>Usuarios únicos esta semana:</b> {current.uniqueUsers.length || 0}</div>
                  <div className="mb-3"><b>Sesiones activas esta semana:</b> {current.sessions || 0}</div>
                  <div><b>Tiempo promedio por sesión:</b> {current.sessions ? ((Object.values(usageStatsCurrent).reduce((acc, s) => acc + (s.timeMinutes || 0), 0) / current.sessions).toFixed(1)) : '0'} min</div>
                </div>
                <div className="overflow-x-auto mb-10">
                  <table className="w-full text-sm mb-8 border-collapse">
                    <thead>
                      <tr className="bg-blue-50">
                        <th className="px-4 py-2 text-left border border-gray-300 text-base font-bold">Sección</th>
                        <th className="px-4 py-2 text-right border border-gray-300 text-base font-bold">Veces</th>
                        <th className="px-4 py-2 text-right border border-gray-300 text-base font-bold">Minutos</th>
                        <th className="px-4 py-2 text-right border border-gray-300 text-base font-bold">Último uso</th>
                        <th className="px-4 py-2 text-right border border-gray-300 text-base font-bold">Día más activo</th>
                      </tr>
                    </thead>
                    <tbody>
                      {['rutinas','medidas','diario','suplementos','perfil','citas'].map(key => (
                        <tr key={key} className="hover:bg-gray-50">
                          <td className="px-4 py-2 border border-gray-300 font-medium text-sm">{key.charAt(0).toUpperCase()+key.slice(1)}</td>
                          <td className="px-4 py-2 text-right border border-gray-300 text-sm">{usageStatsCurrent[key]?.count || 0}</td>
                          <td className="px-4 py-2 text-right border border-gray-300 text-sm">{usageStatsCurrent[key]?.timeMinutes || 0}</td>
                          <td className="px-4 py-2 text-right border border-gray-300 text-sm">{formatDateTime(usageStatsCurrent[key]?.lastAccess)}</td>
                          <td className="px-4 py-2 text-right border border-gray-300 text-sm">{getMostActiveDay(usageStatsCurrent[key]?.days)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="flex gap-6">
                  <button
                    onClick={() => setShowHistory(true)}
                    className="flex-1 bg-gray-200 text-gray-800 py-4 rounded-lg font-semibold hover:bg-gray-300 transition-colors text-base"
                  >
                    Semanas anteriores
                  </button>
                  <button
                    onClick={() => setShowStatsModal(false)}
                    className="flex-1 bg-gray-400 text-white py-4 rounded-lg font-semibold hover:bg-gray-500 transition-colors text-base"
                  >
                    Cerrar
                  </button>
                </div>
                  </>
                )}
              </div>
            ) : (
              <div className="h-full py-8">
                <h3 className="text-3xl font-bold mb-8 text-center">Histórico GLOBAL de semanas</h3>
                <div className="overflow-x-auto overflow-y-auto max-h-[calc(100vh-300px)] mb-10">
                  <table className="w-full text-sm border-collapse">
                    <thead>
                      <tr className="bg-blue-50">
                        <th className="px-3 py-2 text-left border border-gray-300 text-sm font-bold">Semana</th>
                        <th className="px-3 py-2 text-right border border-gray-300 text-sm font-bold">Rutinas</th>
                        <th className="px-3 py-2 text-right border border-gray-300 text-sm font-bold">Medidas</th>
                        <th className="px-3 py-2 text-right border border-gray-300 text-sm font-bold">Diario</th>
                        <th className="px-3 py-2 text-right border border-gray-300 text-sm font-bold">Suplementos</th>
                        <th className="px-3 py-2 text-right border border-gray-300 text-sm font-bold">Perfil</th>
                        <th className="px-3 py-2 text-right border border-gray-300 text-sm font-bold">Citas</th>
                        <th className="px-3 py-2 text-right border border-gray-300 text-sm font-bold">Minutos</th>
                        <th className="px-3 py-2 text-right border border-gray-300 text-sm font-bold">Último uso</th>
                        <th className="px-3 py-2 text-right border border-gray-300 text-sm font-bold">Día más activo</th>
                      </tr>
                    </thead>
                    <tbody>
                      {usageStatsHistory.map((week, idx) => (
                        <tr key={week.weekStart || idx} className="hover:bg-gray-50">
                          <td className="px-3 py-2 border border-gray-300 font-medium text-sm">{week.weekStart}</td>
                          <td className="px-3 py-2 text-right border border-gray-300 text-sm">{week.stats?.rutinas?.count || 0}</td>
                          <td className="px-3 py-2 text-right border border-gray-300 text-sm">{week.stats?.medidas?.count || 0}</td>
                          <td className="px-3 py-2 text-right border border-gray-300 text-sm">{week.stats?.diario?.count || 0}</td>
                          <td className="px-3 py-2 text-right border border-gray-300 text-sm">{week.stats?.suplementos?.count || 0}</td>
                          <td className="px-3 py-2 text-right border border-gray-300 text-sm">{week.stats?.perfil?.count || 0}</td>
                          <td className="px-3 py-2 text-right border border-gray-300 text-sm">{week.stats?.citas?.count || 0}</td>
                          <td className="px-3 py-2 text-right border border-gray-300 text-sm">{week.stats?.timeMinutes || 0}</td>
                          <td className="px-3 py-2 text-right border border-gray-300 text-sm">{formatDateTime(week.stats?.lastAccess)}</td>
                          <td className="px-3 py-2 text-right border border-gray-300 text-sm">{getMostActiveDay(week.stats?.days)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <button
                  onClick={() => setShowHistory(false)}
                  className="w-full bg-blue-500 text-white py-4 rounded-lg font-semibold hover:bg-blue-600 transition-colors text-base"
                >
                  Volver a semana actual
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default UserProfile;