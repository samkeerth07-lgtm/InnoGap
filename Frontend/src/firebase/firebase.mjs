// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth"
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
    apiKey: "AIzaSyC0tJSJP-0B39Pa0w8ClxEpPUMvgXb9-Ho",
    authDomain: "innogap---web.firebaseapp.com",
    projectId: "innogap---web",
    storageBucket: "innogap---web.firebasestorage.app",
    messagingSenderId: "657116157426",
    appId: "1:657116157426:web:de2737939cd95f50e6c76b",
    measurementId: "G-0GKW2HJMSB"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
export const auth = getAuth(app);