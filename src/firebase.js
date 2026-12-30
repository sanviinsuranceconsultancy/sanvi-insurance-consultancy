
import { initializeApp } from 'firebase/app'
import { getAuth, initializeAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'


const firebaseConfig = {
  apiKey: "AIzaSyBmLq796CbnjMZTvz8NrJqSpMc8x-e6TJg",
  authDomain: "sanvi-insurance-consultancy.firebaseapp.com",
  projectId: "sanvi-insurance-consultancy",
  storageBucket: "sanvi-insurance-consultancy.firebasestorage.app",
  messagingSenderId: "97441391029",
  appId: "1:97441391029:web:e5e93c4070b452ca9479fc"
}

const app = initializeApp(firebaseConfig)

export const auth = getAuth(app)
export const db = getFirestore(app)


export const employeeApp = initializeApp(firebaseConfig, 'employeeApp')
export const employeeAuth = getAuth(employeeApp)
