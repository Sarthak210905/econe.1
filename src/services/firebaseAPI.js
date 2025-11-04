import { auth, firestore, storage } from '../utils/firebase';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
} from 'firebase/auth';
import {
  collection,
  addDoc,
  getDocs,
  doc,
  setDoc,
  getDoc,
  query,
  where,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

// Auth helpers (email/password as example)
export const firebaseAuthAPI = {
  register: async (email, password) => {
    const userCred = await createUserWithEmailAndPassword(auth, email, password);
    return userCred;
  },
  login: async (email, password) => {
    const userCred = await signInWithEmailAndPassword(auth, email, password);
    return userCred;
  },
  logout: async () => await signOut(auth),
  resetPassword: async (email) => await sendPasswordResetEmail(auth, email),
};

// Simple Firestore wrapper for grievances collection
const grievancesCol = collection(firestore, 'grievances');
export const firebaseGrievanceAPI = {
  create: async (payload) => {
    const docRef = await addDoc(grievancesCol, payload);
    return { id: docRef.id };
  },
  list: async (filters = {}) => {
    // Basic listing (no pagination). For production add queries & pagination.
    const snap = await getDocs(grievancesCol);
    const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    return items;
  },
  getById: async (id) => {
    const docRef = doc(firestore, 'grievances', id);
    const snap = await getDoc(docRef);
    return snap.exists() ? { id: snap.id, ...snap.data() } : null;
  },
};

// Storage helper
export const firebaseStorageAPI = {
  uploadImage: async (file, path = 'uploads') => {
    const storageRef = ref(storage, `${path}/${Date.now()}_${file.name}`);
    await uploadBytes(storageRef, file);
    const url = await getDownloadURL(storageRef);
    return url;
  },
};

export default {
  firebaseAuthAPI,
  firebaseGrievanceAPI,
  firebaseStorageAPI,
};
