import React from 'react';

const MeasurementsHistory = ({ history }) => {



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