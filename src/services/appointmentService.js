import { db } from '../firebase';
import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  onSnapshot,
  deleteDoc,
  doc
} from 'firebase/firestore';

const APPOINTMENTS_COLLECTION = 'appointments';

// Crear una cita
export const createAppointment = async (appointment) => {
  const docRef = await addDoc(collection(db, APPOINTMENTS_COLLECTION), appointment);
  return docRef.id;
};

// Verificar si un slot está disponible
export const isSlotAvailable = async (fullDate, time) => {
  const q = query(
    collection(db, APPOINTMENTS_COLLECTION),
    where('fullDate', '==', fullDate),
    where('time', '==', time)
  );
  const querySnapshot = await getDocs(q);
  // Permitir solo si hay menos de 35 citas para esa fecha y hora exacta
  return querySnapshot.size < 35;
};

// Obtener citas por número de empleado
export const getAppointmentsByEmployee = async (employeeNumber) => {
  const q = query(
    collection(db, APPOINTMENTS_COLLECTION),
    where('employeeNumber', '==', employeeNumber)
  );
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

// Suscribirse a todas las citas en tiempo real
export const subscribeToAllAppointments = (callback) => {
  const unsubscribe = onSnapshot(collection(db, APPOINTMENTS_COLLECTION), (snapshot) => {
    const appointments = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    callback(appointments);
  });
  return unsubscribe;
};

// Suscribirse a las citas de un empleado en tiempo real
export const subscribeToEmployeeAppointments = (employeeNumber, callback) => {
  const q = query(
    collection(db, APPOINTMENTS_COLLECTION),
    where('employeeNumber', '==', employeeNumber)
  );
  const unsubscribe = onSnapshot(q, (snapshot) => {
    const appointments = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    callback(appointments);
  });
  return unsubscribe;
};

// Eliminar una cita por ID
export const deleteAppointment = async (appointmentId) => {
  await deleteDoc(doc(db, APPOINTMENTS_COLLECTION, appointmentId));
}; 