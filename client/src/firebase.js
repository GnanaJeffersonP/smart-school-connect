
import { initializeApp } from "firebase/app";
import {getAuth } from "firebase/auth"



const firebaseConfig = {
  apiKey: "AIzaSyDpb8NvpDDTF8Wpe0Dsj4CVFeLSdOT8M_M",
  authDomain: "school-connect-42a99.firebaseapp.com",
  projectId: "school-connect-42a99",
  storageBucket: "school-connect-42a99.firebasestorage.app",
  messagingSenderId: "505178663709",
  appId: "1:505178663709:web:633d5905e82ffa6c0b4ff4",
  measurementId: "G-HVSMMX1MNK"
};


const app = initializeApp(firebaseConfig);
const auth = getAuth(app)

export default auth
