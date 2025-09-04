import React, { useState, useEffect } from 'react';

const HomeForm = ({ onSave, toggleDarkMode, isDarkMode, onNavigate, employeeData, userData }) => {
  const [fullName, setFullName] = useState('');
  const [employeeNumber, setEmployeeNumber] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [showConfirmation, setShowConfirmation] = useState(false);

  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    // Priorizar datos del empleado autenticado
    if (employeeData && employeeData.employeeName) {
      setFullName(employeeData.employeeName);
      setEmployeeNumber(employeeData.employeeNumber || '');
      setPhoneNumber(employeeData.phoneNumber || '');
    } else if (userData && userData.firstName) {
      setFullName(userData.firstName);
      setEmployeeNumber(userData.employeeNumber || '');
      setPhoneNumber(userData.phoneNumber || '');
    } else {
      // Fallback a datos guardados en localStorage
      const savedData = JSON.parse(localStorage.getItem('employeeData'));
      if (savedData) {
        setFullName(savedData.fullName || '');
        setEmployeeNumber(savedData.employeeNumber || '');
        setPhoneNumber(savedData.phoneNumber || '');
      }
    }
  }, [employeeData, userData]);

  const handleSave = () => {
    setValidationError('');
    
    if (!fullName || !employeeNumber || !phoneNumber) {
      setValidationError('Por favor, llena todos los campos.');
      return;
    }
    if (!/^\d{10}$/.test(phoneNumber)) {
      setValidationError('Número de teléfono inválido. Debe contener 10 dígitos.');
      return;
    }
    const data = { fullName, employeeNumber, phoneNumber };
    localStorage.setItem('employeeData', JSON.stringify(data));
    onSave(data);
    setShowConfirmation(true);
    
    // Navegar a "Citas" después de mostrar confirmación
    setTimeout(() => {
      if (onNavigate) {
        onNavigate('citas');
      }
    }, 1500);
  };

  return (
    <div>
      <img src="/images/Hunter-logo.png" alt="Hunter Logo"
        className="mx-auto mb-4 w-[180px] md:w-[360px] animate-bounce"
        style={{ display: 'block', margin: '32px auto 16px auto', height: 'auto' }}
      />
      <div className={`relative p-6 rounded-2xl shadow-lg max-w-md mx-auto mt-8 animate-slide-in ${isDarkMode ? 'glass-effect-dark text-white' : 'glass-effect text-gray-800'}`}>
      <h2 className="text-2xl font-semibold mb-6 text-center">
        {employeeData?.employeeName ? `Bienvenido, ${employeeData.employeeName}` : 'Datos del Empleado'}
      </h2>
      
      <div className="mb-4">
        <label htmlFor="fullName" className="block text-sm font-medium mb-2">
          Nombre completo
        </label>
        <input
          type="text"
          id="fullName"
          className={`w-full px-4 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 transition ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white focus:ring-blue-400' : 'bg-gray-50 border-gray-300 text-gray-800 focus:ring-blue-500'}`}
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Ej. Juan Pérez"
        />
      </div>
      
      <div className="mb-4">
        <label htmlFor="employeeNumber" className="block text-sm font-medium mb-2">
          Número de empleado
        </label>
        <input
          type="text"
          id="employeeNumber"
          className={`w-full px-4 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 transition ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white focus:ring-blue-400' : 'bg-gray-50 border-gray-300 text-gray-800 focus:ring-blue-500'}`}
          value={employeeNumber}
          onChange={(e) => setEmployeeNumber(e.target.value)}
          placeholder="Ej. 12345"
        />
      </div>
      
      <div className="mb-6">
        <label htmlFor="phoneNumber" className="block text-sm font-medium mb-2">
          Número telefónico
        </label>
        <input
          type="text"
          id="phoneNumber"
          className={`w-full px-4 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 transition ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white focus:ring-blue-400' : 'bg-gray-50 border-gray-300 text-gray-800 focus:ring-blue-500'}`}
          value={phoneNumber}
          onChange={(e) => setPhoneNumber(e.target.value)}
          placeholder="Ej. 5512345678"
        />
      </div>
      
      {validationError && (
        <div className="mt-4 p-3 bg-red-100 text-red-700 rounded-lg text-center">
          {validationError}
        </div>
      )}

      <button
        onClick={handleSave}
        className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors shadow-md"
      >
        Guardar Datos
      </button>
      
      {showConfirmation && (
        <div className="mt-4 p-3 bg-green-100 text-green-700 rounded-lg text-center">
          ¡Información guardada con éxito!
        </div>
      )}
      
      <button
        onClick={toggleDarkMode}
        className={`w-full mt-4 py-3 rounded-lg font-semibold transition-colors shadow-md ${isDarkMode ? 'bg-yellow-500 text-gray-900 hover:bg-yellow-600' : 'bg-gray-700 text-white hover:bg-gray-900'}`}
      >
        {isDarkMode ? 'Modo Claro' : 'Modo Oscuro'}
      </button>
    </div>
    

  </div>
  );
};

export default HomeForm;