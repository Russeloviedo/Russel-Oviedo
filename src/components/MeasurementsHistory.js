import React, { useState, useEffect } from 'react';

const MeasurementsHistory = ({ history }) => {
  const [currentChartIndex, setCurrentChartIndex] = useState(0);
  const [chartData, setChartData] = useState([]);

  useEffect(() => {
    const charts = [
      { 
        key: 'bodyMetrics', 
        title: 'Métricas Corporales', 
        subtitle: 'Peso, % Grasa y % Músculo',
        color: 'from-blue-500 to-purple-600', 
        icon: '⚖️',
        metrics: ['weight', 'bodyFat', 'muscleMass'],
        labels: ['Peso (kg)', '% Grasa', '% Músculo'],
        colors: ['#3B82F6', '#EF4444', '#10B981']
      },
      { 
        key: 'bodyMeasurements', 
        title: 'Medidas Corporales', 
        subtitle: 'Circunferencias del Cuerpo',
        color: 'from-green-500 to-teal-600', 
        icon: '📏',
        metrics: ['abdomen', 'glute', 'arm', 'leg', 'calf'],
        labels: ['Abdomen (cm)', 'Glúteo (cm)', 'Brazo (cm)', 'Pierna (cm)', 'Pantorrilla (cm)'],
        colors: ['#8B5CF6', '#F59E0B', '#06B6D4', '#84CC16', '#EC4899']
      }
    ];
    setChartData(charts);
  }, [history]);

  const nextChart = () => {
    if (currentChartIndex < chartData.length - 1) {
      setCurrentChartIndex(currentChartIndex + 1);
    }
  };

  const prevChart = () => {
    if (currentChartIndex > 0) {
      setCurrentChartIndex(currentChartIndex - 1);
    }
  };

  const goToChart = (index) => {
    setCurrentChartIndex(index);
  };

  // Eliminar renderMultiMetricGraph y mostrar solo la tabla comparativa
  // Seleccionar la última y la penúltima entrada del historial
  const current = history[history.length - 1] || {};
  const previous = history.length > 1 ? history[history.length - 2] : {};

  // Definir las métricas a mostrar
  const metrics = [
    { key: 'weight', label: 'Peso (kg)' },
    { key: 'bodyFat', label: '% Grasa' },
    { key: 'muscleMass', label: '% Músculo' },
    { key: 'abdomen', label: 'Abdomen (cm)' },
    { key: 'glute', label: 'Glúteo (cm)' },
    { key: 'arm', label: 'Brazo (cm)' },
    { key: 'leg', label: 'Pierna (cm)' },
    { key: 'calf', label: 'Pantorrilla (cm)' },
  ];

  return (
    <div className="p-6 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-xl shadow-xl max-w-2xl mx-auto my-8">
      <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-6 text-center">Historial de Medidas</h2>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead>
            <tr>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fecha</th>
              {metrics.map(({ key, label }) => (
                <th key={key} className="px-4 py-2 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">{label}</th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
            {history.map((entry, idx) => {
              const isLatest = idx === history.length - 1;
              return (
                <tr key={entry.date || idx} className={isLatest ? 'bg-blue-50 dark:bg-blue-900/30 font-bold' : ''}>
                  <td className="px-4 py-2 text-sm text-gray-700 dark:text-gray-200 whitespace-nowrap">{entry.date ? new Date(entry.date).toLocaleDateString() : '-'}</td>
                  {metrics.map(({ key }) => (
                    <td key={key} className="px-4 py-2 text-center text-sm text-gray-700 dark:text-gray-200">
                      {entry[key] !== undefined && entry[key] !== null ? entry[key] : '-'}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default MeasurementsHistory;