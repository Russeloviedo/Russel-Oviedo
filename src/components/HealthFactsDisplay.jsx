import React, { useState, useEffect } from "react";

const healthFacts = {
  "🏋️ Ejercicio": [
    "¿Sabías que 30 minutos de caminata rápida al día reducen el riesgo de enfermedades cardíacas?",
    "¿Sabías que hacer sentadillas activa más de 200 músculos a la vez?",
    "¿Sabías que el entrenamiento de fuerza acelera tu metabolismo incluso en reposo?",
    "¿Sabías que saltar la cuerda 10 minutos equivale a correr 30 minutos?",
    "¿Sabías que el cardio mejora la memoria al aumentar el flujo sanguíneo al cerebro?",
    "¿Sabías que entrenar al aire libre puede aumentar la motivación hasta un 20% más que en interiores?",
    "¿Sabías que la postura correcta al hacer pesas previene lesiones más que el peso mismo?",
    "¿Sabías que la calistenia (ejercicios con tu propio peso) es tan efectiva como el gimnasio para ganar fuerza?",
    "¿Sabías que 15 minutos de HIIT pueden quemar más calorías que 1 hora de cardio moderado?",
    "¿Sabías que entrenar fuerza ayuda a mejorar la densidad ósea?",
    "¿Sabías que correr descalzo en césped puede mejorar el equilibrio y la postura?",
    "¿Sabías que el ejercicio libera endorfinas, conocidas como \"hormonas de la felicidad\"?",
    "¿Sabías que bailar es uno de los mejores ejercicios cardiovasculares?",
    "¿Sabías que el ejercicio regular reduce hasta un 30% el riesgo de depresión?",
    "¿Sabías que ejercitarte 3 veces por semana mejora la productividad en el trabajo?",
    "¿Sabías que la natación es el deporte más completo porque trabaja todos los grupos musculares?",
    "¿Sabías que los músculos queman más calorías en reposo que la grasa?",
    "¿Sabías que el entrenamiento de intervalos quema grasa incluso horas después de hacerlo?",
    "¿Sabías que correr fortalece no solo las piernas, sino también el corazón y los pulmones?",
    "¿Sabías que levantar pesas puede mejorar la postura y aliviar dolores de espalda?",
    "¿Sabías que ejercitarte en la mañana puede mejorar tu energía durante todo el día?",
    "¿Sabías que caminar después de comer ayuda a controlar los niveles de azúcar en sangre?",
    "¿Sabías que practicar yoga mejora la flexibilidad y también la concentración?",
    "¿Sabías que subir escaleras a diario puede mejorar tu salud cardiovascular rápidamente?",
    "¿Sabías que entrenar con música puede aumentar tu rendimiento hasta un 15%?"
  ],
  "😴 Sueño": [
    "¿Sabías que dormir 7–9 horas mejora la memoria y el aprendizaje?",
    "¿Sabías que la falta de sueño puede aumentar el apetito por alimentos altos en calorías?",
    "¿Sabías que dormir poco debilita el sistema inmune?",
    "¿Sabías que las siestas de 20 minutos mejoran la concentración sin afectar el sueño nocturno?",
    "¿Sabías que un mal sueño puede reducir el rendimiento deportivo hasta en un 30%?",
    "¿Sabías que la hormona del crecimiento se libera principalmente durante el sueño profundo?",
    "¿Sabías que dormir bien ayuda a regular el azúcar en la sangre?",
    "¿Sabías que la falta de sueño puede provocar aumento de peso?",
    "¿Sabías que usar pantallas antes de dormir reduce la producción de melatonina?",
    "¿Sabías que dormir en una habitación oscura mejora la calidad del descanso?",
    "¿Sabías que el sueño REM es clave para la creatividad y el aprendizaje?",
    "¿Sabías que dormir menos de 6 horas puede aumentar el riesgo de hipertensión?",
    "¿Sabías que una rutina regular de sueño ayuda al cuerpo a equilibrar hormonas?",
    "¿Sabías que el insomnio crónico está relacionado con mayor riesgo de depresión?",
    "¿Sabías que dormir bien mejora la fuerza muscular?",
    "¿Sabías que la falta de sueño aumenta el estrés y la irritabilidad?",
    "¿Sabías que la cafeína puede afectar el sueño incluso 6 horas después de tomarla?",
    "¿Sabías que el sueño profundo ayuda a reparar los músculos después del ejercicio?",
    "¿Sabías que acostarse y levantarse a la misma hora mejora la salud?",
    "¿Sabías que dormir lo suficiente ayuda a controlar el hambre?",
    "¿Sabías que el sueño afecta directamente tu capacidad de concentración?",
    "¿Sabías que dormir bien puede fortalecer el sistema inmune frente a resfriados?",
    "¿Sabías que la apnea del sueño no tratada aumenta el riesgo de infarto?",
    "¿Sabías que dormir bien mejora la coordinación y los reflejos?",
    "¿Sabías que un colchón adecuado influye tanto como las horas de sueño?"
  ],
  "🥗 Nutrición": [
    "¿Sabías que la proteína es esencial para reparar músculos después del ejercicio?",
    "¿Sabías que la fibra ayuda a prevenir enfermedades digestivas?",
    "¿Sabías que el agua regula la temperatura corporal y el rendimiento físico?",
    "¿Sabías que el hierro es clave para transportar oxígeno en la sangre?",
    "¿Sabías que los carbohidratos son la principal fuente de energía del cuerpo?",
    "¿Sabías que el omega-3 de los pescados ayuda a la salud del corazón?",
    "¿Sabías que las frutas y verduras reducen el riesgo de enfermedades crónicas?",
    "¿Sabías que el calcio es fundamental para huesos fuertes?",
    "¿Sabías que el exceso de azúcar aumenta el riesgo de diabetes tipo 2?",
    "¿Sabías que el aguacate es una fuente de grasas saludables?",
    "¿Sabías que comer despacio ayuda a controlar el peso?",
    "¿Sabías que las proteínas vegetales (como lentejas) son tan útiles como las animales?",
    "¿Sabías que una dieta equilibrada mejora la concentración?",
    "¿Sabías que el té verde acelera ligeramente el metabolismo?",
    "¿Sabías que la vitamina C ayuda a absorber mejor el hierro?",
    "¿Sabías que el exceso de sal puede causar hipertensión?",
    "¿Sabías que la deshidratación reduce el rendimiento deportivo hasta un 20%?",
    "¿Sabías que los frutos secos son excelentes snacks saludables?",
    "¿Sabías que desayunar mejora el rendimiento cognitivo y físico?",
    "¿Sabías que los batidos de proteína ayudan a la recuperación muscular?",
    "¿Sabías que los alimentos integrales aportan más nutrientes que los refinados?",
    "¿Sabías que la vitamina D es clave para la absorción de calcio?",
    "¿Sabías que comer fruta a diario reduce el riesgo de obesidad?",
    "¿Sabías que el alcohol en exceso afecta el rendimiento deportivo?",
    "¿Sabías que planear tus comidas reduce los antojos poco saludables?"
  ],
  "🌱 Hábitos saludables": [
    "¿Sabías que lavarse las manos reduce un 30% las enfermedades comunes?",
    "¿Sabías que caminar al aire libre mejora el estado de ánimo?",
    "¿Sabías que escuchar música reduce el estrés?",
    "¿Sabías que leer 20 minutos al día mejora la memoria?",
    "¿Sabías que escribir gratitud cada día aumenta la felicidad?",
    "¿Sabías que tener plantas en casa reduce el estrés?",
    "¿Sabías que reír fortalece el sistema inmune?",
    "¿Sabías que pasar tiempo con amigos mejora la salud mental?",
    "¿Sabías que tomar descansos en el trabajo aumenta la productividad?",
    "¿Sabías que la meditación reduce la presión arterial?",
    "¿Sabías que pasar menos tiempo en pantallas mejora el sueño?",
    "¿Sabías que organizar tu espacio reduce la ansiedad?",
    "¿Sabías que ayudar a otros libera endorfinas?",
    "¿Sabías que evitar multitareas mejora la concentración?",
    "¿Sabías que tomar sol unos minutos diarios ayuda a producir vitamina D?",
    "¿Sabías que la postura recta aumenta la confianza?",
    "¿Sabías que hidratarte al despertar activa el metabolismo?",
    "¿Sabías que sonreír reduce el estrés?",
    "¿Sabías que escuchar tu canción favorita puede mejorar tu rendimiento físico?",
    "¿Sabías que tomar descansos visuales evita fatiga ocular?",
    "¿Sabías que fijar metas pequeñas facilita formar hábitos?",
    "¿Sabías que dormir bien aumenta la creatividad?",
    "¿Sabías que mantener rutinas mejora la disciplina?",
    "¿Sabías que la constancia es más importante que la intensidad en los hábitos?",
    "¿Sabías que pequeños cambios diarios generan grandes resultados a largo plazo?"
  ]
};

export default function HealthFactsDisplay({ onNavigateToEmployeeData }) {
  const [currentCategory, setCurrentCategory] = useState("");
  const [currentFact, setCurrentFact] = useState("");
  const [isVisible, setIsVisible] = useState(false);
  const [timeLeft, setTimeLeft] = useState(8);

  useEffect(() => {
    // Mostrar con animación
    setIsVisible(true);
    
    // Seleccionar categoría y dato aleatorio
    const categories = Object.keys(healthFacts);
    const randomCategory = categories[Math.floor(Math.random() * categories.length)];
    const facts = healthFacts[randomCategory];
    const randomFact = facts[Math.floor(Math.random() * facts.length)];
    
    setCurrentCategory(randomCategory);
    setCurrentFact(randomFact);

    // Contador regresivo
    const countdown = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(countdown);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // Auto-redirigir después de 8 segundos
    const timer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(() => {
        // Redirigir a datos de empleado en lugar de volver al botón
        onNavigateToEmployeeData();
      }, 500); // Esperar a que termine la animación
    }, 8000);

    return () => {
      clearTimeout(timer);
      clearInterval(countdown);
    };
  }, [onNavigateToEmployeeData]);

  const handleBackClick = () => {
    setIsVisible(false);
    setTimeout(() => {
      // Redirigir a datos de empleado inmediatamente
      onNavigateToEmployeeData();
    }, 500);
  };

  return (
    <div className={`transition-all duration-500 ease-in-out ${
      isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
    }`}>
      {/* Categoría */}
      <div className="text-center mb-6">
        <h2 className="text-3xl sm:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-500 via-pink-500 to-rose-500 mb-2">
          {currentCategory}
        </h2>
        <div className="w-24 h-1 bg-gradient-to-r from-fuchsia-500 to-rose-500 mx-auto rounded-full"></div>
      </div>

      {/* Dato curioso */}
      <div className="bg-white/10 backdrop-blur-lg rounded-3xl p-8 sm:p-10 border border-white/20 shadow-2xl">
        <div className="text-center">
          <div className="text-6xl sm:text-7xl mb-6 animate-bounce">
            {currentCategory.includes("Ejercicio") && "🏋️"}
            {currentCategory.includes("Sueño") && "😴"}
            {currentCategory.includes("Nutrición") && "🥗"}
            {currentCategory.includes("Hábitos") && "🌱"}
          </div>
          
          <p className="text-lg sm:text-xl text-white/90 leading-relaxed mb-6">
            {currentFact}
          </p>
          
          <div className="text-sm text-white/60">
            💡 Dato curioso de salud
          </div>
        </div>
      </div>

      {/* Botón para ir a datos de empleado */}
      <div className="text-center mt-6">
        <button
          onClick={handleBackClick}
          className="px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white rounded-2xl transition-all duration-300 hover:scale-105 shadow-lg hover:shadow-xl"
        >
          🚀 Ir a Datos de Empleado
        </button>
      </div>

      {/* Contador regresivo */}
      <div className="text-center mt-4">
        <div className="text-sm text-white/70 mb-2">
          ⏱️ Redirigiendo automáticamente en:
        </div>
        <div className="text-2xl font-bold text-white">
          {timeLeft}s
        </div>
        <div className="text-xs text-white/50 mt-2">
          🔄 Serás redirigido a &quot;Datos de empleado&quot;
        </div>
      </div>
    </div>
  );
}
