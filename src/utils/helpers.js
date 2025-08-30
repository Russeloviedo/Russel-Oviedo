// Importar todas las bases de datos de alimentos directamente
import { alimentosCarbohidratos } from './alimentosCarbohidratos';
import { alimentosProteinas } from './alimentosProteinas';
import { alimentosGrasas } from './alimentosGrasas';
import { alimentosFrutas } from './alimentosFrutas';
import { alimentosVerduras } from './alimentosVerduras';

// Combinar todas las bases de datos en una sola
export const foodDatabase = {};

// Función para agregar alimentos a la base de datos
const addFoodsToDatabase = (foods) => {
  foods.forEach(food => {
    foodDatabase[food.nombre.toLowerCase()] = {
      protein: food.proteinas,
      carbs: food.carbohidratos,
      fat: food.grasas,
      calories: food.calorias
    };
  });
};

// Agregar todos los alimentos
addFoodsToDatabase(alimentosCarbohidratos);
addFoodsToDatabase(alimentosProteinas);
addFoodsToDatabase(alimentosGrasas);
addFoodsToDatabase(alimentosFrutas);
addFoodsToDatabase(alimentosVerduras);

export const calculateBodyType = (answers) => {
  const score = answers.reduce((acc, curr) => acc + curr, 0);
  if (score <= 5) {
    return 'Ectomorfo';
  } else if (score <= 10) {
    return 'Mesomorfo';
  } else {
    return 'Endomorfo';
  }
};

// Sistema de rutinas personalizado por objetivo, género y día
const personalizedRoutines = {
  // RUTINAS PARA GANAR MASA MUSCULAR
  'masculino-masa': {
    0: { // Lunes - Push (Pecho, Hombro, Tríceps)
      primary: 'Pecho',
      secondary: 'Hombro',
      tertiary: 'Tríceps',
      focus: 'Fuerza y volumen'
    },
    1: { // Martes - Pull (Espalda, Bíceps)
      primary: 'Espalda',
      secondary: 'Bíceps',
      tertiary: null,
      focus: 'Ancho y grosor'
    },
    2: { // Miércoles - Legs (Pierna, Glúteo)
      primary: 'Pierna',
      secondary: 'Glúteo',
      tertiary: null,
      focus: 'Fuerza y potencia'
    },
    3: { // Jueves - Push (Pecho, Hombro, Tríceps)
      primary: 'Pecho',
      secondary: 'Hombro',
      tertiary: 'Tríceps',
      focus: 'Hipertrofia'
    },
    4: { // Viernes - Pull (Espalda, Bíceps)
      primary: 'Espalda',
      secondary: 'Bíceps',
      tertiary: null,
      focus: 'Definición'
    },
    5: { // Sábado - Legs (Pierna, Glúteo)
      primary: 'Pierna',
      secondary: 'Glúteo',
      tertiary: null,
      focus: 'Resistencia'
    },
    6: { // Domingo - Descanso
      primary: 'Descanso',
      secondary: null,
      tertiary: null,
      focus: 'Recuperación'
    }
  },

  'femenino-masa': {
    0: { // Lunes - Lower Body (Pierna, Glúteo)
      primary: 'Glúteo',
      secondary: 'Pierna',
      tertiary: null,
      focus: 'Forma y volumen'
    },
    1: { // Martes - Upper Body (Pecho, Hombro, Tríceps)
      primary: 'Pecho',
      secondary: 'Hombro',
      tertiary: 'Tríceps',
      focus: 'Tono y definición'
    },
    2: { // Miércoles - Back & Core (Espalda, Bíceps)
      primary: 'Espalda',
      secondary: 'Bíceps',
      tertiary: null,
      focus: 'Postura y fuerza'
    },
    3: { // Jueves - Lower Body (Pierna, Glúteo)
      primary: 'Glúteo',
      secondary: 'Pierna',
      tertiary: null,
      focus: 'Hipertrofia'
    },
    4: { // Viernes - Upper Body (Pecho, Hombro, Tríceps)
      primary: 'Pecho',
      secondary: 'Hombro',
      tertiary: 'Tríceps',
      focus: 'Definición'
    },
    5: { // Sábado - Full Body
      primary: 'Espalda',
      secondary: 'Pierna',
      tertiary: 'Hombro',
      focus: 'Resistencia'
    },
    6: { // Domingo - Descanso
      primary: 'Descanso',
      secondary: null,
      tertiary: null,
      focus: 'Recuperación'
    }
  },

  // RUTINAS PARA PERDER PESO
  'masculino-peso': {
    0: { // Lunes - Full Body
      primary: 'Pecho',
      secondary: 'Pierna',
      tertiary: 'Espalda',
      focus: 'Quema de calorías'
    },
    1: { // Martes - Cardio + Upper
      primary: 'Espalda',
      secondary: 'Hombro',
      tertiary: 'Tríceps',
      focus: 'Resistencia'
    },
    2: { // Miércoles - Full Body
      primary: 'Pierna',
      secondary: 'Pecho',
      tertiary: 'Bíceps',
      focus: 'Intensidad alta'
    },
    3: { // Jueves - Cardio + Lower
      primary: 'Glúteo',
      secondary: 'Pierna',
      tertiary: null,
      focus: 'Quema de grasa'
    },
    4: { // Viernes - Full Body
      primary: 'Espalda',
      secondary: 'Hombro',
      tertiary: 'Tríceps',
      focus: 'Circuito'
    },
    5: { // Sábado - Cardio + Core
      primary: 'Pecho',
      secondary: 'Bíceps',
      tertiary: null,
      focus: 'Endurance'
    },
    6: { // Domingo - Descanso
      primary: 'Descanso',
      secondary: null,
      tertiary: null,
      focus: 'Recuperación'
    }
  },

  'femenino-peso': {
    0: { // Lunes - Full Body + Cardio
      primary: 'Glúteo',
      secondary: 'Pierna',
      tertiary: 'Cardio',
      focus: 'Quema de calorías'
    },
    1: { // Martes - Upper Body + Core
      primary: 'Pecho',
      secondary: 'Hombro',
      tertiary: 'Abdominales',
      focus: 'Tono muscular'
    },
    2: { // Miércoles - Lower Body + Cardio
      primary: 'Pierna',
      secondary: 'Glúteo',
      tertiary: 'Cardio',
      focus: 'Intensidad alta'
    },
    3: { // Jueves - Back & Core
      primary: 'Espalda',
      secondary: 'Bíceps',
      tertiary: 'Abdominales',
      focus: 'Postura y core'
    },
    4: { // Viernes - Full Body Circuit
      primary: 'Tríceps',
      secondary: 'Hombro',
      tertiary: 'Cardio',
      focus: 'Circuito completo'
    },
    5: { // Sábado - Active Recovery
      primary: 'Abdominales',
      secondary: 'Cardio',
      tertiary: null,
      focus: 'Recuperación activa'
    },
    6: { // Domingo - Descanso
      primary: 'Descanso',
      secondary: null,
      tertiary: null,
      focus: 'Recuperación'
    }
  },

  // RUTINAS PARA DEFINICIÓN
  'masculino-definicion': {
    0: { // Lunes - Push + Cardio
      primary: 'Pecho',
      secondary: 'Hombro',
      tertiary: 'Cardio',
      focus: 'Fuerza y cardio'
    },
    1: { // Martes - Pull + Core
      primary: 'Espalda',
      secondary: 'Bíceps',
      tertiary: 'Abdominales',
      focus: 'Definición superior'
    },
    2: { // Miércoles - Legs + Cardio
      primary: 'Pierna',
      secondary: 'Glúteo',
      tertiary: 'Cardio',
      focus: 'Definición inferior'
    },
    3: { // Jueves - Push + Core
      primary: 'Tríceps',
      secondary: 'Hombro',
      tertiary: 'Abdominales',
      focus: 'Tono muscular'
    },
    4: { // Viernes - Pull + Cardio
      primary: 'Espalda',
      secondary: 'Bíceps',
      tertiary: 'Cardio',
      focus: 'Resistencia'
    },
    5: { // Sábado - Full Body
      primary: 'Pierna',
      secondary: 'Pecho',
      tertiary: 'Abdominales',
      focus: 'Circuito completo'
    },
    6: { // Domingo - Descanso
      primary: 'Descanso',
      secondary: null,
      tertiary: null,
      focus: 'Recuperación'
    }
  },

  'femenino-definicion': {
    0: { // Lunes - Lower Body + Cardio
      primary: 'Glúteo',
      secondary: 'Pierna',
      tertiary: 'Cardio',
      focus: 'Definición inferior'
    },
    1: { // Martes - Upper Body + Core
      primary: 'Pecho',
      secondary: 'Hombro',
      tertiary: 'Abdominales',
      focus: 'Tono superior'
    },
    2: { // Miércoles - Back + Cardio
      primary: 'Espalda',
      secondary: 'Bíceps',
      tertiary: 'Cardio',
      focus: 'Postura y cardio'
    },
    3: { // Jueves - Lower Body + Core
      primary: 'Pierna',
      secondary: 'Glúteo',
      tertiary: 'Abdominales',
      focus: 'Definición completa'
    },
    4: { // Viernes - Upper Body + Cardio
      primary: 'Tríceps',
      secondary: 'Hombro',
      tertiary: 'Cardio',
      focus: 'Resistencia'
    },
    5: { // Sábado - Full Body Circuit
      primary: 'Abdominales',
      secondary: 'Cardio',
      tertiary: null,
      focus: 'Circuito completo'
    },
    6: { // Domingo - Descanso
      primary: 'Descanso',
      secondary: null,
      tertiary: null,
      focus: 'Recuperación'
    }
  },

  // RUTINAS PARA FUERZA
  'masculino-fuerza': {
    0: { // Lunes - Push (Fuerza)
      primary: 'Pecho',
      secondary: 'Hombro',
      tertiary: 'Tríceps',
      focus: 'Fuerza máxima'
    },
    1: { // Martes - Pull (Fuerza)
      primary: 'Espalda',
      secondary: 'Bíceps',
      tertiary: null,
      focus: 'Fuerza de tracción'
    },
    2: { // Miércoles - Legs (Fuerza)
      primary: 'Pierna',
      secondary: 'Glúteo',
      tertiary: null,
      focus: 'Fuerza de piernas'
    },
    3: { // Jueves - Push (Hipertrofia)
      primary: 'Pecho',
      secondary: 'Hombro',
      tertiary: 'Tríceps',
      focus: 'Volumen'
    },
    4: { // Viernes - Pull (Hipertrofia)
      primary: 'Espalda',
      secondary: 'Bíceps',
      tertiary: null,
      focus: 'Volumen'
    },
    5: { // Sábado - Legs (Hipertrofia)
      primary: 'Pierna',
      secondary: 'Glúteo',
      tertiary: null,
      focus: 'Volumen'
    },
    6: { // Domingo - Descanso
      primary: 'Descanso',
      secondary: null,
      tertiary: null,
      focus: 'Recuperación'
    }
  },

  'femenino-fuerza': {
    0: { // Lunes - Lower Body (Fuerza)
      primary: 'Glúteo',
      secondary: 'Pierna',
      tertiary: null,
      focus: 'Fuerza inferior'
    },
    1: { // Martes - Upper Body (Fuerza)
      primary: 'Pecho',
      secondary: 'Hombro',
      tertiary: 'Tríceps',
      focus: 'Fuerza superior'
    },
    2: { // Miércoles - Back (Fuerza)
      primary: 'Espalda',
      secondary: 'Bíceps',
      tertiary: null,
      focus: 'Fuerza de espalda'
    },
    3: { // Jueves - Lower Body (Hipertrofia)
      primary: 'Pierna',
      secondary: 'Glúteo',
      tertiary: null,
      focus: 'Volumen'
    },
    4: { // Viernes - Upper Body (Hipertrofia)
      primary: 'Pecho',
      secondary: 'Hombro',
      tertiary: 'Tríceps',
      focus: 'Volumen'
    },
    5: { // Sábado - Full Body
      primary: 'Espalda',
      secondary: 'Pierna',
      tertiary: 'Abdominales',
      focus: 'Fuerza funcional'
    },
    6: { // Domingo - Descanso
      primary: 'Descanso',
      secondary: null,
      tertiary: null,
      focus: 'Recuperación'
    }
  },

  // RUTINAS PARA RESISTENCIA
  'masculino-resistencia': {
    0: { // Lunes - Push + Cardio
      primary: 'Pecho',
      secondary: 'Hombro',
      tertiary: 'Cardio',
      focus: 'Resistencia superior'
    },
    1: { // Martes - Pull + Core
      primary: 'Espalda',
      secondary: 'Bíceps',
      tertiary: 'Abdominales',
      focus: 'Resistencia de espalda'
    },
    2: { // Miércoles - Legs + Cardio
      primary: 'Pierna',
      secondary: 'Glúteo',
      tertiary: 'Cardio',
      focus: 'Resistencia inferior'
    },
    3: { // Jueves - Push + Core
      primary: 'Tríceps',
      secondary: 'Hombro',
      tertiary: 'Abdominales',
      focus: 'Resistencia de brazos'
    },
    4: { // Viernes - Pull + Cardio
      primary: 'Espalda',
      secondary: 'Bíceps',
      tertiary: 'Cardio',
      focus: 'Endurance'
    },
    5: { // Sábado - Full Body Circuit
      primary: 'Pierna',
      secondary: 'Pecho',
      tertiary: 'Cardio',
      focus: 'Circuito completo'
    },
    6: { // Domingo - Descanso
      primary: 'Descanso',
      secondary: null,
      tertiary: null,
      focus: 'Recuperación'
    }
  },

  'femenino-resistencia': {
    0: { // Lunes - Lower Body + Cardio
      primary: 'Glúteo',
      secondary: 'Pierna',
      tertiary: 'Cardio',
      focus: 'Resistencia inferior'
    },
    1: { // Martes - Upper Body + Core
      primary: 'Pecho',
      secondary: 'Hombro',
      tertiary: 'Abdominales',
      focus: 'Resistencia superior'
    },
    2: { // Miércoles - Back + Cardio
      primary: 'Espalda',
      secondary: 'Bíceps',
      tertiary: 'Cardio',
      focus: 'Resistencia de espalda'
    },
    3: { // Jueves - Lower Body + Core
      primary: 'Pierna',
      secondary: 'Glúteo',
      tertiary: 'Abdominales',
      focus: 'Resistencia completa'
    },
    4: { // Viernes - Upper Body + Cardio
      primary: 'Tríceps',
      secondary: 'Hombro',
      tertiary: 'Cardio',
      focus: 'Endurance'
    },
    5: { // Sábado - Full Body Circuit
      primary: 'Abdominales',
      secondary: 'Cardio',
      tertiary: null,
      focus: 'Circuito completo'
    },
    6: { // Domingo - Descanso
      primary: 'Descanso',
      secondary: null,
      tertiary: null,
      focus: 'Recuperación'
    }
  }
};

// Base de ejercicios completa por grupo muscular - EXPANDIDA
const exerciseDatabase = {
  'Pecho': [
    { name: 'Press de Banca con Barra', sets: 4, reps: '10', difficulty: 'Intermedio' },
    { name: 'Press de Banca Inclinado', sets: 4, reps: '10', difficulty: 'Intermedio' },
    { name: 'Press de Banca Declinado', sets: 4, reps: '10', difficulty: 'Intermedio' },
    { name: 'Press con Mancuernas', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Press Inclinado con Mancuernas', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Press Declinado con Mancuernas', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Aperturas con Mancuernas', sets: 4, reps: '15', difficulty: 'Principiante' },
    { name: 'Aperturas Inclinadas', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Aperturas Declinadas', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Flexiones de Pecho', sets: 4, reps: '20', difficulty: 'Principiante' },
    { name: 'Flexiones Diamante', sets: 4, reps: '15', difficulty: 'Avanzado' },
    { name: 'Flexiones con Palmada', sets: 4, reps: '10', difficulty: 'Avanzado' },
    { name: 'Press con Poleas', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Cruces de Poleas', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Dips en Paralelas', sets: 4, reps: '15', difficulty: 'Avanzado' },
    { name: 'Press de Banca con Goma', sets: 4, reps: '20', difficulty: 'Principiante' },
    { name: 'Press de Banca Smith', sets: 4, reps: '10', difficulty: 'Intermedio' },
    { name: 'Press de Banca con Kettlebell', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Flexiones con Elevación de Pierna', sets: 4, reps: '15', difficulty: 'Avanzado' },
    { name: 'Press de Banca con Pausa', sets: 4, reps: '10', difficulty: 'Avanzado' },
    { name: 'Press de Banca con Cadena', sets: 4, reps: '10', difficulty: 'Avanzado' },
    { name: 'Press de Banca con Banda', sets: 4, reps: '15', difficulty: 'Intermedio' }
  ],
  'Espalda': [
    { name: 'Dominadas', sets: 4, reps: '10', difficulty: 'Avanzado' },
    { name: 'Dominadas con Peso', sets: 4, reps: '10', difficulty: 'Avanzado' },
    { name: 'Dominadas Asistidas', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Dominadas con Agarre Ancho', sets: 4, reps: '10', difficulty: 'Avanzado' },
    { name: 'Dominadas con Agarre Cerrado', sets: 4, reps: '10', difficulty: 'Avanzado' },
    { name: 'Remo con Barra', sets: 4, reps: '10', difficulty: 'Intermedio' },
    { name: 'Remo T-Bar', sets: 4, reps: '10', difficulty: 'Intermedio' },
    { name: 'Remo con Barra T', sets: 4, reps: '10', difficulty: 'Intermedio' },
    { name: 'Jalón al Pecho', sets: 4, reps: '15', difficulty: 'Principiante' },
    { name: 'Jalón al Cuello', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Remo con Mancuerna', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Remo con Mancuerna Unilateral', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Remo Invertido', sets: 4, reps: '15', difficulty: 'Principiante' },
    { name: 'Peso Muerto Rumano', sets: 4, reps: '10', difficulty: 'Avanzado' },
    { name: 'Remo Sentado', sets: 4, reps: '15', difficulty: 'Principiante' },
    { name: 'Pull-ups Asistidas', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Hiperextensiones', sets: 4, reps: '20', difficulty: 'Principiante' },
    { name: 'Remo con Cable', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Remo con Polea Baja', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Remo con Polea Alta', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Pull-down con Agarre Neutro', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Remo con Banda', sets: 4, reps: '20', difficulty: 'Principiante' },
    { name: 'Superman Hold', sets: 4, reps: '30-60s', difficulty: 'Principiante' },
    { name: 'Remo con Kettlebell', sets: 4, reps: '15', difficulty: 'Intermedio' }
  ],
  'Pierna': [
    { name: 'Sentadillas con Barra', sets: 4, reps: '10', difficulty: 'Avanzado' },
    { name: 'Sentadillas Frontales', sets: 4, reps: '10', difficulty: 'Avanzado' },
    { name: 'Sentadillas con Mancuernas', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Sentadillas Goblet', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Sentadillas Sumo', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Sentadillas Búlgaras', sets: 4, reps: '10', difficulty: 'Avanzado' },
    { name: 'Sentadillas con Salto', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Peso Muerto', sets: 4, reps: '10', difficulty: 'Avanzado' },
    { name: 'Peso Muerto Sumo', sets: 4, reps: '10', difficulty: 'Avanzado' },
    { name: 'Peso Muerto Rumano', sets: 4, reps: '10', difficulty: 'Avanzado' },
    { name: 'Peso Muerto con Mancuernas', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Prensa de Piernas', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Prensa de Piernas Inclinada', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Extensiones de Cuádriceps', sets: 4, reps: '15', difficulty: 'Principiante' },
    { name: 'Extensiones de Cuádriceps Unilaterales', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Curl Femoral', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Curl Femoral Acostado', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Curl Femoral Sentado', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Zancadas con Mancuernas', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Zancadas con Barra', sets: 4, reps: '10', difficulty: 'Avanzado' },
    { name: 'Zancadas Laterales', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Zancadas con Salto', sets: 4, reps: '15', difficulty: 'Avanzado' },
    { name: 'Elevación de Talones', sets: 4, reps: '20', difficulty: 'Principiante' },
    { name: 'Elevación de Talones Sentado', sets: 4, reps: '20', difficulty: 'Principiante' },
    { name: 'Elevación de Talones con Mancuernas', sets: 4, reps: '20', difficulty: 'Intermedio' },
    { name: 'Step-ups', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Step-ups con Mancuernas', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Wall Sit', sets: 4, reps: '30-60s', difficulty: 'Principiante' },
    { name: 'Pistol Squat', sets: 4, reps: '10', difficulty: 'Avanzado' },
    { name: 'Sentadillas con Banda', sets: 4, reps: '20', difficulty: 'Principiante' },
    { name: 'Leg Press Hack', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Sentadillas con Kettlebell', sets: 4, reps: '15', difficulty: 'Intermedio' }
  ],
  'Glúteo': [
    { name: 'Hip Thrust', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Hip Thrust con Barra', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Hip Thrust con Mancuernas', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Sentadillas Sumo', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Sentadillas Sumo con Barra', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Patada de Glúteo', sets: 4, reps: '20', difficulty: 'Principiante' },
    { name: 'Patada de Glúteo con Cable', sets: 4, reps: '20', difficulty: 'Intermedio' },
    { name: 'Patada de Glúteo con Banda', sets: 4, reps: '20', difficulty: 'Principiante' },
    { name: 'Peso Muerto Rumano', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Peso Muerto Rumano con Mancuernas', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Abducción de Cadera', sets: 4, reps: '20', difficulty: 'Principiante' },
    { name: 'Abducción de Cadera con Cable', sets: 4, reps: '20', difficulty: 'Intermedio' },
    { name: 'Abducción de Cadera con Banda', sets: 4, reps: '20', difficulty: 'Principiante' },
    { name: 'Sentadilla Búlgara', sets: 4, reps: '10', difficulty: 'Avanzado' },
    { name: 'Step-ups', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Step-ups con Mancuernas', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Glute Bridge', sets: 4, reps: '20', difficulty: 'Principiante' },
    { name: 'Glute Bridge con Banda', sets: 4, reps: '20', difficulty: 'Principiante' },
    { name: 'Glute Bridge con Una Pierna', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Clamshells', sets: 4, reps: '20', difficulty: 'Principiante' },
    { name: 'Fire Hydrants', sets: 4, reps: '20', difficulty: 'Principiante' },
    { name: 'Donkey Kicks', sets: 4, reps: '20', difficulty: 'Principiante' },
    { name: 'Cable Kickback', sets: 4, reps: '20', difficulty: 'Intermedio' },
    { name: 'Hip Abduction Machine', sets: 4, reps: '20', difficulty: 'Principiante' },
    { name: 'Hip Adduction Machine', sets: 4, reps: '20', difficulty: 'Principiante' },
    { name: 'Lateral Band Walk', sets: 4, reps: '25', difficulty: 'Principiante' },
    { name: 'Monster Walk', sets: 4, reps: '25', difficulty: 'Principiante' }
  ],
  'Hombro': [
    { name: 'Press Militar', sets: 4, reps: '10', difficulty: 'Avanzado' },
    { name: 'Press Militar con Mancuernas', sets: 4, reps: '10', difficulty: 'Intermedio' },
    { name: 'Press Militar Sentado', sets: 4, reps: '10', difficulty: 'Intermedio' },
    { name: 'Press Militar de Pie', sets: 4, reps: '10', difficulty: 'Avanzado' },
    { name: 'Elevaciones Laterales', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Elevaciones Laterales con Cable', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Elevaciones Laterales con Banda', sets: 4, reps: '20', difficulty: 'Principiante' },
    { name: 'Elevaciones Frontales', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Elevaciones Frontales con Cable', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Elevaciones Frontales con Barra', sets: 4, reps: '10', difficulty: 'Intermedio' },
    { name: 'Remo al Mentón', sets: 4, reps: '10', difficulty: 'Intermedio' },
    { name: 'Remo al Mentón con Barra', sets: 4, reps: '10', difficulty: 'Intermedio' },
    { name: 'Face Pull', sets: 4, reps: '20', difficulty: 'Principiante' },
    { name: 'Face Pull con Cable', sets: 4, reps: '20', difficulty: 'Principiante' },
    { name: 'Press Arnold', sets: 4, reps: '10', difficulty: 'Avanzado' },
    { name: 'Elevaciones Posteriores', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Elevaciones Posteriores con Cable', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Elevaciones Posteriores con Banda', sets: 4, reps: '20', difficulty: 'Principiante' },
    { name: 'Press con Mancuernas', sets: 4, reps: '10', difficulty: 'Intermedio' },
    { name: 'Press con Mancuernas Sentado', sets: 4, reps: '10', difficulty: 'Intermedio' },
    { name: 'Press con Mancuernas de Pie', sets: 4, reps: '10', difficulty: 'Intermedio' },
    { name: 'Lateral Raises con Kettlebell', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Upright Row', sets: 4, reps: '10', difficulty: 'Intermedio' },
    { name: 'Upright Row con Cable', sets: 4, reps: '10', difficulty: 'Intermedio' },
    { name: 'Shrugs con Barra', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Shrugs con Mancuernas', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Shrugs con Cable', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Reverse Flyes', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Reverse Flyes con Cable', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Lateral Raises con Placa', sets: 4, reps: '15', difficulty: 'Intermedio' }
  ],
  'Tríceps': [
    { name: 'Press Francés', sets: 4, reps: '10', difficulty: 'Intermedio' },
    { name: 'Press Francés con Barra EZ', sets: 4, reps: '10', difficulty: 'Intermedio' },
    { name: 'Press Francés con Mancuernas', sets: 4, reps: '10', difficulty: 'Intermedio' },
    { name: 'Extensiones en Polea', sets: 4, reps: '15', difficulty: 'Principiante' },
    { name: 'Extensiones en Polea Alta', sets: 4, reps: '15', difficulty: 'Principiante' },
    { name: 'Extensiones en Polea Baja', sets: 4, reps: '15', difficulty: 'Principiante' },
    { name: 'Extensiones con Cuerda', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Fondos en Paralelas', sets: 4, reps: '15', difficulty: 'Avanzado' },
    { name: 'Fondos Asistidos', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Fondos con Peso', sets: 4, reps: '10', difficulty: 'Avanzado' },
    { name: 'Patada de Tríceps', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Patada de Tríceps con Cable', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Patada de Tríceps con Banda', sets: 4, reps: '20', difficulty: 'Principiante' },
    { name: 'Press Cerrado', sets: 4, reps: '10', difficulty: 'Intermedio' },
    { name: 'Press Cerrado con Barra', sets: 4, reps: '10', difficulty: 'Intermedio' },
    { name: 'Press Cerrado con Mancuernas', sets: 4, reps: '10', difficulty: 'Intermedio' },
    { name: 'Extensiones con Mancuerna', sets: 4, reps: '15', difficulty: 'Principiante' },
    { name: 'Extensiones con Mancuerna Unilateral', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Diamond Push-ups', sets: 4, reps: '15', difficulty: 'Avanzado' },
    { name: 'Extensiones Overhead', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Extensiones Overhead con Cable', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Extensiones Overhead con Banda', sets: 4, reps: '20', difficulty: 'Principiante' },
    { name: 'Tricep Dips en Banco', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Tricep Kickback con Kettlebell', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Close-Grip Bench Press', sets: 4, reps: '10', difficulty: 'Avanzado' },
    { name: 'JM Press', sets: 4, reps: '10', difficulty: 'Avanzado' },
    { name: 'Tate Press', sets: 4, reps: '10', difficulty: 'Intermedio' },
    { name: 'Tricep Extension con Placa', sets: 4, reps: '15', difficulty: 'Intermedio' }
  ],
  'Bíceps': [
    { name: 'Curl de Bíceps con Barra', sets: 4, reps: '10', difficulty: 'Intermedio' },
    { name: 'Curl de Bíceps con Barra EZ', sets: 4, reps: '10', difficulty: 'Intermedio' },
    { name: 'Curl de Bíceps con Mancuernas', sets: 4, reps: '15', difficulty: 'Principiante' },
    { name: 'Curl de Bíceps Alternado', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Curl de Bíceps Simultáneo', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Curl de Martillo', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Curl de Martillo con Cable', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Curl Concentrado', sets: 4, reps: '15', difficulty: 'Principiante' },
    { name: 'Curl Concentrado con Mancuerna', sets: 4, reps: '15', difficulty: 'Principiante' },
    { name: 'Curl Predicador', sets: 4, reps: '10', difficulty: 'Intermedio' },
    { name: 'Curl Predicador con Barra', sets: 4, reps: '10', difficulty: 'Intermedio' },
    { name: 'Curl Predicador con Mancuernas', sets: 4, reps: '10', difficulty: 'Intermedio' },
    { name: 'Curl Araña', sets: 4, reps: '10', difficulty: 'Intermedio' },
    { name: 'Curl Araña con Barra', sets: 4, reps: '10', difficulty: 'Intermedio' },
    { name: 'Curl Araña con Mancuernas', sets: 4, reps: '10', difficulty: 'Intermedio' },
    { name: 'Curl en Polea', sets: 4, reps: '15', difficulty: 'Principiante' },
    { name: 'Curl en Polea Alta', sets: 4, reps: '15', difficulty: 'Principiante' },
    { name: 'Curl en Polea Baja', sets: 4, reps: '15', difficulty: 'Principiante' },
    { name: 'Curl con Cuerda', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Curl 21s', sets: 4, reps: '21', difficulty: 'Avanzado' },
    { name: 'Curl 21s con Barra', sets: 4, reps: '21', difficulty: 'Avanzado' },
    { name: 'Curl 21s con Mancuernas', sets: 4, reps: '21', difficulty: 'Avanzado' },
    { name: 'Curl con Banda', sets: 4, reps: '20', difficulty: 'Principiante' },
    { name: 'Curl con Kettlebell', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Curl Inclinado', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Curl Inclinado con Mancuernas', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Curl de Bíceps con Placa', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Curl de Bíceps con Cable Cruzado', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Curl de Bíceps con Agarre Ancho', sets: 4, reps: '10', difficulty: 'Intermedio' },
    { name: 'Curl de Bíceps con Agarre Cerrado', sets: 4, reps: '10', difficulty: 'Intermedio' }
  ],
  'Abdominales': [
    { name: 'Crunch', sets: 4, reps: '20', difficulty: 'Principiante' },
    { name: 'Crunch Inverso', sets: 4, reps: '20', difficulty: 'Principiante' },
    { name: 'Crunch con Piernas Elevadas', sets: 4, reps: '20', difficulty: 'Intermedio' },
    { name: 'Crunch con Rotación', sets: 4, reps: '20', difficulty: 'Intermedio' },
    { name: 'Plancha', sets: 4, reps: '30-60s', difficulty: 'Principiante' },
    { name: 'Plancha Lateral', sets: 4, reps: '30-60s', difficulty: 'Intermedio' },
    { name: 'Plancha con Elevación de Pierna', sets: 4, reps: '30-60s', difficulty: 'Intermedio' },
    { name: 'Russian Twist', sets: 4, reps: '25', difficulty: 'Intermedio' },
    { name: 'Russian Twist con Peso', sets: 4, reps: '20', difficulty: 'Intermedio' },
    { name: 'Leg Raises', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Leg Raises Colgado', sets: 4, reps: '10', difficulty: 'Avanzado' },
    { name: 'Hanging Knee Raises', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Mountain Climbers', sets: 4, reps: '25', difficulty: 'Principiante' },
    { name: 'Burpees', sets: 4, reps: '15', difficulty: 'Avanzado' },
    { name: 'Bicycle Crunch', sets: 4, reps: '25', difficulty: 'Intermedio' },
    { name: 'Scissor Kicks', sets: 4, reps: '25', difficulty: 'Intermedio' },
    { name: 'Flutter Kicks', sets: 4, reps: '25', difficulty: 'Intermedio' },
    { name: 'Ab Wheel Rollout', sets: 4, reps: '10', difficulty: 'Avanzado' },
    { name: 'Cable Woodchop', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Cable Rotation', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Pallof Press', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Dead Bug', sets: 4, reps: '20', difficulty: 'Principiante' },
    { name: 'Bird Dog', sets: 4, reps: '20', difficulty: 'Principiante' },
    { name: 'Plank to Downward Dog', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Side Plank with Hip Dip', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Reverse Crunch', sets: 4, reps: '20', difficulty: 'Principiante' },
    { name: 'Cable Crunch', sets: 4, reps: '20', difficulty: 'Intermedio' },
    { name: 'Decline Crunch', sets: 4, reps: '20', difficulty: 'Intermedio' },
    { name: 'Incline Crunch', sets: 4, reps: '20', difficulty: 'Intermedio' },
    { name: 'Crunches con Banda', sets: 4, reps: '20', difficulty: 'Principiante' },
    { name: 'Plank con Banda', sets: 4, reps: '30-60s', difficulty: 'Principiante' }
  ],
  'Cardio': [
    { name: 'Correr', sets: 1, reps: '20-30min', difficulty: 'Intermedio' },
    { name: 'Caminar', sets: 1, reps: '30-45min', difficulty: 'Principiante' },
    { name: 'Bicicleta', sets: 1, reps: '20-30min', difficulty: 'Intermedio' },
    { name: 'Elíptica', sets: 1, reps: '20-30min', difficulty: 'Intermedio' },
    { name: 'Remo', sets: 1, reps: '15-25min', difficulty: 'Intermedio' },
    { name: 'Jumping Jacks', sets: 4, reps: '40', difficulty: 'Principiante' },
    { name: 'Burpees', sets: 4, reps: '15', difficulty: 'Avanzado' },
    { name: 'Mountain Climbers', sets: 4, reps: '40', difficulty: 'Principiante' },
    { name: 'High Knees', sets: 4, reps: '40', difficulty: 'Intermedio' },
    { name: 'Butt Kicks', sets: 4, reps: '40', difficulty: 'Principiante' },
    { name: 'Skipping', sets: 4, reps: '40', difficulty: 'Intermedio' },
    { name: 'Box Jumps', sets: 4, reps: '15', difficulty: 'Avanzado' },
    { name: 'Jump Rope', sets: 4, reps: '2-5min', difficulty: 'Intermedio' },
    { name: 'Stair Master', sets: 1, reps: '15-25min', difficulty: 'Intermedio' },
    { name: 'Treadmill', sets: 1, reps: '20-30min', difficulty: 'Intermedio' },
    { name: 'Rowing Machine', sets: 1, reps: '15-25min', difficulty: 'Intermedio' },
    { name: 'Assault Bike', sets: 1, reps: '10-20min', difficulty: 'Avanzado' },
    { name: 'VersaClimber', sets: 1, reps: '10-20min', difficulty: 'Avanzado' },
    { name: 'Battle Ropes', sets: 4, reps: '30-60s', difficulty: 'Intermedio' },
    { name: 'Sled Push', sets: 4, reps: '20-30m', difficulty: 'Avanzado' },
    { name: 'Sled Pull', sets: 4, reps: '20-30m', difficulty: 'Avanzado' },
    { name: 'Farmer\'s Walk', sets: 4, reps: '20-30m', difficulty: 'Intermedio' },
    { name: 'Suitcase Carry', sets: 4, reps: '20-30m', difficulty: 'Intermedio' },
    { name: 'Turkish Get-up', sets: 4, reps: '10', difficulty: 'Avanzado' },
    { name: 'Kettlebell Swing', sets: 4, reps: '20', difficulty: 'Intermedio' },
    { name: 'Thrusters', sets: 4, reps: '15', difficulty: 'Avanzado' },
    { name: 'Wall Balls', sets: 4, reps: '20', difficulty: 'Intermedio' },
    { name: 'Shuttle Runs', sets: 4, reps: '15', difficulty: 'Intermedio' },
    { name: 'Suicide Runs', sets: 4, reps: '10', difficulty: 'Avanzado' }
  ]
};

export const getMuscleGroupForDay = (gender, bodyType, goal, dayIndex) => {
  const key = `${gender}-${goal}`;
  const routine = personalizedRoutines[key] || personalizedRoutines['masculino-masa'];
  return routine[dayIndex % 7];
};

export const generateRoutine = (gender, goal, muscleGroup) => {
  const routine = [];
  
  // Si es descanso, generar una rutina aleatoria en su lugar
  if (muscleGroup.primary === 'Descanso') {
    // Generar una rutina aleatoria en lugar de descanso
    const randomMuscles = ['Pecho', 'Espalda', 'Pierna', 'Hombro', 'Bíceps', 'Tríceps', 'Glúteo'];
    const randomMuscle = randomMuscles[Math.floor(Math.random() * randomMuscles.length)];
    
    muscleGroup = {
      primary: randomMuscle,
      secondary: null,
      tertiary: null,
      focus: 'Entrenamiento aleatorio'
    };
  }

  // Ajustar series y repeticiones según el objetivo
  // let baseSets, baseReps;
  // switch (goal) {
  //   case 'masa':
  //     baseSets = 4;
  //     baseReps = '8-12';
  //     break;
  //   case 'peso':
  //     baseSets = 3;
  //     baseReps = '15-20';
  //     break;
  //   case 'definicion':
  //     baseSets = 3;
  //     baseReps = '12-15';
  //     break;
  //   default:
  //     baseSets = 3;
  //     baseReps = '10-12';
  // }

  // Función para seleccionar ejercicios
  const selectExercises = (muscle, min = 3, max = 6) => {
    const available = exerciseDatabase[muscle] || [];
    const numExercises = Math.min(max, Math.max(min, available.length));
    const shuffled = [...available].sort(() => 0.5 - Math.random());
    
    return shuffled.slice(0, numExercises).map(ex => ({
      name: ex.name,
      suggestedSets: ex.sets,
      suggestedReps: ex.reps,
      actualSets: '',
      actualReps: '',
      difficulty: ex.difficulty
    }));
  };

  // Agregar ejercicios en orden: músculo grande primero, luego pequeño
  if (muscleGroup.primary) {
    routine.push({ 
      muscle: muscleGroup.primary, 
      exercises: selectExercises(muscleGroup.primary, 4, 6),
      focus: muscleGroup.focus
    });
  }
  
  if (muscleGroup.secondary) {
    routine.push({ 
      muscle: muscleGroup.secondary, 
      exercises: selectExercises(muscleGroup.secondary, 3, 5),
      focus: muscleGroup.focus
    });
  }
  
  if (muscleGroup.tertiary) {
    routine.push({ 
      muscle: muscleGroup.tertiary, 
      exercises: selectExercises(muscleGroup.tertiary, 3, 4),
      focus: muscleGroup.focus
    });
  }

  return routine;
};

export const calculateScore = (suggestedSets, suggestedReps, actualSets, actualReps) => {
  if (actualSets === '' || actualReps === '') return 0;

  const actualSetsNum = parseInt(actualSets);
  const actualTotalReps = parseInt(actualReps);
  const suggestedTotalReps = suggestedSets * parseInt(suggestedReps);

  // Calcular el porcentaje de series completadas
  const setsCompletionRatio = actualSetsNum / suggestedSets;
  
  // Calcular el porcentaje de repeticiones completadas vs sugeridas
  const repsCompletionRatio = actualTotalReps / suggestedTotalReps;
  
  // El score final es el mínimo entre ambos ratios para penalizar si no se completan todas las series
  const score = Math.min(setsCompletionRatio, repsCompletionRatio) * 100;

  return Math.min(Math.round(score), 100);
};

export const validateLogin = (username, password) => {
  const userNum = parseInt(username);
  const passNum = parseInt(password);

  if (isNaN(userNum) || isNaN(passNum)) {
    return false;
  }

  if (userNum >= 1 && userNum <= 15000 && userNum === passNum) {
    return true;
  }
  return false;
};

export const motivationalQuotes = [
  "El dolor es temporal, la gloria es para siempre.",
  "No te rindas, el principio es siempre lo más difícil.",
  "Tu cuerpo puede con todo, es tu mente a la que tienes que convencer.",
  "Cada gota de sudor es un paso más hacia tu meta.",
  "La disciplina es el puente entre tus metas y tus logros.",
  "Hoy es el día para ser mejor que ayer.",
  "No cuentes los días, haz que los días cuenten.",
  "La única mala rutina es la que no se hace.",
  "Conviértete en la versión más fuerte de ti mismo.",
  "El éxito no es un accidente, es trabajo duro y perseverancia.",
  "Entrena como si fueras el segundo, compite como si fueras el primero.",
  "La fuerza no viene de la capacidad física, sino de la voluntad indomable.",
  "Si no te reta, no te cambia.",
  "La diferencia entre lo imposible y lo posible reside en la determinación.",
  "Tu cuerpo escucha lo que tu mente dice.",
  "No hay atajos para ningún lugar que valga la pena ir.",
  "La persistencia es la clave del éxito.",
  "Hazlo por ti, no por nadie más.",
  "El gimnasio es mi terapia.",
  "Suda hoy, sonríe mañana.",
  "La grandeza está en los pequeños esfuerzos diarios.",
  "No esperes el momento perfecto, toma el momento y hazlo perfecto.",
  "La única forma de hacer un gran trabajo es amar lo que haces.",
  "El fracaso es solo la oportunidad de empezar de nuevo con más inteligencia.",
  "Cree en ti y todo será posible.",
  "Tu única competencia eres tú mismo.",
  "La vida es como una bicicleta, para mantener el equilibrio tienes que seguir adelante.",
  "No te detengas cuando estés cansado, detente cuando hayas terminado.",
  "La actitud es una pequeña cosa que marca una gran diferencia.",
  "El camino hacia el éxito está siempre en construcción.",
  "La mejor vista viene después de la subida más dura.",
  "Si puedes soñarlo, puedes lograrlo.",
  "La paciencia es amarga, pero sus frutos son dulces.",
  "La clave del éxito es empezar antes de estar listo.",
  "No hay ascensor al éxito, tienes que tomar las escaleras.",
  "La motivación te pone en marcha, el hábito te mantiene.",
  "El cuerpo logra lo que la mente cree.",
  "Cada día es una nueva oportunidad para cambiar tu vida.",
  "No te compares con los demás, compárate con quien eras ayer.",
  "La constancia vence lo que la dicha no alcanza.",
  "El sudor es la grasa llorando.",
  "Un día a la vez, un entrenamiento a la vez.",
  "Tu salud es tu mayor riqueza.",
  "Invierte en ti, es la mejor inversión.",
  "No hay excusas, solo resultados.",
  "La fuerza crece en los momentos que crees que no puedes más.",
  "El éxito es la suma de pequeños esfuerzos repetidos día tras día.",
  "La única forma de fallar es dejar de intentarlo.",
  "Sé más fuerte que tus excusas.",
  "El gimnasio no construye el cuerpo, construye el carácter."
];



export const getFoodNutrients = (foodName, quantityGrams) => {
  const food = foodDatabase[foodName.toLowerCase()];
  if (!food) return null;
  
  const multiplier = quantityGrams / 100;
  return {
    protein: Math.round(food.protein * multiplier * 10) / 10,
    carbs: Math.round(food.carbs * multiplier * 10) / 10,
    fat: Math.round(food.fat * multiplier * 10) / 10,
    calories: Math.round(food.calories * multiplier)
  };
};
