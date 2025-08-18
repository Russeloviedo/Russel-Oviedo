// src/utils/subirAlimentos.js
// Archivo simplificado que funciona únicamente con localStorage

import { alimentosProteinas } from "./alimentosProteinas";
import { alimentosCarbohidratos } from "./alimentosCarbohidratos";
import { alimentosGrasas } from "./alimentosGrasas";

export const subirTodosLosAlimentos = async () => {
  try {
    console.log('🚀 Subiendo alimentos a localStorage...');
    
    // Unimos todos los arrays de alimentos
    const todo = [
      ...alimentosProteinas,
      ...alimentosCarbohidratos,
      ...alimentosGrasas
    ];

    // Guardar en localStorage
    const existingFoods = JSON.parse(localStorage.getItem('alimentosBase')) || [];
    const updatedFoods = [...existingFoods, ...todo];
    localStorage.setItem('alimentosBase', JSON.stringify(updatedFoods));
    
    console.log(`✅ ${todo.length} alimentos agregados a localStorage`);
    return todo.length;
    
  } catch (error) {
    console.error('❌ Error al subir alimentos:', error);
    throw error;
  }
};

// Función para obtener alimentos desde localStorage
export const obtenerAlimentos = () => {
  try {
    const alimentos = JSON.parse(localStorage.getItem('alimentosBase')) || [];
    return alimentos;
  } catch (error) {
    console.error('❌ Error al obtener alimentos:', error);
    return [];
  }
};

// Función para limpiar alimentos del localStorage
export const limpiarAlimentos = () => {
  try {
    localStorage.removeItem('alimentosBase');
    console.log('✅ Alimentos eliminados del localStorage');
  } catch (error) {
    console.error('❌ Error al limpiar alimentos:', error);
  }
};
