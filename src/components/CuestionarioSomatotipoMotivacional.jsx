import React, { useState } from 'react';

const CuestionarioSomatotipoMotivacional = ({ onComplete }) => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    weight: '',
    age: '',
    height: '',
    gender: '',
    goal: ''
  });
  const [showResult, setShowResult] = useState(false);

  const goals = [
    {
      id: 'muscle_gain',
      title: 'Ganar Masa Muscular',
      description: 'Aumentar el tamaño y fuerza de los músculos',
      icon: '💪'
    },
    {
      id: 'weight_loss',
      title: 'Perder Peso',
      description: 'Reducir grasa corporal y bajar de peso',
      icon: '🔥'
    },
    {
      id: 'strength',
      title: 'Aumentar Fuerza',
      description: 'Mejorar la fuerza física y potencia',
      icon: '🏋️‍♂️'
    },
    {
      id: 'endurance',
      title: 'Mejorar Resistencia',
      description: 'Aumentar la capacidad cardiovascular',
      icon: '🏃‍♂️'
    },
    {
      id: 'general_fitness',
      title: 'Fitness General',
      description: 'Mantener una buena condición física general',
      icon: '⭐'
    }
  ];

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleGoalSelect = (goalId) => {
    // Validar que todos los campos estén completos
    if (!formData.firstName || !formData.lastName || !formData.weight || !formData.age || !formData.height || !formData.gender) {
      alert('Por favor, completa todos los datos personales antes de seleccionar tu objetivo.');
      return;
    }

    setFormData(prev => ({
      ...prev,
      goal: goalId
    }));
    setShowResult(true);
    
    const userData = {
      firstName: formData.firstName,
      lastName: formData.lastName,
      weight: parseFloat(formData.weight),
      age: parseInt(formData.age),
      height: parseFloat(formData.height),
      gender: formData.gender,
      goal: goalId
    };
    
    onComplete(userData);
  };

  const resetForm = () => {
    setFormData({
      firstName: '',
      lastName: '',
      weight: '',
      age: '',
      height: '',
      gender: '',
      goal: ''
    });
    setShowResult(false);
  };

  const getGoalDescription = (goalId) => {
    const goal = goals.find(g => g.id === goalId);
    return goal ? goal.title : '';
  };

  const getGoalIcon = (goalId) => {
    const goal = goals.find(g => g.id === goalId);
    return goal ? goal.icon : '';
  };

  if (showResult) {
    return (
      <div className="max-w-4xl mx-auto p-8 bg-gradient-to-br from-gray-50/90 to-white/90 backdrop-blur-sm rounded-3xl shadow-2xl">
        <div className="text-center mb-8">
          <div className="text-6xl mb-4">🎯</div>
          <h2 className="text-4xl font-bold mb-2 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            ¡Perfil Creado Exitosamente!
          </h2>
          <div className="w-24 h-1 bg-gradient-to-r from-blue-500 to-purple-500 mx-auto rounded-full"></div>
        </div>
        
        <div className="grid md:grid-cols-2 gap-8 mb-8">
          <div className="bg-white p-6 rounded-2xl shadow-lg border-l-4 border-blue-500">
            <h3 className="text-2xl font-bold mb-4 text-blue-600 flex items-center">
              <span className="mr-2">👤</span>
              Tus Datos
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Nombre:</span>
                <span className="font-semibold">{formData.firstName} {formData.lastName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Peso:</span>
                <span className="font-semibold">{formData.weight} kg</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Edad:</span>
                <span className="font-semibold">{formData.age} años</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Altura:</span>
                <span className="font-semibold">{formData.height} cm</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Género:</span>
                <span className="font-semibold">{formData.gender === 'male' ? 'Hombre' : 'Mujer'}</span>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-lg border-l-4 border-green-500">
            <h3 className="text-2xl font-bold mb-4 text-green-600 flex items-center">
              <span className="mr-2">🎯</span>
              Tu Objetivo
            </h3>
            <div className="text-center">
              <div className="text-4xl mb-2">{getGoalIcon(formData.goal)}</div>
              <div className="text-xl font-bold text-gray-800">{getGoalDescription(formData.goal)}</div>
            </div>
          </div>
        </div>

        <div className="text-center space-x-4">
          <button
            onClick={resetForm}
            className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-8 py-4 rounded-xl font-semibold hover:from-blue-600 hover:to-blue-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1"
          >
            🔄 Cambiar Datos
          </button>
          <button
            onClick={() => {
              const userData = {
                firstName: formData.firstName,
                lastName: formData.lastName,
                weight: parseFloat(formData.weight),
                age: parseInt(formData.age),
                height: parseFloat(formData.height),
                gender: formData.gender,
                goal: formData.goal
              };
              onComplete(userData);
            }}
            className="bg-gradient-to-r from-green-500 to-green-600 text-white px-8 py-4 rounded-xl font-semibold hover:from-green-600 hover:to-green-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1"
          >
            ✅ Continuar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-8 bg-gradient-to-br from-gray-50/90 to-white/90 backdrop-blur-sm rounded-3xl shadow-2xl">
      <div className="text-center mb-8">
        <h2 className="text-4xl font-bold mb-4 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          🏋️‍♂️ Perfil de Usuario
        </h2>
        <p className="text-gray-600 text-lg mb-6">
          Completa tus datos para personalizar tu experiencia de entrenamiento
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8 mb-8">
        {/* Datos Personales */}
        <div className="space-y-6">
          <h3 className="text-2xl font-bold text-gray-800 mb-4">📊 Datos Personales</h3>
          
          <div>
            <label className="block text-gray-700 font-semibold mb-2">Nombre</label>
            <input
              type="text"
              value={formData.firstName}
              onChange={(e) => handleInputChange('firstName', e.target.value)}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors"
              placeholder="Ej: Juan"
            />
          </div>

          <div>
            <label className="block text-gray-700 font-semibold mb-2">Apellido</label>
            <input
              type="text"
              value={formData.lastName}
              onChange={(e) => handleInputChange('lastName', e.target.value)}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors"
              placeholder="Ej: Pérez"
            />
          </div>

          <div>
            <label className="block text-gray-700 font-semibold mb-2">Peso (kg)</label>
            <input
              type="number"
              value={formData.weight}
              onChange={(e) => handleInputChange('weight', e.target.value)}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors"
              placeholder="Ej: 70"
              min="30"
              max="300"
            />
          </div>

          <div>
            <label className="block text-gray-700 font-semibold mb-2">Edad (años)</label>
            <input
              type="number"
              value={formData.age}
              onChange={(e) => handleInputChange('age', e.target.value)}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors"
              placeholder="Ej: 25"
              min="13"
              max="100"
            />
          </div>

          <div>
            <label className="block text-gray-700 font-semibold mb-2">Altura (cm)</label>
            <input
              type="number"
              value={formData.height}
              onChange={(e) => handleInputChange('height', e.target.value)}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors"
              placeholder="Ej: 175"
              min="100"
              max="250"
            />
          </div>

          <div>
            <label className="block text-gray-700 font-semibold mb-2">Género</label>
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => handleInputChange('gender', 'male')}
                className={`p-4 rounded-xl border-2 transition-all duration-300 ${
                  formData.gender === 'male'
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-200 hover:border-blue-300'
                }`}
              >
                <div className="text-2xl mb-2">👨</div>
                <div className="font-semibold">Hombre</div>
              </button>
              <button
                onClick={() => handleInputChange('gender', 'female')}
                className={`p-4 rounded-xl border-2 transition-all duration-300 ${
                  formData.gender === 'female'
                    ? 'border-pink-500 bg-pink-50 text-pink-700'
                    : 'border-gray-200 hover:border-pink-300'
                }`}
              >
                <div className="text-2xl mb-2">👩</div>
                <div className="font-semibold">Mujer</div>
              </button>
            </div>
          </div>
        </div>

        {/* Objetivo */}
        <div>
          <h3 className="text-2xl font-bold text-gray-800 mb-4">🎯 ¿Cuál es tu objetivo?</h3>
          <div className="space-y-4">
            {goals.map((goal) => (
              <button
                key={goal.id}
                onClick={() => handleGoalSelect(goal.id)}
                className="w-full p-4 text-left bg-white border-2 border-gray-200 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
              >
                <div className="flex items-center">
                  <div className="text-3xl mr-4">{goal.icon}</div>
                  <div>
                    <div className="font-bold text-lg text-gray-800 mb-1">
                      {goal.title}
                    </div>
                    <div className="text-gray-600 text-sm">
                      {goal.description}
                    </div>
                  </div>
                </div>
      </button>
            ))}
          </div>
        </div>
      </div>

      <div className="text-center">
        <p className="text-gray-500 text-sm">
          💡 Completa todos los campos (nombre, apellido, datos personales) y selecciona tu objetivo para continuar
        </p>
      </div>
    </div>
  );
};

export default CuestionarioSomatotipoMotivacional;

