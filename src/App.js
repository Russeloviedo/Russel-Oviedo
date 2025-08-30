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
import { initializeAuth } from './services/supabaseAuthService';
import { incrementGlobalUsageStat } from './services/statsService';

import HealthyRunnerGame from './components/HealthyRunnerGame';
import AIAssistant from './components/AIAssistant';
import SuplementosMain from './components/SuplementosMain';
import SuplementosPedir from './components/SuplementosPedir';
import SuplementosAdmins from './components/SuplementosAdmins';
import SuplementosNominas from './components/SuplementosNominas';
import CustomizeWorkout from './components/CustomizeWorkout';
import StatisticsPage from './components/StatisticsPage';
import SupabaseTest from './components/SupabaseTest';
import CalendarConnectionTest from './components/CalendarConnectionTest';
import PureNativeBiometricLogin from './components/PureNativeBiometricLogin';
import FirebaseTest from './components/FirebaseTest';


const App = () => {
  // Estados para Agendamiento
  const [currentPage, setCurrentPage] = useState('home');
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

  

  


  // Inicialización y Autenticación
  useEffect(() => {
          // Verificar si ya hay un empleado autenticado
      const savedData = JSON.parse(localStorage.getItem('employeeData'));
      if (savedData) {
        setEmployeeData(savedData);
        setIsAuthenticated(true);
        setCurrentUserId(savedData.employeeNumber);
      }
    
    // Cargar modo oscuro
    const storedDarkMode = JSON.parse(localStorage.getItem('darkMode'));
    if (storedDarkMode !== null) {
      setIsDarkMode(storedDarkMode);
    }



    // Inicializar autenticación de Supabase
    const initAuth = async () => {
      try {
        const cleanup = await initializeAuth();
        console.log('✅ Autenticación de Supabase inicializada');
        return cleanup;
      } catch (error) {
        console.error('❌ Error inicializando autenticación de Supabase:', error);
        return () => {};
      } finally {
        setAuthLoading(false);
      }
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
    localStorage.setItem('darkMode', JSON.stringify(isDarkMode));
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
      const storedUserData = JSON.parse(localStorage.getItem(`gymUserData_${userId}`));
      const storedRoutineHistory = JSON.parse(localStorage.getItem(`gymRoutineHistory_${userId}`)) || [];
      const storedMeasurementsHistory = JSON.parse(localStorage.getItem(`gymMeasurementsHistory_${userId}`)) || [];
      const storedFoodDiary = JSON.parse(localStorage.getItem(`gymFoodDiary_${userId}_${new Date().toDateString()}`)) || {};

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
    
    // Establecer empleado autenticado
    setIsAuthenticated(true);
    setCurrentUserId(employeeData.employeeNumber);
    
    // Guardar datos del empleado
    setEmployeeData(employeeData);
    localStorage.setItem('employeeData', JSON.stringify(employeeData));
    
    // Navegar a la sección de datos de empleado
    setCurrentPage('home');
  };

  // Funciones para Agendamiento
  const handleSaveEmployeeData = (data) => {
    setEmployeeData(data);
    localStorage.setItem('employeeData', JSON.stringify(data));
    
    // 🔄 REDIRIGIR AUTOMÁTICAMENTE A "CITAS" Y ABRIR EL CALENDARIO
    console.log('✅ Datos de empleado guardados, redirigiendo a citas...');
    setCurrentPage('citas');
  };

  const toggleDarkMode = () => {
    setIsDarkMode((prevMode) => !prevMode);
  };

  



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
    setCurrentPage('dashboard');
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

  // Generar o recuperar un userId único por navegador
  if (!localStorage.getItem('userId')) {
    localStorage.setItem('userId', `${Date.now()}_${Math.floor(Math.random()*1e8)}`);
  }



  // Función para incrementar contador de sección o acción usando localStorage (GLOBAL)
  async function incrementUsageStat(section) {
    try {
      let userId = currentUserId;
      
      if (userId) {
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
    
    // BLOQUEO PRINCIPAL: Si no hay usuario autenticado, mostrar autenticación biométrica nativa pura
    if (!isAuthenticated) {
      return <PureNativeBiometricLogin onLoginSuccess={handleAuthenticationSuccess} onNavigate={handleSecureNavigation} isDarkMode={isDarkMode} />;
    }
    
    
    
    // NO forzar onboarding - permitir acceso libre a la aplicación
    // Los datos se crearán automáticamente cuando sean necesarios
    
    // A partir de aquí, el usuario está autenticado y tiene datos completos
    // Páginas de Agendamiento
    if (currentPage === 'home') {
      return <HomeForm onSave={handleSaveEmployeeData} toggleDarkMode={toggleDarkMode} isDarkMode={isDarkMode} onNavigate={handleSecureNavigation} />;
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

    // Páginas de Rutinas
    if (currentPage === 'loading') {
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
      
      return (
        <DashboardWelcomeCard
          userName={userData?.firstName || `Empleado ${currentUserId}`}
          userData={userData || {}}
          onStartRoutine={handleStartRoutine}
          onNavigate={handleSecureNavigation}
        />
      );
    }
    if (currentPage === 'routine') {
      incrementUsageStat('rutinas');
      return <RoutineDisplay routine={currentRoutine} onFinishRoutine={handleFinishRoutine} />;
    }
    if (currentPage === 'customize') {
      return <CustomizeWorkout onStartCustomRoutine={handleStartCustomRoutine} onNavigate={handleSecureNavigation} />;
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

    if (currentPage === 'supabaseTest') {
      return <SupabaseTest />;
    }
    if (currentPage === 'calendarTest') {
      return <CalendarConnectionTest />;
    }
    if (currentPage === 'firebaseTest') {
      return <FirebaseTest />;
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
  const isRoutinesSection = ['loading', 'onboarding', 'dashboard', 'routine', 'history', 'profile', 'statistics', 'measurements', 'measurementsHistory', 'foodDiary', 'foodDiarySummary', 'schedule', 'myAppointments', 'allAppointmentsTable', 'healthyRunner', 'calendarTest'].includes(currentPage);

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
        {/* Logo adicional en esquina inferior izquierda */}
        <div className="fixed bottom-1/4 left-1/4 opacity-3 transform -rotate-12 scale-100 z-0 pointer-events-none">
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
      {/* Logo adicional en esquina inferior izquierda */}
      <div className="fixed bottom-1/4 left-1/4 opacity-3 transform -rotate-12 scale-100 z-0 pointer-events-none">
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



      {/* Russelo 2.0 - Solo visible cuando el usuario está autenticado */}
      {isAuthenticated && (
        <AIAssistant 
          isVisible={userData && currentPage !== 'onboarding'} 
          isDarkMode={isDarkMode}
        />
      )}
    </div>
  );
};

export default App;