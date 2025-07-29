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
import AuthLoginForm from './components/AuthLoginForm';

import MeasurementsInput from './components/MeasurementsInput';
import MeasurementsHistory from './components/MeasurementsHistory';

import FoodDiaryEnhanced from './components/FoodDiaryEnhanced';
import FoodDiarySummary from './components/FoodDiarySummary';
import FitnessBackground from './components/FitnessBackground';

import { getMuscleGroupForDay, generateRoutine } from './utils/helpers';
import { onAuthStateChanged, logOut } from './firebase';
import { incrementGlobalUsageStat } from './services/statsService';
import HealthyRunnerGame from './components/HealthyRunnerGame';
import AIAssistant from './components/AIAssistant';
import SuplementosMain from './components/SuplementosMain';
import SuplementosPedir from './components/SuplementosPedir';
import SuplementosAdmins from './components/SuplementosAdmins';
import SuplementosNominas from './components/SuplementosNominas';
import CustomizeWorkout from './components/CustomizeWorkout';

const App = () => {
  // Estados para Agendamiento
  const [currentPage, setCurrentPage] = useState('home');
  const [employeeData, setEmployeeData] = useState(null);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const appContainerRef = useRef(null);

  // Estados para Rutinas y Autenticación
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [currentRoutine, setCurrentRoutine] = useState(null);
  const [routineHistory, setRoutineHistory] = useState([]);
  const [lastRoutineDate, setLastRoutineDate] = useState(null);

  const [measurementsHistory, setMeasurementsHistory] = useState([]);
  const [foodDiary, setFoodDiary] = useState({});
  const [dailyNutrientSummary, setDailyNutrientSummary] = useState({ calories: 0, carbs: 0, fat: 0, protein: 0 });

  const [authLoading, setAuthLoading] = useState(true);

  // Estado para la subruta de suplementos
  const [suplementosSection, setSuplementosSection] = useState('main');

  // Inicialización y Autenticación Firebase
  useEffect(() => {
    // Cargar datos de agendamiento
    const savedData = JSON.parse(localStorage.getItem('employeeData'));
    if (savedData) {
      setEmployeeData(savedData);
    }
    
    // Cargar modo oscuro
    const storedDarkMode = JSON.parse(localStorage.getItem('darkMode'));
    if (storedDarkMode !== null) {
      setIsDarkMode(storedDarkMode);
    }

    // Configurar listener de autenticación Firebase
    const unsubscribe = onAuthStateChanged((user) => {
      console.log('Firebase Auth State Changed:', user);
      
      if (user) {
        // Usuario autenticado
        const userInfo = {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName || user.email.split('@')[0],
          photoURL: user.photoURL
        };
        
        setFirebaseUser(userInfo);
        localStorage.setItem('firebaseUser', JSON.stringify(userInfo));
        
        // Cargar datos del usuario
        const storedUserData = JSON.parse(localStorage.getItem(`gymUserData_${user.uid}`));
        const storedRoutineHistory = JSON.parse(localStorage.getItem(`gymRoutineHistory_${user.uid}`)) || [];
        const storedLastRoutineDate = localStorage.getItem(`gymLastRoutineDate_${user.uid}`);
        const storedMeasurementsHistory = JSON.parse(localStorage.getItem(`gymMeasurementsHistory_${user.uid}`)) || [];
        const storedFoodDiary = JSON.parse(localStorage.getItem(`gymFoodDiary_${user.uid}_${new Date().toDateString()}`)) || {};

      setUserData(storedUserData);
      setLastRoutineDate(storedLastRoutineDate);
      setRoutineHistory(storedRoutineHistory);
      setMeasurementsHistory(storedMeasurementsHistory);
      setFoodDiary(storedFoodDiary);
      calculateDailySummary(storedFoodDiary);
        
        // SIEMPRE ir a Datos del empleado (Home) después de la autenticación automática
        console.log('App - Auto-authentication successful, redirecting to home (Datos del empleado)');
        setCurrentPage('home');
      } else {
        // Usuario no autenticado
        setFirebaseUser(null);
        setUserData(null);
        setCurrentPage('login');
        localStorage.removeItem('firebaseUser');
      }
      
      setAuthLoading(false);
    });

    // Cleanup del listener
    return () => unsubscribe();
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
      const storedLastRoutineDate = localStorage.getItem(`gymLastRoutineDate_${userId}`);
      const storedMeasurementsHistory = JSON.parse(localStorage.getItem(`gymMeasurementsHistory_${userId}`)) || [];
      const storedFoodDiary = JSON.parse(localStorage.getItem(`gymFoodDiary_${userId}_${new Date().toDateString()}`)) || {};

      console.log('App - Synced data:', {
        userData: storedUserData,
        routineHistory: storedRoutineHistory,
        measurementsHistory: storedMeasurementsHistory,
        foodDiary: storedFoodDiary
      });

      setUserData(storedUserData);
      setLastRoutineDate(storedLastRoutineDate);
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
    if (firebaseUser?.uid && ['history', 'measurementsHistory', 'profile'].includes(currentPage)) {
      console.log('App - Syncing data for page:', currentPage);
      syncDataFromLocalStorage(firebaseUser.uid);
    }
  }, [currentPage, firebaseUser?.uid, syncDataFromLocalStorage]);

  // Funciones para Agendamiento
  const handleSaveEmployeeData = (data) => {
    setEmployeeData(data);
  };

  const toggleDarkMode = () => {
    setIsDarkMode((prevMode) => !prevMode);
  };

  const handleLoginSuccess = (userInfo) => {
    console.log('App - handleLoginSuccess called with userInfo:', userInfo);
    setFirebaseUser(userInfo);
    
    // Cargar datos del usuario usando el UID
    const storedUserData = JSON.parse(localStorage.getItem(`gymUserData_${userInfo.uid}`));
    const storedRoutineHistory = JSON.parse(localStorage.getItem(`gymRoutineHistory_${userInfo.uid}`)) || [];
    const storedLastRoutineDate = localStorage.getItem(`gymLastRoutineDate_${userInfo.uid}`);
    const storedMeasurementsHistory = JSON.parse(localStorage.getItem(`gymMeasurementsHistory_${userInfo.uid}`)) || [];
    const storedFoodDiary = JSON.parse(localStorage.getItem(`gymFoodDiary_${userInfo.uid}_${new Date().toDateString()}`)) || {};

    console.log('App - handleLoginSuccess - storedRoutineHistory:', storedRoutineHistory);
    console.log('App - handleLoginSuccess - storedRoutineHistory length:', storedRoutineHistory.length);

    setRoutineHistory(storedRoutineHistory);
    setMeasurementsHistory(storedMeasurementsHistory);
    setFoodDiary(storedFoodDiary);
    calculateDailySummary(storedFoodDiary);

    // Cargar datos del usuario si existen
    if (storedUserData) {
      setUserData(storedUserData);
      setLastRoutineDate(storedLastRoutineDate);
    }
    
    // SIEMPRE redirigir a Datos del empleado (Home) después del login
    console.log('App - Login successful, redirecting to home (Datos del empleado)');
    setCurrentPage('home');
  };

  const handleOnboardingComplete = (data) => {
    setUserData(data);
    // Usar el UID del usuario de Firebase
    const userId = firebaseUser?.uid || 'default_user';
    localStorage.setItem(`gymUserData_${userId}`, JSON.stringify(data));
    setCurrentPage('home');
  };

  const handleStartRoutine = () => {
    if (!userData) {
      setCurrentPage('onboarding');
      return;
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

    const mappedGoal = goalMapping[userData.goal] || 'masa';
    const gender = userData.gender || 'masculino';

    const muscleGroup = getMuscleGroupForDay(gender, userData.bodyType, mappedGoal, dayIndex);
    const routine = generateRoutine(gender, mappedGoal, muscleGroup);
    
    setCurrentRoutine(routine);
    setCurrentPage('routine');
  };

  const handleStartCustomRoutine = (selectedMuscles) => {
    if (!userData) {
      setCurrentPage('onboarding');
      return;
    }

    // Mapear objetivos del onboarding a los del sistema de rutinas
    const goalMapping = {
      'muscle_gain': 'masa',
      'weight_loss': 'peso',
      'strength': 'definicion',
      'endurance': 'definicion',
      'general_fitness': 'masa'
    };

    const mappedGoal = goalMapping[userData.goal] || 'masa';
    const gender = userData.gender || 'masculino';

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
    console.log('App - firebaseUser:', firebaseUser);
    console.log('App - current routineHistory:', routineHistory);
    
    if (completedRoutine && firebaseUser?.uid) {
      const newHistory = [...routineHistory, {
        date: new Date().toISOString(),
        routine: completedRoutine,
        overallScore: overallScore,
        muscleScores: muscleScores,
      }];
      
      console.log('App - newHistory created:', newHistory);
      
      // Guardar en estado y localStorage
      setRoutineHistory(newHistory);
      localStorage.setItem(`gymRoutineHistory_${firebaseUser.uid}`, JSON.stringify(newHistory));
      localStorage.setItem(`gymLastRoutineDate_${firebaseUser.uid}`, new Date().toISOString());
      
      console.log('App - History saved to localStorage');
      console.log('App - localStorage key:', `gymRoutineHistory_${firebaseUser.uid}`);
      console.log('App - localStorage value:', localStorage.getItem(`gymRoutineHistory_${firebaseUser.uid}`));
      
      // Verificar que se guardó correctamente
      const verification = localStorage.getItem(`gymRoutineHistory_${firebaseUser.uid}`);
      console.log('App - Verification of saved data:', verification);
      
      setCurrentRoutine(null);
      

    } else {
      console.error('App - Error: No completedRoutine or no firebaseUser.uid');
    }
  };



  const handleLogout = async () => {
    try {
      await logOut();
      setFirebaseUser(null);
      setUserData(null);
      setRoutineHistory([]);
      setLastRoutineDate(null);
      setMeasurementsHistory([]);
      setFoodDiary({});
      setDailyNutrientSummary({ calories: 0, carbs: 0, fat: 0, protein: 0 });
      setCurrentPage('login');
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
    }
  };

  const handleDeleteUserData = () => {
    const userId = firebaseUser?.uid || 'default_user';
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
    if (firebaseUser?.uid) {
      const updatedHistory = [...measurementsHistory, newMeasurement];
      setMeasurementsHistory(updatedHistory);
      localStorage.setItem(`gymMeasurementsHistory_${firebaseUser.uid}`, JSON.stringify(updatedHistory));
      
      console.log('App - Measurements saved to localStorage');
      console.log('App - localStorage key:', `gymMeasurementsHistory_${firebaseUser.uid}`);
      console.log('App - localStorage value:', localStorage.getItem(`gymMeasurementsHistory_${firebaseUser.uid}`));
      
      setCurrentPage('measurementsHistory');
    } else {
      console.error('App - Error: No firebaseUser.uid for saving measurements');
    }
  };

  const handleSaveFoodEntry = (mealType, entry) => {
    if (firebaseUser?.uid) {
      const updatedFoodDiary = {
        ...foodDiary,
        [mealType]: [...(foodDiary[mealType] || []), entry],
      };
      setFoodDiary(updatedFoodDiary);
      localStorage.setItem(`gymFoodDiary_${firebaseUser.uid}_${new Date().toDateString()}`, JSON.stringify(updatedFoodDiary));
      calculateDailySummary(updatedFoodDiary);
      
      console.log('App - Food entry saved to localStorage');
      console.log('App - localStorage key:', `gymFoodDiary_${firebaseUser.uid}_${new Date().toDateString()}`);
    } else {
      console.error('App - Error: No firebaseUser.uid for saving food entry');
    }
  };

  // Función de navegación segura que verifica autenticación
  const handleSecureNavigation = (page) => {
    // Si no hay usuario autenticado, forzar login
    if (!firebaseUser) {
      setCurrentPage('login');
      return;
    }
    
    // Si hay usuario pero no hay datos completos, forzar onboarding
    if (!userData || !userData.firstName) {
      setCurrentPage('onboarding');
      return;
    }
    
    // Recargar datos específicos antes de navegar a ciertas páginas
    if (firebaseUser?.uid && ['history', 'measurementsHistory', 'profile'].includes(page)) {
      console.log('App - Pre-loading data for navigation to:', page);
      syncDataFromLocalStorage(firebaseUser.uid);
    }
    
    // Si todo está bien, permitir la navegación
    setCurrentPage(page);
  };

  // Generar o recuperar un userId único por navegador
  if (!localStorage.getItem('userId')) {
    localStorage.setItem('userId', `${Date.now()}_${Math.floor(Math.random()*1e8)}`);
  }

  // Función para obtener el domingo de la semana de una fecha
  function getWeekStart(date = new Date()) {
    const d = new Date(date);
    const day = d.getDay();
    d.setHours(0,0,0,0);
    d.setDate(d.getDate() - day); // Domingo
    return d.toISOString().split('T')[0];
  }

  // Función para incrementar contador de sección o acción usando Firebase (GLOBAL)
  async function incrementUsageStat(section) {
    try {
      const currentUserId = firebaseUser?.uid || localStorage.getItem('loggedInUser');
      await incrementGlobalUsageStat(section, currentUserId);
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
    
    // BLOQUEO PRINCIPAL: Si no hay usuario autenticado, solo mostrar login
    if (!firebaseUser) {
      return <AuthLoginForm onLoginSuccess={handleLoginSuccess} />;
    }
    
    // BLOQUEO SECUNDARIO: Si hay usuario pero no hay datos completos, mostrar onboarding
    if (!userData || !userData.firstName) {
      return <CuestionarioSomatotipoMotivacional onComplete={handleOnboardingComplete} />;
    }
    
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
    if (currentPage === 'login') {
      return <AuthLoginForm onLoginSuccess={handleLoginSuccess} />;
    }
    if (currentPage === 'onboarding') {
      return <CuestionarioSomatotipoMotivacional onComplete={handleOnboardingComplete} />;
    }
    if (currentPage === 'dashboard') {
      return (
        <DashboardWelcomeCard
          userName={userData.firstName}
          userData={userData}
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
      return <UserProfile userData={userData} onDeleteData={handleDeleteUserData} onLogout={handleLogout} />;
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
        return <SuplementosPedir onBack={() => setSuplementosSection('main')} uid={firebaseUser?.uid} />;
      }
      if (suplementosSection === 'admins') {
        return <SuplementosAdmins onBack={() => setSuplementosSection('main')} />;
      }
      if (suplementosSection === 'nominas') {
        return <SuplementosNominas onBack={() => setSuplementosSection('main')} />;
      }
    }
    if (currentPage === 'foodDiarySummary') {
      return <FoodDiarySummary dailySummary={dailyNutrientSummary} history={foodDiary} />;
    }
    if (currentPage === 'healthyRunner') {
      return <HealthyRunnerGame />;
    }

    // Página por defecto - ir al dashboard si el usuario está autenticado
    return (
      <DashboardWelcomeCard
        userName={userData.firstName}
        userData={userData}
        onStartRoutine={handleStartRoutine}
        onNavigate={handleSecureNavigation}
      />
    );
  };

  // Determinar si estamos en la sección de rutinas (incluye agendamiento)
  const isRoutinesSection = ['loading', 'login', 'onboarding', 'dashboard', 'routine', 'history', 'profile', 'measurements', 'measurementsHistory', 'foodDiary', 'foodDiarySummary', 'schedule', 'myAppointments', 'allAppointmentsTable', 'healthyRunner'].includes(currentPage);

  console.log('App - currentPage:', currentPage);
  console.log('App - isRoutinesSection:', isRoutinesSection);
  console.log('App - userData:', userData);
  console.log('App - firebaseUser:', firebaseUser);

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

      <LayoutHeader currentPage={currentPage} onNavigate={handleSecureNavigation} onLogout={handleLogout} />

      <main className="flex-grow p-4 pb-24 relative z-10">
        {renderPage()}
      </main>

      {!isRoutinesSection && (
        <LayoutFooter isDarkMode={isDarkMode} />
      )}

      {/* Mostrar menú de navegación para rutinas - simplificado */}
      {isRoutinesSection && (
        <NavigationMenu currentPage={currentPage} onNavigate={handleSecureNavigation} />
      )}

      {/* Debug: Mostrar información del estado */}
      {process.env.NODE_ENV === 'development' && (
        <div className="fixed top-0 left-0 bg-black/80 text-white p-2 text-xs z-50">
          <div>Page: {currentPage}</div>
          <div>IsRoutines: {isRoutinesSection ? 'Yes' : 'No'}</div>
          <div>FirebaseUser: {firebaseUser?.email || 'None'}</div>
          <div>HasUserData: {userData ? 'Yes' : 'No'}</div>
          <div>AuthLoading: {authLoading ? 'Yes' : 'No'}</div>
        </div>
      )}



      {/* Russelo 2.0 - Solo visible cuando el usuario está autenticado */}
      <AIAssistant 
        isVisible={firebaseUser && userData && currentPage !== 'login' && currentPage !== 'onboarding'} 
        isDarkMode={isDarkMode}
      />
    </div>
  );
};

export default App;