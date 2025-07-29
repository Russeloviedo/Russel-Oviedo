import React, { useState, useEffect } from 'react';
import { 
  alimentosCarbohidratos, 
  alimentosProteinas, 
  alimentosGrasas,
  alimentosFrutas,
  alimentosVerduras
} from '../utils';

const FoodDiaryEnhanced = ({ onSaveFoodEntry, dailySummary }) => {
  const [meal, setMeal] = useState('desayuno');
  const [selectedCategory, setSelectedCategory] = useState('todos');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFood, setSelectedFood] = useState(null);
  const [quantity, setQuantity] = useState('');
  const [showFoodList, setShowFoodList] = useState(false);
  const [favorites, setFavorites] = useState([]);
  const [recentFoods, setRecentFoods] = useState([]);

  // Combinar todas las bases de datos
  const allFoods = [
    ...alimentosCarbohidratos.map(food => ({ ...food, tipo: 'Carbohidratos' })),
    ...alimentosProteinas.map(food => ({ ...food, tipo: 'Proteínas' })),
    ...alimentosGrasas.map(food => ({ ...food, tipo: 'Grasas' })),
    ...alimentosFrutas.map(food => ({ ...food, tipo: 'Frutas' })),
    ...alimentosVerduras.map(food => ({ ...food, tipo: 'Verduras' }))
  ];

  // Categorías disponibles
  const categories = [
    { id: 'todos', name: 'Todos', icon: '🍽️' },
    { id: 'Carbohidratos', name: 'Carbohidratos', icon: '🍞' },
    { id: 'Proteínas', name: 'Proteínas', icon: '🥩' },
    { id: 'Grasas', name: 'Grasas', icon: '🥑' },
    { id: 'Frutas', name: 'Frutas', icon: '🍎' },
    { id: 'Verduras', name: 'Verduras', icon: '🥬' }
  ];

  // Filtrar alimentos según categoría y búsqueda
  const filteredFoods = allFoods.filter(food => {
    const matchesCategory = selectedCategory === 'todos' || food.tipo === selectedCategory;
    const matchesSearch = food.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (food.categoria && food.categoria.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  // Agregar alimento al diario
  const handleAddFood = () => {
    if (selectedFood && quantity) {
      const nutrients = {
        calories: (selectedFood.calorias * parseFloat(quantity)) / 100,
        carbs: (selectedFood.carbohidratos * parseFloat(quantity)) / 100,
        protein: (selectedFood.proteinas * parseFloat(quantity)) / 100,
        fat: (selectedFood.grasas * parseFloat(quantity)) / 100
      };

      onSaveFoodEntry(meal, { 
        foodName: selectedFood.nombre, 
        quantity: parseFloat(quantity), 
        ...nutrients 
      });

      // Agregar a alimentos recientes
      const newRecent = [selectedFood, ...recentFoods.filter(f => f.nombre !== selectedFood.nombre)].slice(0, 10);
      setRecentFoods(newRecent);
      localStorage.setItem('recentFoods', JSON.stringify(newRecent));

      // Limpiar formulario
      setSelectedFood(null);
      setQuantity('');
      setSearchTerm('');
      setShowFoodList(false);
    }
  };

  // Agregar/quitar de favoritos
  const toggleFavorite = (food) => {
    const newFavorites = favorites.some(f => f.nombre === food.nombre)
      ? favorites.filter(f => f.nombre !== food.nombre)
      : [...favorites, food];
    
    setFavorites(newFavorites);
    localStorage.setItem('favoriteFoods', JSON.stringify(newFavorites));
  };

  // Seleccionar alimento
  const selectFood = (food) => {
    setSelectedFood(food);
    setSearchTerm(food.nombre);
    setShowFoodList(false);
  };

  // Cargar favoritos y recientes al iniciar
  useEffect(() => {
    const savedFavorites = localStorage.getItem('favoriteFoods');
    const savedRecent = localStorage.getItem('recentFoods');
    
    if (savedFavorites) setFavorites(JSON.parse(savedFavorites));
    if (savedRecent) setRecentFoods(JSON.parse(savedRecent));
  }, []);

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-xl shadow-xl">
      <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-6 text-center">
        🍎 Diario de Alimentos Mejorado
      </h2>

      {/* Selector de comida */}
      <div className="mb-6">
        <label className="block text-gray-700 dark:text-gray-200 text-sm font-bold mb-2">
          Selecciona Comida:
        </label>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {['desayuno', 'comida', 'cena', 'snack'].map((m) => (
            <button
              key={m}
              onClick={() => setMeal(m)}
              className={`p-3 rounded-lg font-semibold transition-all duration-300 ${
                meal === m
                  ? 'bg-blue-600 text-white shadow-lg transform scale-105'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              {m.charAt(0).toUpperCase() + m.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Filtros y búsqueda */}
      <div className="mb-6 space-y-4">
        {/* Categorías */}
        <div>
          <label className="block text-gray-700 dark:text-gray-200 text-sm font-bold mb-2">
            Categoría:
          </label>
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-2 rounded-full text-sm font-semibold transition-all duration-300 ${
                  selectedCategory === cat.id
                    ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                {cat.icon} {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Buscador */}
        <div className="relative">
          <label className="block text-gray-700 dark:text-gray-200 text-sm font-bold mb-2">
            Buscar Alimento:
          </label>
          <input
            type="text"
            placeholder="Escribe el nombre del alimento..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setShowFoodList(true);
            }}
            onFocus={() => setShowFoodList(true)}
            className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition dark:text-white"
          />
          
          {/* Lista de alimentos filtrados */}
          {showFoodList && searchTerm && (
            <div className="absolute z-50 w-full mt-1 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg shadow-xl max-h-60 overflow-y-auto">
              {filteredFoods.slice(0, 10).map((food, index) => (
                <div
                  key={index}
                  onClick={() => selectFood(food)}
                  className="p-3 hover:bg-gray-100 dark:hover:bg-gray-600 cursor-pointer border-b border-gray-200 dark:border-gray-600 last:border-b-0"
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <div className="font-semibold text-gray-800 dark:text-white">
                        {food.nombre}
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">
                        {food.categoria && `${food.categoria} • `}{food.tipo}
                      </div>
                    </div>
                    <div className="text-right text-sm text-gray-600 dark:text-gray-400">
                      <div>{food.calorias} kcal</div>
                      <div>{food.carbohidratos}g C • {food.proteinas}g P • {food.grasas}g G</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Alimento seleccionado */}
      {selectedFood && (
        <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-lg border border-blue-200 dark:border-blue-700">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-xl font-bold text-gray-800 dark:text-white">
                {selectedFood.nombre}
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                {selectedFood.categoria && `${selectedFood.categoria} • `}{selectedFood.tipo}
              </p>
              <div className="mt-2 text-sm text-gray-700 dark:text-gray-300">
                <span className="font-semibold">Por 100g:</span> {selectedFood.calorias} kcal • 
                {selectedFood.carbohidratos}g C • {selectedFood.proteinas}g P • {selectedFood.grasas}g G
              </div>
            </div>
            <button
              onClick={() => toggleFavorite(selectedFood)}
              className={`text-2xl transition-transform hover:scale-110 ${
                favorites.some(f => f.nombre === selectedFood.nombre)
                  ? 'text-red-500' 
                  : 'text-gray-400 hover:text-red-500'
              }`}
            >
              {favorites.some(f => f.nombre === selectedFood.nombre) ? '❤️' : '🤍'}
            </button>
          </div>
        </div>
      )}

      {/* Cantidad */}
      <div className="mb-6">
        <label className="block text-gray-700 dark:text-gray-200 text-sm font-bold mb-2">
          Cantidad (gramos):
        </label>
        <input
          type="number"
          placeholder="Ej. 150"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition dark:text-white"
        />
        {selectedFood && quantity && (
          <div className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            <span className="font-semibold">Total:</span> {((selectedFood.calorias * parseFloat(quantity)) / 100).toFixed(1)} kcal • 
            {((selectedFood.carbohidratos * parseFloat(quantity)) / 100).toFixed(1)}g C • 
            {((selectedFood.proteinas * parseFloat(quantity)) / 100).toFixed(1)}g P • 
            {((selectedFood.grasas * parseFloat(quantity)) / 100).toFixed(1)}g G
          </div>
        )}
      </div>

      {/* Botón agregar */}
      <button
        onClick={handleAddFood}
        disabled={!selectedFood || !quantity}
        className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-300 font-bold text-lg shadow-lg transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
      >
        ➕ Agregar Alimento
      </button>

      {/* Favoritos */}
      {favorites.length > 0 && (
        <div className="mt-8">
          <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-4">
            ❤️ Mis Favoritos
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {favorites.slice(0, 6).map((food, index) => (
              <div
                key={index}
                onClick={() => selectFood(food)}
                className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 rounded-lg cursor-pointer hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
              >
                <div className="font-semibold text-gray-800 dark:text-white text-sm">
                  {food.nombre}
                </div>
                <div className="text-xs text-gray-600 dark:text-gray-400">
                  {food.calorias} kcal • {food.tipo}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Alimentos recientes */}
      {recentFoods.length > 0 && (
        <div className="mt-8">
          <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-4">
            ⏰ Recientes
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {recentFoods.slice(0, 6).map((food, index) => (
              <div
                key={index}
                onClick={() => selectFood(food)}
                className="p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-lg cursor-pointer hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors"
              >
                <div className="font-semibold text-gray-800 dark:text-white text-sm">
                  {food.nombre}
                </div>
                <div className="text-xs text-gray-600 dark:text-gray-400">
                  {food.calorias} kcal • {food.tipo}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Resumen del día */}
      <div className="mt-8 bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-900/20 dark:to-blue-900/20 p-6 rounded-lg border border-green-200 dark:border-green-700">
        <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-4">
          📊 Resumen del Día
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600 dark:text-green-400">
              {Number(dailySummary.calories).toFixed(0)}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Calorías</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
              {Number(dailySummary.carbs).toFixed(1)}g
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Carbohidratos</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-red-600 dark:text-red-400">
              {Number(dailySummary.protein).toFixed(1)}g
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Proteínas</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
              {Number(dailySummary.fat).toFixed(1)}g
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Grasas</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FoodDiaryEnhanced; 