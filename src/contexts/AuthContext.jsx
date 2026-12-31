/* eslint-disable react-refresh/only-export-components */
import { createContext, useEffect, useReducer } from "react";
import {
    createUserWithEmailAndPassword,
    GoogleAuthProvider,
    onAuthStateChanged,
    signInWithEmailAndPassword,
    signInWithPopup,
    signOut,
} from "firebase/auth";
import { auth } from "../services/firebase";

const AuthContext = createContext();

const initialState = {
    user: null,
    isLoading: true,
};

function reducer(state, action) {
    switch (action.type) {
        case "setuser":
            return { ...state, isLoading: false, user: action.payload };

        default:
            throw new Error("Unknown Action");
    }
}

const oauthProviders = {
    google: () => new GoogleAuthProvider(),
};

function AuthProvider({ children }) {
    const [state, dispatch] = useReducer(reducer, initialState);

    const { user, isLoading } = state;

    // as we talk to the session of the browser
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
            dispatch({ type: "setuser", payload: firebaseUser });
        });

        return () => unsubscribe();
    }, []);

    // login
    function login(email, password) {
        return signInWithEmailAndPassword(auth, email, password);
    }

    // signup
    function signup(email, password) {
        return createUserWithEmailAndPassword(auth, email, password);
    }

    // oauth
    function loginWithOAuth(provider) {
        const createProvider = oauthProviders[provider];

        if (!createProvider)
            throw new Error(`Unsupported provider: ${provider}`);

        return signInWithPopup(auth, createProvider());
    }

    // logout
    function logout() {
        return signOut(auth);
    }

    return (
        <AuthContext.Provider
            value={{ user, isLoading, login, signup, loginWithOAuth, logout }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export { AuthContext, AuthProvider };
