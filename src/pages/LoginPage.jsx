import { useReducer } from "react";
import { Link, useNavigate } from "react-router";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import Button from "../components/ui/Button";
import styles from "./LoginPage.module.css";

const initialState = {
    isSignUp: false,
    email: "",
    password: "",
    showPassword: false,
    error: "",
    successMessage: "",
    isSubmitting: false,
    oauthProvider: null,
};

function reducer(state, action) {
    switch (action.type) {
        case "setEmail":
            return { ...state, email: action.payload };

        case "setPassword":
            return { ...state, password: action.payload };

        case "togglePassword":
            return { ...state, showPassword: !state.showPassword };

        case "toggleMode":
            return {
                ...state,
                isSignUp: !state.isSignUp,
                error: "",
                successMessage: "",
            };

        case "submitStart":
            return {
                ...state,
                isSubmitting: true,
                error: "",
                successMessage: "",
            };

        case "oauthStart":
            return {
                ...state,
                oauthProvider: action.payload,
                error: "",
                successMessage: "",
            };

        case "submitSuccess":
            return {
                ...state,
                isSubmitting: false,
                oauthProvider: null,
                successMessage: action.payload || "",
                error: "",
            };

        case "submitError":
            return {
                ...state,
                isSubmitting: false,
                oauthProvider: null,
                error: action.payload,
            };

        default:
            throw new Error(`Unknown action type: ${action.type}`);
    }
}

function GoogleIcon() {
    return (
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
            />
            <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
            />
            <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
            />
            <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
            />
        </svg>
    );
}

export default function LoginPage() {
    const [state, dispatch] = useReducer(reducer, initialState);
    const {
        isSignUp,
        email,
        password,
        showPassword,
        error,
        successMessage,
        isSubmitting,
        oauthProvider,
    } = state;

    const { login, signup, loginWithOAuth } = useAuth();
    const navigate = useNavigate();
    const isBusy = isSubmitting || Boolean(oauthProvider);

    async function handleOAuthLogin(provider) {
        dispatch({ type: "oauthStart", payload: provider });
        try {
            await loginWithOAuth(provider);
            dispatch({ type: "submitSuccess" });
            navigate("/app");
        } catch (err) {
            if (err.code === "auth/popup-closed-by-user") {
                dispatch({ type: "submitSuccess" });
                return;
            }
            dispatch({
                type: "submitError",
                payload:
                    err.message || "Social sign-in failed. Please try again.",
            });
        }
    }

    async function handleSubmit(e) {
        e.preventDefault();
        dispatch({ type: "submitStart" });

        try {
            if (isSignUp) {
                await signup(email, password);
            } else {
                await login(email, password);
            }
            dispatch({ type: "submitSuccess" });
            navigate("/app");
        } catch (err) {
            dispatch({
                type: "submitError",
                payload:
                    err.message || "Authentication failed. Please try again.",
            });
        }
    }

    return (
        <div className={styles.authPage}>
            <header className={styles.authHeader}>
                <Link to="/" className={styles.authBrand}>
                    <img
                        src="/favicon.svg"
                        alt="AniTrack Logo"
                        className={styles.authLogo}
                    />
                    <span className={styles.authTitle}>AniTrack</span>
                </Link>
            </header>

            <main className={styles.authContainer}>
                <div className={styles.authCard}>
                    <h1 className={styles.authHeading}>
                        {isSignUp ? "Create your account" : "Welcome back"}
                    </h1>
                    <p className={styles.authSubheading}>
                        {isSignUp
                            ? "Sign up to create custom lists, rate animes, and track your watch journey."
                            : "Log in to access your personal lists and reviews."}
                    </p>

                    {error && (
                        <div className={`${styles.authAlert} ${styles.authError}`}>{error}</div>
                    )}
                    {successMessage && (
                        <div className={`${styles.authAlert} ${styles.authSuccess}`}>
                            {successMessage}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className={styles.authForm}>
                        <div className={styles.authField}>
                            <label htmlFor="auth-email">Email Address</label>
                            <input
                                id="auth-email"
                                type="email"
                                placeholder="name@example.com"
                                value={email}
                                onChange={(e) =>
                                    dispatch({
                                        type: "setEmail",
                                        payload: e.target.value,
                                    })
                                }
                                required
                                className={styles.authInput}
                            />
                        </div>

                        <div className={styles.authField}>
                            <label htmlFor="auth-password">Password</label>
                            <div className={styles.authPasswordWrapper}>
                                <input
                                    id="auth-password"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Enter your password"
                                    value={password}
                                    onChange={(e) =>
                                        dispatch({
                                            type: "setPassword",
                                            payload: e.target.value,
                                        })
                                    }
                                    required
                                    className={styles.authInput}
                                />
                                <button
                                    type="button"
                                    className={styles.authEyeBtn}
                                    onClick={() =>
                                        dispatch({ type: "togglePassword" })
                                    }
                                    aria-label={
                                        showPassword
                                            ? "Hide password"
                                            : "Show password"
                                    }
                                >
                                    {showPassword ? (
                                        <EyeOff size={18} />
                                    ) : (
                                        <Eye size={18} />
                                    )}
                                </button>
                            </div>
                        </div>

                        <Button
                            type="submit"
                            className={styles.authSubmitBtn}
                            disabled={isBusy}
                        >
                            {isSubmitting ? (
                                <span className={styles.authBtnLoading}>
                                    <Loader2
                                        size={16}
                                        className={styles.authSpinner}
                                    />
                                    {isSignUp
                                        ? "Creating account..."
                                        : "Signing in..."}
                                </span>
                            ) : isSignUp ? (
                                "Sign Up"
                            ) : (
                                "Log In"
                            )}
                        </Button>
                    </form>

                    <div className={styles.oauthDivider}>
                        <span>or continue with</span>
                    </div>

                    <div className={styles.oauthButtons}>
                        <button
                            type="button"
                            className={styles.oauthBtn}
                            disabled={isBusy}
                            onClick={() => handleOAuthLogin("google")}
                        >
                            {oauthProvider === "google" ? (
                                <Loader2 size={16} className={styles.authSpinner} />
                            ) : (
                                <GoogleIcon />
                            )}
                            <span>Continue with Google</span>
                        </button>
                    </div>

                    <div className={styles.authToggle}>
                        <p>
                            {isSignUp
                                ? "Already have an account?"
                                : "Don't have an account yet?"}{" "}
                            <button
                                type="button"
                                className={styles.authToggleBtn}
                                onClick={() =>
                                    dispatch({ type: "toggleMode" })
                                }
                            >
                                {isSignUp ? "Log in" : "Sign up"}
                            </button>
                        </p>
                    </div>
                </div>
            </main>
        </div>
    );
}
