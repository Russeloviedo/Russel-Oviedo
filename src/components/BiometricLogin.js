export const getBiometricRegistration = (employeeNumber) => {
  try {
    // Lista de empleados registrados
    const registeredEmployees = JSON.parse(localStorage.getItem('biometricEmployees') || '[]');
    const currentEmployee = localStorage.getItem('currentEmployee');

    // Obtener el mapa de credenciales guardadas por empleado
    const map = JSON.parse(localStorage.getItem('biometricMap') || '{}');

    // ¿El empleado actual (guardado) está registrado?
    const hasCredIdForCurrent = currentEmployee ? !!map[String(currentEmployee)]?.credId : false;
    const isRegistered =
      !!currentEmployee &&
      registeredEmployees.includes(Number(currentEmployee)) &&
      hasCredIdForCurrent;

    // ¿El empleado pasado como argumento está registrado?
    let isRegisteredForEmployee = false;
    if (employeeNumber !== undefined && employeeNumber !== null && employeeNumber !== '') {
      const key = String(employeeNumber);
      const hasCredId = !!map[key]?.credId;
      isRegisteredForEmployee =
        registeredEmployees.includes(Number(employeeNumber)) && hasCredId;
    }

    return {
      registeredEmployees,       // Array con todos los empleados registrados
      currentEmployee,           // El empleado que está activo en localStorage
      isRegistered,              // Si el currentEmployee está registrado
      isRegisteredForEmployee    // Si el empleado pasado como argumento está registrado
    };
    } catch (error) {
    console.error('Error obteniendo registro biométrico:', error);
    return {
      registeredEmployees: [],
      currentEmployee: null,
      isRegistered: false,
      isRegisteredForEmployee: false
    };
  }
};
