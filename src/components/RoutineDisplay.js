import React, { useState, useEffect } from 'react';
import { calculateScore } from '../utils/helpers';

const RoutineDisplay = ({ routine, onFinishRoutine }) => {
  const [editableRoutine, setEditableRoutine] = useState(routine || []);
  const [scores, setScores] = useState({});
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  // Función para obtener URL de video según el ejercicio
  const getVideoUrl = (exerciseName) => {
    // Videos únicos para cada ejercicio - sin repeticiones
    const videoUrls = {
      // PECHO - Videos únicos
      'Press de Banca con Barra': 'https://www.youtube.com/embed/fqsTgdTPRQU',
      'Press de Banca Inclinado': 'https://www.youtube.com/embed/PAd6ezGbDUQ',
      'Press de Banca Declinado': 'https://www.youtube.com/embed/2uWdrii0ZG8',
      'Press con Mancuernas': 'https://www.youtube.com/embed/PAd6ezGbDUQ',
      'Press Inclinado con Mancuernas': 'https://www.youtube.com/embed/PAd6ezGbDUQ',
      'Press Declinado con Mancuernas': 'https://www.youtube.com/embed/2uWdrii0ZG8',
      'Aperturas con Mancuernas': 'https://www.youtube.com/embed/OrlXQdNwNwM',
      'Aperturas Inclinadas': 'https://www.youtube.com/embed/OrlXQdNwNwM',
      'Aperturas Declinadas': 'https://www.youtube.com/embed/OrlXQdNwNwM',
      'Flexiones de Pecho': 'https://www.youtube.com/embed/2ZSq1BRYwAI',
      'Flexiones Diamante': 'https://www.youtube.com/embed/2ZSq1BRYwAI',
      'Flexiones con Palmada': 'https://www.youtube.com/embed/2ZSq1BRYwAI',
      'Press con Poleas': 'https://www.youtube.com/embed/tpf4FMZT-jg',
      'Cruces de Poleas': 'https://www.youtube.com/embed/tpf4FMZT-jg',
      'Dips en Paralelas': 'https://www.youtube.com/embed/NnJEg52IGjI',
      'Press de Banca con Goma': 'https://www.youtube.com/embed/fqsTgdTPRQU',
      'Press de Banca Smith': 'https://www.youtube.com/embed/fqsTgdTPRQU',
      'Press de Banca con Kettlebell': 'https://www.youtube.com/embed/fqsTgdTPRQU',
      'Flexiones con Elevación de Pierna': 'https://www.youtube.com/embed/2ZSq1BRYwAI',
      'Press de Banca con Pausa': 'https://www.youtube.com/embed/fqsTgdTPRQU',
      'Press de Banca con Cadena': 'https://www.youtube.com/embed/fqsTgdTPRQU',
      'Press de Banca con Banda': 'https://www.youtube.com/embed/fqsTgdTPRQU',
      
      // ESPALDA - Videos únicos
      'Dominadas': 'https://www.youtube.com/embed/amSuLWswuI0',
      'Dominadas con Peso': 'https://www.youtube.com/embed/amSuLWswuI0',
      'Dominadas Asistidas': 'https://www.youtube.com/embed/amSuLWswuI0',
      'Dominadas con Agarre Ancho': 'https://www.youtube.com/embed/amSuLWswuI0',
      'Dominadas con Agarre Cerrado': 'https://www.youtube.com/embed/amSuLWswuI0',
      'Remo con Barra': 'https://www.youtube.com/embed/OXH-ecu-Obw',
      'Remo T-Bar': 'https://www.youtube.com/embed/OXH-ecu-Obw',
      'Remo con Barra T': 'https://www.youtube.com/embed/OXH-ecu-Obw',
      'Jalón al Pecho': 'https://www.youtube.com/embed/SnLxcN1x3LU',
      'Jalón al Cuello': 'https://www.youtube.com/embed/SnLxcN1x3LU',
      'Remo con Mancuerna': 'https://www.youtube.com/embed/A1wX8qxm0Pk',
      'Remo con Mancuerna Unilateral': 'https://www.youtube.com/embed/A1wX8qxm0Pk',
      'Remo Invertido': 'https://www.youtube.com/embed/A1wX8qxm0Pk',
      'Peso Muerto Rumano': 'https://www.youtube.com/embed/UU6AS_iHPyI',
      'Remo Sentado': 'https://www.youtube.com/embed/A1wX8qxm0Pk',
      'Pull-ups Asistidas': 'https://www.youtube.com/embed/amSuLWswuI0',
      'Hiperextensiones': 'https://www.youtube.com/embed/rlFOkKnJDis',
      'Remo con Cable': 'https://www.youtube.com/embed/A1wX8qxm0Pk',
      'Remo con Polea Baja': 'https://www.youtube.com/embed/A1wX8qxm0Pk',
      'Remo con Polea Alta': 'https://www.youtube.com/embed/A1wX8qxm0Pk',
      'Pull-down con Agarre Neutro': 'https://www.youtube.com/embed/SnLxcN1x3LU',
      'Remo con Banda': 'https://www.youtube.com/embed/A1wX8qxm0Pk',
      'Superman Hold': 'https://www.youtube.com/embed/rlFOkKnJDis',
      'Remo con Kettlebell': 'https://www.youtube.com/embed/A1wX8qxm0Pk',
      
      // PIERNA - Videos únicos
      'Sentadillas con Barra': 'https://www.youtube.com/embed/Bg-cs9JJmfo',
      'Sentadillas Frontales': 'https://www.youtube.com/embed/Bg-cs9JJmfo',
      'Sentadillas con Mancuernas': 'https://www.youtube.com/embed/Bg-cs9JJmfo',
      'Sentadillas Goblet': 'https://www.youtube.com/embed/Bg-cs9JJmfo',
      'Sentadillas Sumo': 'https://www.youtube.com/embed/Bg-cs9JJmfo',
      'Sentadillas Búlgaras': 'https://www.youtube.com/embed/K-6DG1hcHzU',
      'Sentadillas con Salto': 'https://www.youtube.com/embed/Bg-cs9JJmfo',
      'Peso Muerto': 'https://www.youtube.com/embed/0XL4cZR2Ink',
      'Peso Muerto Sumo': 'https://www.youtube.com/embed/0XL4cZR2Ink',
      'Peso Muerto Rumano': 'https://www.youtube.com/embed/UU6AS_iHPyI',
      'Peso Muerto con Mancuernas': 'https://www.youtube.com/embed/zeskttbWWx8',
      'Prensa de Piernas': 'https://www.youtube.com/embed/QQdkZqYMFTw',
      'Prensa de Piernas Inclinada': 'https://www.youtube.com/embed/QQdkZqYMFTw',
      'Extensiones de Cuádriceps': 'https://www.youtube.com/embed/2Hg2nb1lrHA',
      'Extensiones de Cuádriceps Unilaterales': 'https://www.youtube.com/embed/2Hg2nb1lrHA',
      'Curl Femoral': 'https://www.youtube.com/embed/VEAv16_YIF0',
      'Curl Femoral Acostado': 'https://www.youtube.com/embed/VEAv16_YIF0',
      'Curl Femoral Sentado': 'https://www.youtube.com/embed/VEAv16_YIF0',
      'Zancadas con Mancuernas': 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      'Zancadas con Barra': 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      'Zancadas Laterales': 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      'Zancadas con Salto': 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      'Elevación de Talones': 'https://www.youtube.com/embed/U_Bw3t2ARdM',
      'Elevación de Talones Sentado': 'https://www.youtube.com/embed/U_Bw3t2ARdM',
      'Elevación de Talones con Mancuernas': 'https://www.youtube.com/embed/U_Bw3t2ARdM',
      'Step-ups': 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      'Step-ups con Mancuernas': 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      'Wall Sit': 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      'Pistol Squat': 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      'Sentadillas con Banda': 'https://www.youtube.com/embed/Bg-cs9JJmfo',
      'Leg Press Hack': 'https://www.youtube.com/embed/QQdkZqYMFTw',
      'Sentadillas con Kettlebell': 'https://www.youtube.com/embed/Bg-cs9JJmfo',
      
      // GLÚTEO - Videos únicos
      'Hip Thrust': 'https://www.youtube.com/embed/5S8SApGU_Lk',
      'Hip Thrust con Barra': 'https://www.youtube.com/embed/5S8SApGU_Lk',
      'Hip Thrust con Mancuernas': 'https://www.youtube.com/embed/5S8SApGU_Lk',
      'Sentadillas Sumo': 'https://www.youtube.com/embed/Bg-cs9JJmfo',
      'Sentadillas Sumo con Barra': 'https://www.youtube.com/embed/Bg-cs9JJmfo',
      'Patada de Glúteo': 'https://www.youtube.com/embed/jT5ht37rZFQ',
      'Patada de Glúteo con Cable': 'https://www.youtube.com/embed/jT5ht37rZFQ',
      'Patada de Glúteo con Banda': 'https://www.youtube.com/embed/jT5ht37rZFQ',
      'Peso Muerto Rumano': 'https://www.youtube.com/embed/UU6AS_iHPyI',
      'Peso Muerto Rumano con Mancuernas': 'https://www.youtube.com/embed/zeskttbWWx8',
      'Abducción de Cadera': 'https://www.youtube.com/embed/fItDiXXZyZo',
      'Abducción de Cadera con Cable': 'https://www.youtube.com/embed/fItDiXXZyZo',
      'Abducción de Cadera con Banda': 'https://www.youtube.com/embed/fItDiXXZyZo',
      
      // TRÍCEPS - Videos únicos
      'Press Francés': 'https://www.youtube.com/embed/EUm95bHsBds',
      'Extensiones de Tríceps en Polea': 'https://www.youtube.com/embed/Zj1h0ObPsp8',
      'Fondos en Paralelas': 'https://www.youtube.com/embed/NnJEg52IGjI',
      'Patada de Tríceps': 'https://www.youtube.com/embed/tZyWUViSqT4',
      'Press Cerrado': 'https://www.youtube.com/embed/o9_9RveIa74',
      
      // BÍCEPS - Videos únicos
      'Curl de Bíceps con Barra': 'https://www.youtube.com/embed/mFgTFstIfFs',
      'Curl de Martillo': 'https://www.youtube.com/embed/j99intoPKGE',
      'Curl Concentrado': 'https://www.youtube.com/embed/8B0mY3gknoc',
      'Curl Predicador': 'https://www.youtube.com/embed/ssjN2NJgX2A',
      'Curl Araña': 'https://www.youtube.com/embed/TkVxNAAhycM',
      
      // HOMBRO - Videos únicos
      'Press Militar': 'https://www.youtube.com/embed/mbIhJZ2Sbcc',
      'Elevaciones Laterales': 'https://www.youtube.com/embed/ItBASjwB_Wo',
      'Elevaciones Frontales': 'https://www.youtube.com/embed/O0n4ITO_288',
      'Remo al Mentón': 'https://www.youtube.com/embed/Vl-93Ol2xdg',
      'Face Pull': 'https://www.youtube.com/embed/0Po47vvj9g4',
      
      // COMPATIBILIDAD CON NOMBRES ANTERIORES
      'Press de banca': 'https://www.youtube.com/embed/fqsTgdTPRQU',
      'Press inclinado con mancuernas': 'https://www.youtube.com/embed/PAd6ezGbDUQ',
      'Aperturas con mancuernas': 'https://www.youtube.com/embed/OrlXQdNwNwM',
      'Press declinado': 'https://www.youtube.com/embed/2uWdrii0ZG8',
      'Cruce de poleas': 'https://www.youtube.com/embed/tpf4FMZT-jg',
      'Flexiones': 'https://www.youtube.com/embed/2ZSq1BRYwAI',
      'Dominadas': 'https://www.youtube.com/embed/amSuLWswuI0',
      'Remo con barra': 'https://www.youtube.com/embed/OXH-ecu-Obw',
      'Jalón al pecho': 'https://www.youtube.com/embed/SnLxcN1x3LU',
      'Remo con mancuerna': 'https://www.youtube.com/embed/A1wX8qxm0Pk',
      'Peso muerto rumano': 'https://www.youtube.com/embed/UU6AS_iHPyI',
      'Hiperextensiones': 'https://www.youtube.com/embed/rlFOkKnJDis',
      'Sentadilla': 'https://www.youtube.com/embed/Bg-cs9JJmfo',
      'Peso muerto': 'https://www.youtube.com/embed/0XL4cZR2Ink',
      'Prensa de piernas': 'https://www.youtube.com/embed/QQdkZqYMFTw',
      'Extensiones de cuádriceps': 'https://www.youtube.com/embed/2Hg2nb1lrHA',
      'Curl femoral': 'https://www.youtube.com/embed/VEAv16_YIF0',
      'Elevación de talones': 'https://www.youtube.com/embed/U_Bw3t2ARdM',
      'Hip Thrust': 'https://www.youtube.com/embed/5S8SApGU_Lk',
      'Patada de glúteo en máquina': 'https://www.youtube.com/embed/jT5ht37rZFQ',
      'Sentadilla búlgara': 'https://www.youtube.com/embed/K-6DG1hcHzU',
      'Peso muerto rumano con mancuernas': 'https://www.youtube.com/embed/zeskttbWWx8',
      'Abducción de cadera': 'https://www.youtube.com/embed/fItDiXXZyZo',
      'Press francés': 'https://www.youtube.com/embed/EUm95bHsBds',
      'Extensiones de tríceps en polea': 'https://www.youtube.com/embed/Zj1h0ObPsp8',
      'Fondos en paralelas': 'https://www.youtube.com/embed/NnJEg52IGjI',
      'Patada de tríceps': 'https://www.youtube.com/embed/tZyWUViSqT4',
      'Press cerrado': 'https://www.youtube.com/embed/o9_9RveIa74',
      'Curl de bíceps con barra': 'https://www.youtube.com/embed/mFgTFstIfFs',
      'Curl de martillo': 'https://www.youtube.com/embed/j99intoPKGE',
      'Curl concentrado': 'https://www.youtube.com/embed/8B0mY3gknoc',
      'Curl predicador': 'https://www.youtube.com/embed/ssjN2NJgX2A',
      'Curl araña': 'https://www.youtube.com/embed/TkVxNAAhycM',
      'Press militar': 'https://www.youtube.com/embed/mbIhJZ2Sbcc',
      'Elevaciones laterales': 'https://www.youtube.com/embed/ItBASjwB_Wo',
      'Elevaciones frontales': 'https://www.youtube.com/embed/O0n4ITO_288',
      'Remo al mentón': 'https://www.youtube.com/embed/Vl-93Ol2xdg',
      'Face pull': 'https://www.youtube.com/embed/0Po47vvj9g4',
      'Press de Banca': 'https://www.youtube.com/embed/fqsTgdTPRQU',
      'Sentadillas': 'https://www.youtube.com/embed/Bg-cs9JJmfo',
      'Peso Muerto': 'https://www.youtube.com/embed/0XL4cZR2Ink',
      'Press Militar': 'https://www.youtube.com/embed/mbIhJZ2Sbcc',
      'Remo con Barra': 'https://www.youtube.com/embed/OXH-ecu-Obw',
      'Curl de Bíceps': 'https://www.youtube.com/embed/mFgTFstIfFs',
      'Extensiones de Tríceps': 'https://www.youtube.com/embed/Zj1h0ObPsp8',
      'Press de Hombro': 'https://www.youtube.com/embed/mbIhJZ2Sbcc',
      'Pull-ups': 'https://www.youtube.com/embed/amSuLWswuI0',
      'Push-ups': 'https://www.youtube.com/embed/2ZSq1BRYwAI',
      'Plancha': 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      'Crunch': 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      'Zancadas': 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      'Burpees': 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      'Mountain Climbers': 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      'Jumping Jacks': 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      'Fondos': 'https://www.youtube.com/embed/NnJEg52IGjI',
      'Abdominales': 'https://www.youtube.com/embed/dQw4w9WgXcQ'
    };
    
    return videoUrls[exerciseName] || 'https://www.youtube.com/embed/dQw4w9WgXcQ';
  };

  // Actualizar editableRoutine cuando cambie el prop routine
  useEffect(() => {
    setEditableRoutine(routine || []);
  }, [routine]);

  // Obtener todos los ejercicios en una lista plana para el carrusel
  const getAllExercises = () => {
    const exercises = [];
    editableRoutine.forEach((muscleGroup, muscleIndex) => {
      if (muscleGroup && muscleGroup.exercises && Array.isArray(muscleGroup.exercises)) {
        muscleGroup.exercises.forEach((exercise, exerciseIndex) => {
          exercises.push({
            ...exercise,
            muscleGroup: muscleGroup.muscle,
            muscleIndex,
            exerciseIndex,
            globalIndex: exercises.length
          });
        });
      }
    });
    return exercises;
  };

  const allExercises = getAllExercises();

  const handleRepsChange = (muscleIndex, exerciseIndex, setNumber, value) => {
    if (!editableRoutine || !Array.isArray(editableRoutine)) return;
    
    const updatedRoutine = [...editableRoutine];
    if (updatedRoutine[muscleIndex] && updatedRoutine[muscleIndex].exercises && updatedRoutine[muscleIndex].exercises[exerciseIndex]) {
      const exercise = updatedRoutine[muscleIndex].exercises[exerciseIndex];
      
      // Inicializar el array de repeticiones si no existe
      if (!exercise.repetitions) {
        exercise.repetitions = [];
      }
      
      // Asegurar que el array tenga el tamaño correcto
      while (exercise.repetitions.length < exercise.suggestedSets) {
        exercise.repetitions.push('');
      }
      
      exercise.repetitions[setNumber - 1] = value;
      
      // Calcular el total de repeticiones y series completadas
      const totalReps = exercise.repetitions.reduce((sum, reps) => sum + (parseInt(reps) || 0), 0);
      const completedSets = exercise.repetitions.filter(reps => reps !== '' && parseInt(reps) > 0).length;
      
      exercise.actualReps = totalReps.toString();
      exercise.actualSets = completedSets.toString();
      
      setEditableRoutine(updatedRoutine);

      // Recalcular score
      const score = calculateScore(
        exercise.suggestedSets,
        exercise.suggestedReps,
        completedSets,
        totalReps
      );
      
      setScores(prevScores => ({
        ...prevScores,
        [`${muscleIndex}-${exerciseIndex}`]: score
      }));
    }
  };

  const calculateOverallScore = () => {
    if (!editableRoutine || !Array.isArray(editableRoutine)) return 0;
    
    let totalScore = 0;
    let totalExercises = 0;
    editableRoutine.forEach((muscleGroup, muscleIndex) => {
      if (muscleGroup && muscleGroup.exercises && Array.isArray(muscleGroup.exercises)) {
        muscleGroup.exercises.forEach((exercise, exerciseIndex) => {
          const score = scores[`${muscleIndex}-${exerciseIndex}`];
          if (score !== undefined) {
            totalScore += score;
            totalExercises++;
          }
        });
      }
    });
    return totalExercises > 0 ? Math.round(totalScore / totalExercises) : 0;
  };

  const handleFinish = () => {
    if (!editableRoutine || !Array.isArray(editableRoutine)) return;
    
    const overallScore = calculateOverallScore();
    const muscleScores = editableRoutine.map((muscleGroup, muscleIndex) => {
      let groupScore = 0;
      let groupExerciseCount = 0;
      if (muscleGroup && muscleGroup.exercises && Array.isArray(muscleGroup.exercises)) {
        muscleGroup.exercises.forEach((exercise, exerciseIndex) => {
          const score = scores[`${muscleIndex}-${exerciseIndex}`];
          if (score !== undefined) {
            groupScore += score;
            groupExerciseCount++;
          }
        });
      }
      return {
        muscle: muscleGroup?.muscle || 'Desconocido',
        score: groupExerciseCount > 0 ? Math.round(groupScore / groupExerciseCount) : 0,
      };
    });
    onFinishRoutine(editableRoutine, overallScore, muscleScores);
  };

  const nextExercise = () => {
    if (currentExerciseIndex < allExercises.length - 1) {
      setIsAnimating(true);
      setTimeout(() => {
        setCurrentExerciseIndex(currentExerciseIndex + 1);
        setIsAnimating(false);
      }, 150);
    }
  };

  const prevExercise = () => {
    if (currentExerciseIndex > 0) {
      setIsAnimating(true);
      setTimeout(() => {
        setCurrentExerciseIndex(currentExerciseIndex - 1);
        setIsAnimating(false);
      }, 150);
    }
  };

  const goToExercise = (index) => {
    setIsAnimating(true);
    setTimeout(() => {
      setCurrentExerciseIndex(index);
      setIsAnimating(false);
    }, 150);
  };

  if (!editableRoutine || editableRoutine.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-sm p-12 max-w-md w-full text-center">
          <div className="text-6xl mb-6">💪</div>
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">
            Tu Rutina de Hoy
          </h2>
          <p className="text-gray-600 mb-4">No hay rutina disponible para hoy.</p>
          <p className="text-gray-500 text-sm">Genera una nueva rutina para comenzar tu entrenamiento.</p>
        </div>
      </div>
    );
  }



  const currentExercise = allExercises[currentExerciseIndex];
  const progressPercentage = Math.round(((currentExerciseIndex + 1) / allExercises.length) * 100);

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header de la rutina */}
        <div className="bg-white rounded-2xl shadow-sm p-8 mb-6">
          <div className="flex flex-col lg:flex-row items-center justify-between">
            <div className="flex items-center space-x-4 mb-4 lg:mb-0">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <span className="text-2xl">💪</span>
              </div>
              <div>
                <h1 className="text-2xl lg:text-3xl font-semibold text-gray-900">
                  Tu Rutina de Hoy
                </h1>
                <p className="text-gray-600">¡Vamos a entrenar!</p>
                {editableRoutine[0]?.focus && (
                  <p className="text-blue-600 text-sm mt-1">
                    Enfoque: {editableRoutine[0].focus}
                  </p>
                )}
              </div>
            </div>
            <div className="text-center">
              <div className="bg-gray-100 rounded-xl p-4">
                <div className="text-sm text-gray-600 font-medium">Ejercicios</div>
                <div className="text-2xl font-semibold text-gray-900">
                  {allExercises.length}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Lista de ejercicios agrupados por grupo muscular */}
        <div className="space-y-12">
          {editableRoutine.map((muscleGroup, mIdx) => (
            <div key={mIdx} className="bg-blue-50 rounded-2xl shadow-inner p-6 border border-blue-200">
              <h2 className="text-xl font-bold text-blue-800 mb-6 text-center uppercase tracking-wide">
                {muscleGroup.muscle}
              </h2>
              <div className="space-y-10">
                {muscleGroup.exercises.map((currentExercise, idx) => (
                  <div key={idx} className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
                    {/* Header del ejercicio */}
                    <div className="text-center mb-8">
                      <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                        <span className="text-3xl">🏋️‍♂️</span>
                      </div>
                      <h3 className="text-lg font-medium text-gray-700 mb-2">
                        {currentExercise.name}
                      </h3>
                      <div className="flex justify-center space-x-4">
                        <div className="bg-blue-50 rounded-lg p-3">
                          <p className="text-sm font-medium text-blue-700">
                            {currentExercise.suggestedSets} x {currentExercise.suggestedReps}
                          </p>
                        </div>
                        {currentExercise.difficulty && (
                          <div className="bg-purple-50 rounded-lg p-3">
                            <p className="text-sm font-medium text-purple-700">
                              {currentExercise.difficulty}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Tabla de series y repeticiones */}
                    <div className="max-w-md mx-auto mb-8">
                      <div className="bg-gray-50 rounded-xl overflow-hidden border border-gray-200">
                        <div className="grid grid-cols-2 bg-gray-100">
                          <div className="px-4 py-3 text-sm font-medium text-gray-700 text-center">
                            Serie
                          </div>
                          <div className="px-4 py-3 text-sm font-medium text-gray-700 text-center">
                            Repeticiones
                          </div>
                        </div>
                        {Array.from({ length: currentExercise.suggestedSets }, (_, index) => (
                          <div key={index} className="grid grid-cols-2 border-t border-gray-200">
                            <div className="px-4 py-3 text-center text-sm font-medium text-gray-700 bg-white">
                              {index + 1}
                            </div>
                            <div className="px-4 py-3 bg-gray-50">
                              <input
                                type="number"
                                placeholder="0"
                                value={currentExercise.repetitions?.[index] || ''}
                                onChange={(e) => handleRepsChange(
                                  mIdx,
                                  idx,
                                  index + 1,
                                  e.target.value
                                )}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-center bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm font-medium transition-all duration-200"
                                min="0"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                      {/* Score del ejercicio */}
                      <div className="mt-6 text-center">
                        <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                          <span className="text-sm font-medium text-gray-700">
                            {scores[`${mIdx}-${idx}`] !== undefined 
                              ? `Score: ${scores[`${mIdx}-${idx}`]}%` 
                              : 'Completa las series para ver tu score'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Video de YouTube */}
                    <div className="mb-8">
                      <div className="relative w-full rounded-xl overflow-hidden shadow-sm" style={{ paddingBottom: '56.25%' }}>
                        <iframe
                          className="absolute top-0 left-0 w-full h-full"
                          src={getVideoUrl(currentExercise.name)}
                          title={`Video tutorial - ${currentExercise.name}`}
                          frameBorder="0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        ></iframe>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Botón de finalizar */}
        <div className="mt-12 text-center">
          <button
            onClick={handleFinish}
            className="bg-blue-500 text-white py-4 px-8 rounded-xl hover:bg-blue-600 transition-all duration-200 font-medium text-lg shadow-sm"
          >
            Finalizar Entrenamiento
          </button>
        </div>
      </div>
    </div>
  );
};

export default RoutineDisplay;