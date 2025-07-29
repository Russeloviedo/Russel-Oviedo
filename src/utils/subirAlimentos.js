// src/utils/subirAlimentos.js
import { db } from "../firebase";
import { collection, addDoc } from "firebase/firestore";

import { alimentosProteinas } from "./alimentosProteinas";
import { alimentosCarbohidratos } from "./alimentosCarbohidratos";
import { alimentosGrasas } from "./alimentosGrasas";

export const subirTodosLosAlimentos = async () => {
  const ref = collection(db, "alimentosBase");

  // Unimos todos los arrays de alimentos
  const todo = [
    ...alimentosProteinas,
    ...alimentosCarbohidratos,
    ...alimentosGrasas
  ];

  for (const alimento of todo) {
    try {
      await addDoc(ref, alimento);
      console.log("Alimento agregado:", alimento.nombre);
    } catch (err) {
      console.error("Error al subir:", alimento.nombre, err);
    }
  }
};
