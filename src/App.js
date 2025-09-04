import React, { useState, useEffect, useRef, useCallback } from 'react';
import LayoutHeader from './components/LayoutHeader';
import LayoutFooter from './components/LayoutFooter';

// Componentes de Agendamiento
import HomeForm from './components/HomeForm';
import AppointmentScheduler from './components/AppointmentScheduler';
import MyAppointments from './components/MyAppointments';
import AllAppointmentsTable from './components/AllAppointmentsTable';

// Componentes de Rutinas
import CuestionarioSomatotipoMotivacional from "./components/CuestionarioSomatotipoMotivacional";

import DashboardWelcomeCard from './components/DashboardWelcomeCard';
import RoutineDisplay from './components/RoutineDisplay';
import RoutineHistory from './components/RoutineHistory';
import UserProfile from './components/UserProfile';
import NavigationMenu from './components/NavigationMenu';
import LoadingSpinner from './components/LoadingSpinner';

import MeasurementsInput from './components/MeasurementsInput';
import MeasurementsHistory from './components/MeasurementsHistory';

import FoodDiaryEnhanced from './components/FoodDiaryEnhanced';
import FoodDiarySummary from './components/FoodDiarySummary';
import FitnessBackground from './components/FitnessBackground';

import { getMuscleGroupForDay, generateRoutine } from './utils/helpers';
// import { initializeAuth } from './services/supabaseAuthService'; // ELIMINADO - No se usa
import { incrementGlobalUsageStat } from './services/statsService';
import { incrementHybridUsageStat } from './services/hybridStatsService';

import HealthyRunnerGame from './components/HealthyRunnerGame';
// import AIAssistant from './components/AIAssistant'; // ELIMINADO - Asistente virtual removido
import SuplementosMain from './components/SuplementosMain';
import SuplementosPedir from './components/SuplementosPedir';
import SuplementosAdmins from './components/SuplementosAdmins';
import SuplementosNominas from './components/SuplementosNominas';
import CustomizeWorkout from './components/CustomizeWorkout';
import RoutinesPage from './components/RoutinesPage';
import StatisticsPage from './components/StatisticsPage';
import FirestoreConnectionTest from './components/FirestoreConnectionTest';
import FirebaseBasicTest from './components/FirebaseBasicTest';
// import SupabaseTest from './components/SupabaseTest'; // ELIMINADO - No se usa
import CalendarConnectionTest from './components/CalendarConnectionTest';
import HybridSystemDemo from './components/HybridSystemDemo';
import PureNativeBiometricLogin from './components/PureNativeBiometricLogin';
import FirebaseTest from './components/FirebaseTest';

const App = () => {
  // Estados para Agendamiento
  const [currentPage, setCurrentPage] = useState('loading');
  const [employeeData, setEmployeeData] = useState(null);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const appContainerRef = useRef(null);

  // Estados para Rutinas y Autenticación

  const [userData, setUserData] = useState(null);
  const [currentRoutine, setCurrentRoutine] = useState(null);
  const [routineHistory, setRoutineHistory] = useState([]);

  const [measurementsHistory, setMeasurementsHistory] = useState([]);
  const [foodDiary, setFoodDiary] = useState({});
  const [dailyNutrientSummary, setDailyNutrientSummary] = useState({ calories: 0, carbs: 0, fat: 0, protein: 0 });

  const [authLoading, setAuthLoading] = useState(true);


  // Estado para la subruta de suplementos
  const [suplementosSection, setSuplementosSection] = useState('main');
  const [currentUserId, setCurrentUserId] = useState('default_user');
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // ⚙️ Generar o recuperar un userId único por navegador (side-effect movido a useEffect)
  useEffect(() => {
    if (typeof window !== 'undefined' && window.localStorage) {
      if (!localStorage.getItem('userId')) {
        localStorage.setItem('userId', `${Date.now()}_${Math.floor(Math.random()*1e8)}`);
      }
    }
  }, []);


  // Inicialización y Autenticación
  useEffect(() => {
    // 🔄 SISTEMA DE VERSIONES TEMPORALMENTE DESACTIVADO
    // const appVersion = '1.1.0'; // 🚀 DEPLOY v1.1.0 - Sistema de autenticación con nombres reales
    // const savedVersion = localStorage.getItem('appVersion');
    
    // if (savedVersion !== appVersion) {
    //   console.log('🔄 Nueva versión detectada, limpiando autenticación...');
    //   localStorage.removeItem('employeeData');
    //   localStorage.removeItem('currentUserId');
    //   // Limpiar todos los datos de usuario
    //   Object.keys(localStorage).forEach(key => {
    //     if (key.startsWith('gymUserData_')) {
    //       localStorage.removeItem(key);
    //     }
    //   });
    //   localStorage.setItem('appVersion', appVersion);
    //   setIsAuthenticated(false);
    //   setCurrentUserId('default_user');
    //   console.log('✅ Autenticación limpiada, usuario debe hacer login nuevamente');
    //   return;
    // }
    
    // Verificar si ya hay un empleado autenticado (lecturas seguras)
    try {
      const savedDataRaw = localStorage.getItem('employeeData');
      if (savedDataRaw) {
        const savedData = JSON.parse(savedDataRaw);
        setEmployeeData(savedData);
        setIsAuthenticated(true);
        setCurrentUserId(savedData.employeeNumber);
      }
    } catch (e) {
      console.error('Error leyendo employeeData de localStorage:', e);
    }
    
    // Cargar modo oscuro (lectura segura)
    try {
      const storedDarkModeRaw = localStorage.getItem('darkMode');
      if (storedDarkModeRaw) {
        setIsDarkMode(JSON.parse(storedDarkModeRaw));
      }
    } catch (e) {
      console.error('Error leyendo darkMode de localStorage:', e);
    }

    // Inicializar autenticación biométrica (sin Supabase)
    const initAuth = async () => {
      // Verificar si hay datos de empleado en localStorage (autenticación biométrica)
      const storedEmployeeData = localStorage.getItem('employeeData');
      const storedUserId = localStorage.getItem('currentUserId');
      
      if (storedUserId) {
        console.log('✅ Usuario ya autenticado con ID:', storedUserId);
        
        // Cargar datos del usuario autenticado
        try {
          if (storedEmployeeData) {
            const parsedEmployeeData = JSON.parse(storedEmployeeData); // <- renombrado para no sombrear
            setEmployeeData(parsedEmployeeData);
            console.log('✅ employeeData cargado del localStorage:', parsedEmployeeData);
          } else {
            console.log('⚠️ No hay employeeData, pero el usuario está autenticado');
            // Buscar el nombre real del empleado en la base de datos
            import('./data/employees').then(({ findEmployeeByNumber }) => {
              const realEmployee = findEmployeeByNumber(storedUserId);
              const employeeName = realEmployee ? realEmployee.name : `Empleado ${storedUserId}`;
              
              const basicEmployeeData = {
                employeeNumber: storedUserId,
                employeeName: employeeName,
                phoneNumber: ''
              };
              setEmployeeData(basicEmployeeData);
              // Guardar en localStorage para futuras sesiones
              localStorage.setItem('employeeData', JSON.stringify(basicEmployeeData));
              console.log('✅ Datos del empleado creados con nombre real:', employeeName);
            }).catch(error => {
              console.warn('⚠️ No se pudo cargar la base de datos de empleados:', error);
              // Fallback a nombre genérico
              const basicEmployeeData = {
                employeeNumber: storedUserId,
                employeeName: `Empleado ${storedUserId}`,
                phoneNumber: ''
              };
              setEmployeeData(basicEmployeeData);
              localStorage.setItem('employeeData', JSON.stringify(basicEmployeeData));
            });
          }
          
          setCurrentUserId(storedUserId);
          setIsAuthenticated(true);
          
          // Cargar userData si existe
          const storedUserData = localStorage.getItem(`gymUserData_${storedUserId}`);
          if (storedUserData) {
            const parsedUserData = JSON.parse(storedUserData);
            setUserData(parsedUserData);
            console.log('✅ userData cargado del localStorage:', parsedUserData);
          }
          
          // SIEMPRE navegar a "Datos de empleado" cuando hay usuario autenticado
          setCurrentPage('home');
          console.log('🚀 Navegando a página de inicio (Datos de empleado) para usuario autenticado');
        } catch (parseError) {
          console.error('❌ Error parseando datos del empleado:', parseError);
          // Aún así, ir a "Datos de empleado" si hay usuario autenticado
          setCurrentPage('home');
        }
        
        setAuthLoading(false);
        return () => {};
      }
      
      // Solo ir al login si NO hay usuario autenticado
      console.log('🔐 No hay usuario autenticado, navegando al login');
      setCurrentPage('login');
      setAuthLoading(false);
      return () => {};
    };
    
    let authCleanup = () => {};
    initAuth().then(cleanup => {
      authCleanup = cleanup;
    });
    
    // Cleanup function
    return () => {
      if (typeof authCleanup === 'function') {
        authCleanup();
      }
    };
  }, []);

  useEffect(() => {
    // persistencia segura de darkMode
    try {
      localStorage.setItem('darkMode', JSON.stringify(isDarkMode));
    } catch (error) {
      console.warn('No se pudo guardar darkMode:', error);
    }
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Sincronizar historial cuando cambie
  useEffect(() => {
    console.log('App - routineHistory changed:', routineHistory);
    console.log('App - routineHistory length:', routineHistory.length);
  }, [routineHistory]);

  // ✅ Evitar setState durante render: si está autenticado y la página es 'loading', redirigir vía efecto
  useEffect(() => {
    if (!authLoading && isAuthenticated && currentPage === 'loading') {
      setCurrentPage('home');
    }
  }, [authLoading, isAuthenticated, currentPage]);

  // Funciones para Rutinas
  const calculateDailySummary = (diary) => {
    let totalCalories = 0;
    let totalCarbs = 0;
    let totalFat = 0;
    let totalProtein = 0;

    Object.values(diary).forEach(mealEntries => {
      mealEntries.forEach(entry => {
        totalCalories += Number(entry.calories) || 0;
        totalCarbs += Number(entry.carbs) || 0;
        totalFat += Number(entry.fat) || 0;
        totalProtein += Number(entry.protein) || 0;
      });
    });
    setDailyNutrientSummary({
      calories: Number(totalCalories),
      carbs: Number(totalCarbs),
      fat: Number(totalFat),
      protein: Number(totalProtein),
    });
  };

  // Función de utilidad para sincronizar datos del localStorage
  const syncDataFromLocalStorage = useCallback((userId) => {
    if (!userId) return;
    
    console.log('App - Syncing data for userId:', userId);
    
    try {
      const storedUserData = JSON.parse(localStorage.getItem(`gymUserData_${userId}`) || 'null');
      const storedRoutineHistory = JSON.parse(localStorage.getItem(`gymRoutineHistory_${userId}`) || '[]');
      const storedMeasurementsHistory = JSON.parse(localStorage.getItem(`gymMeasurementsHistory_${userId}`) || '[]');
      const storedFoodDiary = JSON.parse(localStorage.getItem(`gymFoodDiary_${userId}_${new Date().toDateString()}`) || '{}');

      console.log('App - Synced data:', {
        userData: storedUserData,
        routineHistory: storedRoutineHistory,
        measurementsHistory: storedMeasurementsHistory,
        foodDiary: storedFoodDiary
      });

      setUserData(storedUserData);
      setRoutineHistory(storedRoutineHistory);
      setMeasurementsHistory(storedMeasurementsHistory);
      setFoodDiary(storedFoodDiary);
      calculateDailySummary(storedFoodDiary);
      
      return {
        userData: storedUserData,
        routineHistory: storedRoutineHistory,
        measurementsHistory: storedMeasurementsHistory,
        foodDiary: storedFoodDiary
      };
    } catch (error) {
      console.error('App - Error syncing data from localStorage:', error);
      return null;
    }
  }, []);

  // Monitorear cambios en currentPage
  useEffect(() => {
    console.log('App - currentPage changed to:', currentPage);
  }, [currentPage]);

  // Sincronizar datos cuando se navega a páginas específicas
  useEffect(() => {
    const userId = currentUserId;
    
    if (userId && ['history', 'measurementsHistory', 'profile'].includes(currentPage)) {
      console.log('App - Syncing data for page:', currentPage);
      syncDataFromLocalStorage(userId);
    }
  }, [currentPage, currentUserId, syncDataFromLocalStorage]);

  // Función para guardar estadísticas de toda la semana actual
  const saveWeeklyStats = useCallback(async () => {
    try {
      let userId = currentUserId;
      
      if (userId) {
        // Guardar estadísticas para toda la semana actual
        await incrementGlobalUsageStat('semana_completa', userId);
        console.log('Estadísticas de la semana completa guardadas');
      }
    } catch (error) {
      console.error('Error al guardar estadísticas semanales:', error);
    }
  }, [currentUserId]);

  // Guardar estadísticas de la semana completa cuando el usuario esté activo
  useEffect(() => {
    let userId = currentUserId;
    
    if (userId) {
      // Guardar estadísticas iniciales de la semana
      saveWeeklyStats();
      
      // Guardar estadísticas cada 5 minutos mientras el usuario esté activo
      const interval = setInterval(() => {
        saveWeeklyStats();
      }, 5 * 60 * 1000); // 5 minutos
      
      return () => clearInterval(interval);
    }
  }, [currentUserId, saveWeeklyStats]);

  // Función para manejar autenticación exitosa desde la portería
  const handleAuthenticationSuccess = (employeeData) => {
    console.log('🔐 Autenticación exitosa desde portería:', employeeData);
    console.log('🔍 employeeName recibido:', employeeData.employeeName);
    console.log('🔍 employeeNumber recibido:', employeeData.employeeNumber);
    console.log('🔍 employee object recibido:', employeeData.employee);
    
    // Establecer empleado autenticado
    console.log('🔐 Estableciendo estado de autenticación...');
    setIsAuthenticated(true);
    setCurrentUserId(employeeData.employeeNumber);
    console.log('✅ Estado establecido - isAuthenticated:', true, 'currentUserId:', employeeData.employeeNumber);
    
    // Crear datos del empleado con el nombre real de la base de datos
    const employeeInfo = {
      employeeNumber: employeeData.employeeNumber,
      employeeName: employeeData.employee?.name || employeeData.employeeName || `Empleado ${employeeData.employeeNumber}`,
      phoneNumber: ''
    };
    
    // Guardar datos del empleado
    setEmployeeData(employeeInfo);
    localStorage.setItem('employeeData', JSON.stringify(employeeInfo));
    
    // Crear userData automáticamente con el nombre real del empleado
    if (employeeInfo.employeeName) {
      console.log('✅ Creando userData con nombre real:', employeeInfo.employeeName);
      const newUserData = {
        firstName: employeeInfo.employeeName,
        lastName: '',
        age: 25,
        gender: 'masculino',
        weight: 70,
        height: 170,
        goal: 'general_fitness',
        bodyType: 'mesomorfo'
      };
      console.log('📝 userData creado:', newUserData);
      setUserData(newUserData);
      localStorage.setItem(`gymUserData_${employeeData.employeeNumber}`, JSON.stringify(newUserData));
    } else {
      console.log('❌ No se pudo obtener el nombre del empleado');
    }
    
    // Navegar al dashboard después del login exitoso para permitir acceso a todas las funciones
    console.log('🚀 Navegando al Dashboard...');
    setCurrentPage('dashboard');
    console.log('✅ Navegación completada - currentPage establecido como:', 'dashboard');
  };

  // Funciones para Agendamiento
  const handleSaveEmployeeData = (data) => {
    setEmployeeData(data);
    localStorage.setItem('employeeData', JSON.stringify(data));
    
    // 🔄 REDIRIGIR AUTOMÁTICAMENTE A "CITAS" Y ABRIR EL CALENDARIO
    console.log('✅ Datos de empleado guardados, redirigiendo a citas...');
    setCurrentPage('schedule'); // <-- antes: 'citas' (no existía en render)
  };

  const toggleDarkMode = () => {
    setIsDarkMode((prevMode) => !prevMode);
  };

  // 🧹 Función para limpiar forzadamente la autenticación (útil para testing)
  const forceLogout = () => {
    console.log('🧹 Forzando logout y limpieza de datos...');
    localStorage.removeItem('employeeData');
    localStorage.removeItem('currentUserId');
    localStorage.removeItem('appVersion');
    // Limpiar todos los datos de usuario
    Object.keys(localStorage).forEach(key => {
      if (key.startsWith('gymUserData_')) {
        localStorage.removeItem(key);
      }
    });
    setIsAuthenticated(false);
    setCurrentUserId('default_user');
    setCurrentPage('loading');
    console.log('✅ Logout forzado completado');
  };

  // 🌐 Exponer función globalmente para uso desde consola
  React.useEffect(() => {
    window.forceLogout = forceLogout;
    return () => {
      delete window.forceLogout;
    };
  }, []);

  // 🔍 Monitorear cambios en currentPage para debugging
  React.useEffect(() => {
    console.log('🔄 currentPage cambió a:', currentPage);
  }, [currentPage]);

  



  const handleOnboardingComplete = (data) => {
    setUserData(data);
    
    let userId = currentUserId;
    
    localStorage.setItem(`gymUserData_${userId}`, JSON.stringify(data));
    setCurrentPage('home');
  };

  const handleStartRoutine = () => {
    if (!userData) {
      // En lugar de forzar onboarding, crear datos básicos por defecto
      const defaultUserData = {
        firstName: `Empleado ${currentUserId}`,
        lastName: '',
        age: 25,
        gender: 'masculino',
        weight: 70,
        height: 170,
        goal: 'general_fitness',
        bodyType: 'mesomorfo'
      };
      setUserData(defaultUserData);
      
      // Guardar datos por defecto
      let userId = currentUserId;
      localStorage.setItem(`gymUserData_${userId}`, JSON.stringify(defaultUserData));
    }

    // Generar rutina aleatoria en lugar de seguir patrón de días
    const dayIndex = Math.floor(Math.random() * 6); // 0-5 (excluyendo domingo/descanso)

    // Mapear objetivos del onboarding a los del sistema de rutinas
    const goalMapping = {
      'muscle_gain': 'masa',
      'weight_loss': 'peso',
      'strength': 'definicion',
      'endurance': 'definicion',
      'general_fitness': 'masa'
    };

    const mappedGoal = goalMapping[userData?.goal] || 'masa';
    const gender = userData?.gender || 'masculino';

    const muscleGroup = getMuscleGroupForDay(gender, userData?.bodyType, mappedGoal, dayIndex);
    const routine = generateRoutine(gender, mappedGoal, muscleGroup);
    
    setCurrentRoutine(routine);
    setCurrentPage('routine');
  };

  const handleStartCustomRoutine = (selectedMuscles) => {
    if (!userData) {
      // En lugar de forzar onboarding, crear datos básicos por defecto
      const defaultUserData = {
        firstName: `Empleado ${currentUserId}`,
        lastName: '',
        age: 25,
        gender: 'masculino',
        weight: 70,
        height: 170,
        goal: 'general_fitness',
        bodyType: 'mesomorfo'
      };
      setUserData(defaultUserData);
      
      // Guardar datos por defecto
      let userId = currentUserId;
      localStorage.setItem(`gymUserData_${userId}`, JSON.stringify(defaultUserData));
    }

    // Mapear objetivos del onboarding a los del sistema de rutinas
    const goalMapping = {
      'muscle_gain': 'masa',
      'weight_loss': 'peso',
      'strength': 'definicion',
      'endurance': 'definicion',
      'general_fitness': 'masa'
    };

    const mappedGoal = goalMapping[userData?.goal] || 'masa';
    const gender = userData?.gender || 'masculino';

    // Crear rutina personalizada con los músculos seleccionados
    const customRoutine = selectedMuscles.map(muscle => {
      // Crear un objeto muscleGroup para cada músculo seleccionado
      const muscleGroup = {
        primary: muscle,
        secondary: null,
        tertiary: null,
        focus: 'Entrenamiento personalizado'
      };
      
      const routineForMuscle = generateRoutine(gender, mappedGoal, muscleGroup);
      
      // Retornar solo el primer grupo muscular (que contiene el músculo seleccionado)
      return routineForMuscle[0] || {
        muscle: muscle,
        exercises: [],
        focus: 'Entrenamiento personalizado'
      };
    });
    
    setCurrentRoutine(customRoutine);
    setCurrentPage('routine');
  };

  const handleFinishRoutine = (completedRoutine, overallScore, muscleScores) => {
    console.log('App - handleFinishRoutine called');
    console.log('App - completedRoutine:', completedRoutine);
    console.log('App - overallScore:', overallScore);
    console.log('App - muscleScores:', muscleScores);

    console.log('App - current routineHistory:', routineHistory);
    
    let userId = currentUserId;
    
    if (completedRoutine && userId) {
      const newHistory = [...routineHistory, {
        date: new Date().toISOString(),
        routine: completedRoutine,
        overallScore: overallScore,
        muscleScores: muscleScores,
      }];
      
      console.log('App - newHistory created:', newHistory);
      
      // Guardar en estado y localStorage
      setRoutineHistory(newHistory);
      localStorage.setItem(`gymRoutineHistory_${userId}`, JSON.stringify(newHistory));
      
      console.log('App - History saved to localStorage');
      console.log('App - localStorage key:', `gymRoutineHistory_${userId}`);
      console.log('App - localStorage value:', localStorage.getItem(`gymRoutineHistory_${userId}`));
      
      // Verificar que se guardó correctamente
      const verification = localStorage.getItem(`gymRoutineHistory_${userId}`);
      console.log('App - Verification of saved data:', verification);
      
      setCurrentRoutine(null);
      setCurrentPage('history');
    } else {
      console.error('App - Error: No completedRoutine or no userId');
    }
  };



  const handleLogout = async () => {
    try {
      // Cerrar sesión y volver al portón de seguridad
      setIsAuthenticated(false);
      
      setUserData(null);
      setCurrentRoutine(null);
      setRoutineHistory([]);
      setMeasurementsHistory([]);
      setFoodDiary({});
      setDailyNutrientSummary({ calories: 0, carbs: 0, fat: 0, protein: 0 });
      
      // Limpiar localStorage
      const userId = currentUserId;
      if (userId) {
        localStorage.removeItem(`gymUserData_${userId}`);
        localStorage.removeItem(`gymRoutineHistory_${userId}`);
        localStorage.removeItem(`gymMeasurementsHistory_${userId}`);
        localStorage.removeItem(`gymFoodDiary_${userId}_${new Date().toDateString()}`);
      }
      
      // Limpiar datos del empleado
      localStorage.removeItem('employeeData');
      
      // No establecer página específica, el portón se mostrará automáticamente
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
    }
  };

  const handleDeleteUserData = () => {
    let userId = currentUserId;
    
    localStorage.removeItem(`gymUserData_${userId}`);
    localStorage.removeItem('employeeData');
    localStorage.removeItem('appointments');
    localStorage.removeItem('favoriteFoods');
    localStorage.removeItem('recentFoods');
    setUserData(null);
    setEmployeeData(null);
    setCurrentPage('home');
  };

  const handleSaveMeasurements = (newMeasurement) => {
    let userId = currentUserId;
    
    if (userId) {
      const updatedHistory = [...measurementsHistory, newMeasurement];
      setMeasurementsHistory(updatedHistory);
      localStorage.setItem(`gymMeasurementsHistory_${userId}`, JSON.stringify(updatedHistory));
      
      console.log('App - Measurements saved to localStorage');
      console.log('App - localStorage key:', `gymMeasurementsHistory_${userId}`);
      console.log('App - localStorage value:', localStorage.getItem(`gymMeasurementsHistory_${userId}`));
      
      setCurrentPage('measurementsHistory');
    } else {
      console.error('App - Error: No userId for saving measurements');
    }
  };

  const handleSaveFoodEntry = (mealType, entry) => {
    let userId = currentUserId;
    
    if (userId) {
      const updatedFoodDiary = {
        ...foodDiary,
        [mealType]: [...(foodDiary[mealType] || []), entry],
      };
      setFoodDiary(updatedFoodDiary);
      localStorage.setItem(`gymFoodDiary_${userId}_${new Date().toDateString()}`, JSON.stringify(updatedFoodDiary));
      calculateDailySummary(updatedFoodDiary);
      
      console.log('App - Food entry saved to localStorage');
      console.log('App - localStorage key:', `gymFoodDiary_${userId}_${new Date().toDateString()}`);
    } else {
      console.error('App - Error: No userId for saving food entry');
    }
  };



  // Función de navegación segura que verifica autenticación
  const handleSecureNavigation = (page) => {
    // NO forzar onboarding automáticamente - permitir navegación libre
    // El usuario puede acceder al onboarding manualmente si lo desea
    
    // Recargar datos específicos antes de navegar a ciertas páginas
    if (currentUserId && ['history', 'measurementsHistory', 'profile'].includes(page)) {
      console.log('App - Pre-loading data for navigation to:', page);
      syncDataFromLocalStorage(currentUserId);
    }
    
    // Si todo está bien, permitir la navegación
    setCurrentPage(page);
  };

  // Función para incrementar contador de sección o acción usando localStorage (GLOBAL)
  async function incrementUsageStat(section) {
    try {
      let userId = currentUserId;
      
      if (userId) {
        // Usar el servicio híbrido que sincroniza con Firestore
        await incrementHybridUsageStat(section, userId, userData);
        
        // También mantener compatibilidad con el servicio local
        await incrementGlobalUsageStat(section, userId);
      }
    } catch (error) {
      console.error('Error al incrementar estadísticas:', error);
    }
  }

  // Renderizado de páginas
  const renderPage = () => {
    // Mostrar loading mientras se verifica la autenticación
    if (authLoading) {
      return <LoadingSpinner />;
    }
    
    // NO setState en render. Si está 'loading', solo mostramos spinner; el efecto hará la redirección.
    if (currentPage === 'loading') {
      // Si el usuario está autenticado, ir a "Datos de empleado" (migrado a useEffect arriba)
      return <LoadingSpinner />;
    }


    if (currentPage === 'onboarding') {
      return <CuestionarioSomatotipoMotivacional onComplete={handleOnboardingComplete} />;
    }
    if (currentPage === 'dashboard') {
      // Crear datos por defecto si no existen
      if (!userData || !userData.firstName) {
        const defaultUserData = {
          firstName: `Empleado ${currentUserId}`,
          lastName: '',
          age: 25,
          gender: 'masculino',
          weight: 70,
          height: 170,
          goal: 'general_fitness',
          bodyType: 'mesomorfo'
        };
        setUserData(defaultUserData);
        
        // Guardar datos por defecto
        let userId = currentUserId;
        localStorage.setItem(`gymUserData_${userId}`, JSON.stringify(defaultUserData));
      }
      
      console.log('🏠 Dashboard - userData:', userData);
      console.log('🏠 Dashboard - userName que se mostrará:', userData?.firstName || `Empleado ${currentUserId}`);
      return (
        <DashboardWelcomeCard
          userName={userData?.firstName || `Empleado ${currentUserId}`}
          userData={userData || {}}
          onStartRoutine={handleStartRoutine}
          onNavigate={handleSecureNavigation}
        />
      );
    }

    // Páginas de Agendamiento
    if (currentPage === 'home') {
      return <HomeForm 
        onSave={handleSaveEmployeeData} 
        toggleDarkMode={toggleDarkMode} 
        isDarkMode={isDarkMode} 
        onNavigate={handleSecureNavigation}
        employeeData={employeeData}
        userData={userData}
      />;
    }
    if (currentPage === 'schedule') {
      return <AppointmentScheduler employeeData={employeeData} isDarkMode={isDarkMode} onNavigate={handleSecureNavigation} />;
    }
    if (currentPage === 'myAppointments') {
      return <MyAppointments employeeData={employeeData} onShowAllAppointments={() => handleSecureNavigation('allAppointmentsTable')} isDarkMode={isDarkMode} />;
    }
    if (currentPage === 'allAppointmentsTable') {
      return <AllAppointmentsTable isDarkMode={isDarkMode} />;
    }

    if (currentPage === 'routine') {
      incrementUsageStat('rutinas');
      return <RoutineDisplay routine={currentRoutine} onFinishRoutine={handleFinishRoutine} />;
    }
    if (currentPage === 'customize') {
      return <CustomizeWorkout onStartCustomRoutine={handleStartCustomRoutine} onNavigate={handleSecureNavigation} />;
    }
    if (currentPage === 'routines') {
      incrementUsageStat('rutinas');
      return <RoutinesPage 
        onNavigate={handleSecureNavigation} 
        onStartRoutine={handleStartRoutine}
        userData={userData}
        currentUserId={currentUserId}
      />;
    }

    if (currentPage === 'history') {
      return <RoutineHistory history={routineHistory} onGoHome={() => setCurrentPage('home')} />;
    }
    if (currentPage === 'profile') {
      incrementUsageStat('perfil');
      // Crear datos por defecto si no existen
      if (!userData || !userData.firstName) {
        const defaultUserData = {
          firstName: `Empleado ${currentUserId}`,
          lastName: '',
          age: 25,
          gender: 'masculino',
          weight: 70,
          height: 170,
          goal: 'general_fitness',
          bodyType: 'mesomorfo'
        };
        setUserData(defaultUserData);
        
        // Guardar datos por defecto
        let userId = currentUserId;
        localStorage.setItem(`gymUserData_${userId}`, JSON.stringify(defaultUserData));
      }
      
      return <UserProfile userData={userData || {}} onDeleteData={handleDeleteUserData} onLogout={handleLogout} onNavigate={handleSecureNavigation} />;
    }
    if (currentPage === 'statistics') {
      return <StatisticsPage onNavigate={handleSecureNavigation} />;
    }
    if (currentPage === 'firestore-test') {
      return <FirestoreConnectionTest />;
    }
    if (currentPage === 'firebase-basic-test') {
      return <FirebaseBasicTest />;
    }
    if (currentPage === 'measurements') {
      incrementUsageStat('medidas');
      return <MeasurementsInput onSaveMeasurements={handleSaveMeasurements} onShowHistory={() => handleSecureNavigation('measurementsHistory')} />;
    }
    if (currentPage === 'measurementsHistory') {
      return <MeasurementsHistory history={measurementsHistory} />;
    }
    if (currentPage === 'foodDiary') {
      incrementUsageStat('diario');
      return <FoodDiaryEnhanced onSaveFoodEntry={handleSaveFoodEntry} dailySummary={dailyNutrientSummary} />;
    }
    if (currentPage === 'suplementos') {
      incrementUsageStat('suplementos');
      if (suplementosSection === 'main') {
        return <SuplementosMain onNavigateSubsection={setSuplementosSection} />;
      }
      if (suplementosSection === 'pedir') {
        return <SuplementosPedir onBack={() => setSuplementosSection('main')} uid={currentUserId} />;
      }
      if (suplementosSection === 'admins') {
        return <SuplementosAdmins onBack={() => setSuplementosSection('main')} uid={currentUserId} />;
      }
      if (suplementosSection === 'nominas') {
        return <SuplementosNominas onBack={() => setSuplementosSection('main')} uid={currentUserId} />;
      }
    }
    if (currentPage === 'foodDiarySummary') {
      return <FoodDiarySummary dailySummary={dailyNutrientSummary} history={foodDiary} />;
    }
    if (currentPage === 'healthyRunner') {
      return <HealthyRunnerGame />;
    }

    // if (currentPage === 'supabaseTest') {
    //   return <SupabaseTest />;
    // }
    if (currentPage === 'calendarTest') {
      return <CalendarConnectionTest />;
    }
          if (currentPage === 'firebaseTest') {
        return <FirebaseTest />;
      }

      if (currentPage === 'hybrid-demo') {
        return <HybridSystemDemo onNavigate={handleSecureNavigation} />;
      }

    // Página por defecto - ir al dashboard si el usuario está autenticado
    return (
      <DashboardWelcomeCard
        userName={userData?.firstName || 'Usuario'}
        userData={userData}
        onStartRoutine={handleStartRoutine}
        onNavigate={handleSecureNavigation}
      />
    );
  };

  // Determinar si estamos en la sección de rutinas (incluye agendamiento)
  const isRoutinesSection = ['loading', 'onboarding', 'dashboard', 'routine', 'routines', 'history', 'profile', 'statistics', 'measurements', 'measurementsHistory', 'foodDiary', 'foodDiarySummary', 'schedule', 'myAppointments', 'allAppointmentsTable', 'healthyRunner', 'calendarTest'].includes(currentPage);

  console.log('App - currentPage:', currentPage);
  console.log('App - isRoutinesSection:', isRoutinesSection);
  console.log('App - userData:', userData);



  // Si no está autenticado, mostrar solo la autenticación biométrica nativa pura
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex flex-col relative overflow-hidden">
        {/* Fondo dinámico con partículas y efectos de luz */}
        <FitnessBackground isDarkMode={isDarkMode} />
        
        {/* Logo flotante en el fondo */}
        <div className="fixed top-1/4 right-1/4 opacity-5 transform rotate-12 scale-150 z-0 pointer-events-none">
          <h1 className="text-8xl font-bold">
            <span className="text-white">G</span>
            <span className="text-white">y</span>
            <span className="text-white">m</span>
            <span className="text-white">H</span>
            <span className="text-white">u</span>
            <span className="text-white">n</span>
            <span className="text-white">t</span>
            <span className="text-white">e</span>
            <span className="text-white">r</span>
          </h1>
        </div>
        {/* Logo adicional en esquina inferior izquierda (opacity-3 -> opacity-5) */}
        <div className="fixed bottom-1/4 left-1/4 opacity-5 transform -rotate-12 scale-100 z-0 pointer-events-none">
          <h1 className="text-6xl font-bold">
            <span className="text-white">G</span>
            <span className="text-white">y</span>
            <span className="text-white">m</span>
            <span className="text-white">H</span>
            <span className="text-white">u</span>
            <span className="text-white">n</span>
            <span className="text-white">t</span>
            <span className="text-white">e</span>
            <span className="text-white">r</span>
          </h1>
        </div>

        {/* PureNativeBiometricLogin - Solo visible cuando no está autenticado */}
        <PureNativeBiometricLogin 
          onLoginSuccess={handleAuthenticationSuccess}
          onNavigate={handleSecureNavigation}
          isDarkMode={isDarkMode}
        />

        {/* Debug: Mostrar información del estado */}
        {process.env.NODE_ENV === 'development' && (
          <div className="fixed top-0 left-0 bg-black/80 text-white p-2 text-xs z-50">
            <div>Page: {currentPage}</div>
            <div>IsRoutines: {isRoutinesSection ? 'Yes' : 'No'}</div>
            <div>CurrentUserId: {currentUserId}</div>
            <div>HasUserData: {userData ? 'Yes' : 'No'}</div>
            <div>AuthLoading: {authLoading ? 'Yes' : 'No'}</div>
            <div>IsAuthenticated: {isAuthenticated ? 'Yes' : 'No'}</div>
          </div>
        )}
      </div>
    );
  }

  // Si está autenticado, mostrar la aplicación completa
  return (
    <div ref={appContainerRef} className={`min-h-screen flex flex-col relative overflow-hidden`}>
      {/* Fondo dinámico con partículas y efectos de luz */}
      <FitnessBackground isDarkMode={isDarkMode} />
      
      {/* Logo flotante en el fondo */}
      <div className="fixed top-1/4 right-1/4 opacity-5 transform rotate-12 scale-150 z-0 pointer-events-none">
        <h1 className="text-8xl font-bold">
          <span className="text-white">G</span>
          <span className="text-white">y</span>
          <span className="text-white">m</span>
          <span className="text-white">H</span>
          <span className="text-white">u</span>
          <span className="text-white">n</span>
          <span className="text-white">t</span>
          <span className="text-white">e</span>
          <span className="text-white">r</span>
        </h1>
      </div>
      {/* Logo adicional en esquina inferior izquierda (opacity-3 -> opacity-5) */}
      <div className="fixed bottom-1/4 left-1/4 opacity-5 transform -rotate-12 scale-100 z-0 pointer-events-none">
        <h1 className="text-8xl font-bold">
          <span className="text-white">G</span>
          <span className="text-white">y</span>
          <span className="text-white">m</span>
          <span className="text-white">H</span>
          <span className="text-white">u</span>
          <span className="text-white">n</span>
          <span className="text-white">t</span>
          <span className="text-white">e</span>
          <span className="text-white">r</span>
        </h1>
      </div>

              {isAuthenticated && (
                <LayoutHeader currentPage={currentPage} onNavigate={handleSecureNavigation} onLogout={handleLogout} isDarkMode={isDarkMode} employeeData={employeeData} />
              )}

      {isAuthenticated && (
        <main className="flex-grow p-4 pb-24 relative z-10">
          {renderPage()}
        </main>
      )}



      {!isRoutinesSection && isAuthenticated && (
        <LayoutFooter isDarkMode={isDarkMode} />
      )}

      {/* Mostrar menú de navegación para rutinas - simplificado */}
      {isRoutinesSection && isAuthenticated && (
        <NavigationMenu currentPage={currentPage} onNavigate={handleSecureNavigation} />
      )}

      {/* Debug: Mostrar información del estado */}
      {process.env.NODE_ENV === 'development' && (
        <div className="fixed top-0 left-0 bg-black/80 text-white p-2 text-xs z-50">
          <div>Page: {currentPage}</div>
          <div>IsRoutines: {isRoutinesSection ? 'Yes' : 'No'}</div>

          <div>CurrentUserId: {currentUserId}</div>
          <div>HasUserData: {userData ? 'Yes' : 'No'}</div>
          <div>AuthLoading: {authLoading ? 'Yes' : 'No'}</div>
        </div>
      )}



      {/* Russelo 2.0 - ELIMINADO - Asistente virtual removido */}
      {/* {isAuthenticated && (
        <AIAssistant 
          isVisible={userData && currentPage !== 'onboarding'} 
          isDarkMode={isDarkMode}
        />
      )} */}
    </div>
  );
};

export default App;
