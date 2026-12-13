import { createUserWithEmailAndPassword } from "firebase/auth"; // signUp
import { signInWithEmailAndPassword } from "firebase/auth"; //signIn
import { auth } from "./firebase.mjs"

export async function signUp(email, password) {
    const userCred = await createUserWithEmailAndPassword(
        auth,
        email,
        password,
    )
    return userCred.user;
}

export async function login(email, password) {

    const userCred = signInWithEmailAndPassword(
        auth,
        email,
        password
    )
    return userCred.user;
}