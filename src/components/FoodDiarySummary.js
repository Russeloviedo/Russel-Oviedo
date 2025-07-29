import React from 'react';

const FoodDiarySummary = ({ dailySummary, history }) => {
  return (
    <div className="p-6 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-xl shadow-xl max-w-3xl mx-auto my-8">
      <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-6 text-center">Resumen Diario de Alimentos</h2>

      <div className="bg-gray-100 dark:bg-gray-700 p-4 rounded-lg shadow-inner mb-8">
        <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-3">Total del Día</h3>
        <div className="grid grid-cols-2 gap-2 text-gray-700 dark:text-gray-200">
          <p><span className="font-bold">Calorías:</span> {dailySummary.calories} kcal</p>
          <p><span className="font-bold">Carbs:</span> {dailySummary.carbs} g</p>
          <p><span className="font-bold">Grasas:</span> {dailySummary.fat} g</p>
          <p><span className="font-bold">Proteínas:</span> {dailySummary.protein} g</p>
        </div>
      </div>

      <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-4 text-center">Historial de Alimentos</h3>
      {history.length === 0 ? (
        <p className="text-center text-gray-600 dark:text-gray-300 text-lg py-10">No hay registros de alimentos para hoy.</p>
      ) : (
        <div className="space-y-6">
          {Object.keys(history).map(mealType => (
            <div key={mealType} className="bg-gray-50 dark:bg-gray-700 p-5 rounded-lg shadow-sm border border-gray-200 dark:border-gray-600">
              <h4 className="text-xl font-semibold text-blue-700 dark:text-blue-400 mb-3 capitalize">{mealType}</h4>
              <ul className="list-disc list-inside text-gray-700 dark:text-gray-200 space-y-1">
                {history[mealType].map((entry, idx) => (
                  <li key={idx}>
                    {entry.foodName} ({entry.quantity}g) - {entry.calories} kcal, {entry.carbs}g Carbs, {entry.fat}g Grasas, {entry.protein}g Proteínas
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FoodDiarySummary;