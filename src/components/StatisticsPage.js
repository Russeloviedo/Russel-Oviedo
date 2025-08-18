import React, { useState, useEffect } from 'react';
import { getCurrentWeekStats } from '../services/statsService';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const StatisticsPage = ({ onNavigate }) => {
  const [statsPassword, setStatsPassword] = useState('');
  const [statsError, setStatsError] = useState('');
  const [showStats, setShowStats] = useState(false);
  const [usageStatsCurrent, setUsageStatsCurrent] = useState({});
  const [statsLoading, setStatsLoading] = useState(false);
  const [showCharts, setShowCharts] = useState(false);

  // Cargar estadísticas cuando se muestren
  useEffect(() => {
    const loadStats = async () => {
      if (showStats) {
        setStatsLoading(true);
        try {
          const currentStats = await getCurrentWeekStats();
          setUsageStatsCurrent(currentStats.stats || {});
        } catch (error) {
          console.error('Error al cargar estadísticas:', error);
        } finally {
          setStatsLoading(false);
        }
      }
    };

    loadStats();
  }, [showStats]);

  // Funciones auxiliares para formatear datos
  function formatDateTime(dt) {
    if (!dt) return 'Nunca';
    const d = new Date(dt);
    return d.toLocaleString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  function getDayName(day) {
    return ['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'][day] || '-';
  }

  function getMostActiveDay(daysObj) {
    if (!daysObj) return 'Nunca';
    let max = 0, maxDay = null;
    for (const d in daysObj) {
      if (daysObj[d] > max) { max = daysObj[d]; maxDay = d; }
    }
    return maxDay !== null ? getDayName(Number(maxDay)) : 'Nunca';
  }

  // Preparar datos para gráficos
  const prepareChartData = () => {
    const sections = ['rutinas', 'medidas', 'diario', 'suplementos', 'perfil', 'citas', 'actividad_semanal'];
    const colors = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#8dd1e1', '#d084d0', '#ff8042'];
    
    return sections.map((key, index) => ({
      name: key === 'actividad_semanal' ? 'Actividad Semanal' : key.charAt(0).toUpperCase() + key.slice(1),
      value: usageStatsCurrent[key]?.count || 0,
      timeMinutes: usageStatsCurrent[key]?.timeMinutes || 0,
      color: colors[index]
    }));
  };

  const prepareWeeklyTrendData = () => {
    const days = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
    return days.map((day, index) => {
      let totalUsage = 0;
      Object.keys(usageStatsCurrent).forEach(key => {
        if (usageStatsCurrent[key]?.days && usageStatsCurrent[key]?.days[index]) {
          totalUsage += usageStatsCurrent[key]?.days[index] || 0;
        }
      });
      return {
        day,
        usage: totalUsage
      };
    });
  };

  const prepareTimeDistributionData = () => {
    const sections = ['rutinas', 'medidas', 'diario', 'suplementos', 'perfil', 'citas'];
    const colors = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#8dd1e1', '#d084d0'];
    
    return sections.map((key, index) => ({
      name: key.charAt(0).toUpperCase() + key.slice(1),
      value: usageStatsCurrent[key]?.timeMinutes || 0,
      color: colors[index]
    })).filter(item => item.value > 0);
  };

  const handleStatsPassword = (e) => {
    e.preventDefault();
    if (statsPassword === '10335') {
      setShowStats(true);
      setStatsError('');
    } else {
      setStatsError('Contraseña incorrecta');
      setShowStats(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 flex flex-col">
      {/* Header */}
      <div className="bg-white/10 backdrop-blur-sm border-b border-white/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <h1 className="text-2xl font-bold text-white">Estadísticas del Sistema</h1>
            <button
              onClick={() => onNavigate('profile')}
              className="bg-white/20 text-white px-4 py-2 rounded-lg hover:bg-white/30 transition-colors"
            >
              ← Volver al Perfil
            </button>
          </div>
        </div>
      </div>

      {/* Contenido principal */}
      <div className="flex-1 flex items-center justify-center p-4">
        {!showStats ? (
          // Formulario de contraseña
          <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 max-w-md w-full">
            <form onSubmit={handleStatsPassword} className="space-y-6">
              <div className="text-center">
                <h2 className="text-3xl font-bold text-white mb-2">Acceso a Estadísticas</h2>
                <p className="text-white/80">Ingresa la contraseña para ver las estadísticas del sistema</p>
              </div>
              
              <div>
                <input
                  type="password"
                  className="w-full px-6 py-4 border border-white/20 rounded-lg bg-white/10 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/50 text-lg"
                  value={statsPassword}
                  onChange={e => setStatsPassword(e.target.value)}
                  placeholder="Contraseña"
                  autoFocus
                />
              </div>
              
              {statsError && (
                <div className="text-red-300 text-center text-sm">{statsError}</div>
              )}
              
              <button
                type="submit"
                className="w-full bg-white/20 text-white py-4 rounded-lg font-semibold hover:bg-white/30 transition-colors text-lg"
              >
                Acceder a Estadísticas
              </button>
            </form>
          </div>
        ) : (
          // Tabla de estadísticas
          <div className="w-full max-w-7xl mx-auto">
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8">
                             <div className="mb-8">
                 <h2 className="text-3xl font-bold text-white text-center mb-2">
                   Estadísticas de Actividad por Sección
                 </h2>
                 <p className="text-white/80 text-center">
                   Información detallada del uso del sistema
                 </p>
                 
                 {/* Botones de navegación */}
                 <div className="flex justify-center gap-4 mt-6">
                   <button
                     onClick={() => setShowCharts(false)}
                     className={`px-6 py-3 rounded-lg font-semibold transition-colors ${
                       !showCharts 
                         ? 'bg-white/30 text-white' 
                         : 'bg-white/10 text-white/80 hover:bg-white/20'
                     }`}
                   >
                     📊 Tabla
                   </button>
                   <button
                     onClick={() => setShowCharts(true)}
                     className={`px-6 py-3 rounded-lg font-semibold transition-colors ${
                       showCharts 
                         ? 'bg-white/30 text-white' 
                         : 'bg-white/10 text-white/80 hover:bg-white/20'
                     }`}
                   >
                     📈 Gráficos
                   </button>
                 </div>
               </div>
              
              {statsLoading ? (
                <div className="flex items-center justify-center py-16">
                  <div className="text-center">
                    <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
                    <p className="mt-4 text-white/80">Cargando estadísticas...</p>
                  </div>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-base border-collapse">
                    <thead>
                      <tr className="bg-white/20">
                        <th className="px-8 py-4 text-left border border-white/20 text-lg font-bold text-white">Sección</th>
                        <th className="px-8 py-4 text-right border border-white/20 text-lg font-bold text-white">Veces</th>
                        <th className="px-8 py-4 text-right border border-white/20 text-lg font-bold text-white">Minutos</th>
                        <th className="px-8 py-4 text-right border border-white/20 text-lg font-bold text-white">Último uso</th>
                        <th className="px-8 py-4 text-right border border-white/20 text-lg font-bold text-white">Día más activo</th>
                      </tr>
                    </thead>
                    <tbody>
                      {['rutinas','medidas','diario','suplementos','perfil','citas','actividad_semanal'].map(key => (
                        <tr key={key} className="hover:bg-white/10 transition-colors">
                          <td className="px-8 py-4 border border-white/20 font-medium text-base text-white">
                            {key === 'actividad_semanal' ? 'Actividad Semanal' : key.charAt(0).toUpperCase()+key.slice(1)}
                          </td>
                          <td className="px-8 py-4 text-right border border-white/20 text-base font-bold text-white">
                            {usageStatsCurrent[key]?.count || 0}
                          </td>
                          <td className="px-8 py-4 text-right border border-white/20 text-base text-white">
                            {usageStatsCurrent[key]?.timeMinutes || 0} min
                          </td>
                          <td className="px-8 py-4 text-right border border-white/20 text-base text-white">
                            {formatDateTime(usageStatsCurrent[key]?.lastAccess)}
                          </td>
                          <td className="px-8 py-4 text-right border border-white/20 text-base text-white">
                            {key === 'actividad_semanal' ? 
                              Object.keys(usageStatsCurrent[key]?.weeklyActivity || {}).join(', ') || 'Nunca' :
                              getMostActiveDay(usageStatsCurrent[key]?.days)
                            }
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                                 </div>
               )}
               
               {/* Sección de Gráficos */}
               {showCharts && (
                 <div className="mt-8 space-y-8">
                   {/* Gráfico de Barras - Uso por Sección */}
                   <div className="bg-white/5 rounded-xl p-6">
                     <h3 className="text-xl font-bold text-white mb-4 text-center">
                       📊 Uso por Sección
                     </h3>
                     <ResponsiveContainer width="100%" height={300}>
                       <BarChart data={prepareChartData()}>
                         <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.2)" />
                         <XAxis 
                           dataKey="name" 
                           stroke="white"
                           fontSize={12}
                           angle={-45}
                           textAnchor="end"
                         />
                         <YAxis stroke="white" fontSize={12} />
                         <Tooltip 
                           contentStyle={{ 
                             backgroundColor: 'rgba(0,0,0,0.8)', 
                             border: 'none',
                             borderRadius: '8px',
                             color: 'white'
                           }}
                         />
                         <Legend />
                         <Bar dataKey="value" fill="#8884d8" name="Veces utilizadas" />
                       </BarChart>
                     </ResponsiveContainer>
                   </div>

                   {/* Gráfico de Línea - Tendencia Semanal */}
                   <div className="bg-white/5 rounded-xl p-6">
                     <h3 className="text-xl font-bold text-white mb-4 text-center">
                       📈 Tendencia Semanal
                     </h3>
                     <ResponsiveContainer width="100%" height={300}>
                       <LineChart data={prepareWeeklyTrendData()}>
                         <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.2)" />
                         <XAxis 
                           dataKey="day" 
                           stroke="white"
                           fontSize={12}
                         />
                         <YAxis stroke="white" fontSize={12} />
                         <Tooltip 
                           contentStyle={{ 
                             backgroundColor: 'rgba(0,0,0,0.8)', 
                             border: 'none',
                             borderRadius: '8px',
                             color: 'white'
                           }}
                         />
                         <Legend />
                         <Line 
                           type="monotone" 
                           dataKey="usage" 
                           stroke="#82ca9d" 
                           strokeWidth={3}
                           name="Total de usos"
                         />
                       </LineChart>
                     </ResponsiveContainer>
                   </div>

                   {/* Gráfico Circular - Distribución de Tiempo */}
                   <div className="bg-white/5 rounded-xl p-6">
                     <h3 className="text-xl font-bold text-white mb-4 text-center">
                       🥧 Distribución de Tiempo
                     </h3>
                     <ResponsiveContainer width="100%" height={300}>
                       <PieChart>
                         <Pie
                           data={prepareTimeDistributionData()}
                           cx="50%"
                           cy="50%"
                           labelLine={false}
                           label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                           outerRadius={80}
                           fill="#8884d8"
                           dataKey="value"
                         >
                           {prepareTimeDistributionData().map((entry, index) => (
                             <Cell key={`cell-${index}`} fill={entry.color} />
                           ))}
                         </Pie>
                         <Tooltip 
                           contentStyle={{ 
                             backgroundColor: 'rgba(0,0,0,0.8)', 
                             border: 'none',
                             borderRadius: '8px',
                             color: 'white'
                           }}
                         />
                       </PieChart>
                     </ResponsiveContainer>
                   </div>
                 </div>
               )}
               
               <div className="mt-8 flex justify-center">
                 <button
                   onClick={() => setShowStats(false)}
                   className="bg-white/20 text-white px-8 py-3 rounded-lg font-semibold hover:bg-white/30 transition-colors"
                 >
                   Cerrar Estadísticas
                 </button>
               </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StatisticsPage; 