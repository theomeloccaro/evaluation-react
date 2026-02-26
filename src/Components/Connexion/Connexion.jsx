import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { isAuthenticated, isAdmin, login, signup } from "../../Services/auth";
import { setIsAdmin, setJwt } from "../../Store/authSlice";
import "./connexion.css";

export function Connexion({ mode = "login" }) {
    const isLogin = mode === "login";
    const [credentials, setCredentials] = useState({ id: "", password: "" });
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const storeAuth = useSelector((state) => state.auth.isAuthenticated);

    // if user already authenticated, redirect
    if (storeAuth) {
      navigate("/");
    }

    const handleChange = (event) => {
        const { name, value } = event.target;
        setCredentials((previous) => ({ ...previous, [name]: value }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setLoading(true);
        setError("");
        setMessage("");

        try {
            if (isLogin) {
                const data = await login(credentials);

                if (!isAuthenticated()) {
                    setError("JWT non reçu : utilisateur non connecté");
                    return;
                }

                const token = localStorage.getItem("jwt");
                if (token) {
                    dispatch(setJwt(token));
                    const adminStatus = await isAdmin();
                    dispatch(setIsAdmin(adminStatus));
                }

                setMessage(data?.message || "Connexion réussie");
                navigate("/");
                return;
            }

            const data = await signup(credentials);
            setMessage(data?.message || "Inscription réussie");
            navigate("/login");
        } catch (submitError) {
            const apiMessage = submitError?.response?.data?.message;
            setError(apiMessage || "Une erreur est survenue");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="connexion">
            <div className="connexion-inner">
                <h1>{isLogin ? "Connexion" : "Inscription"}</h1>
                <p className="tagline">
                    {isLogin ? "Bienvenue — connectez-vous" : "Créez votre compte"}
                </p>

                <form className="connexion-form" onSubmit={handleSubmit}>
                    <label htmlFor="id">ID:</label>
                    <input
                        type="text"
                        id="id"
                        name="id"
                        value={credentials.id}
                        onChange={handleChange}
                        required
                    />

                    <label htmlFor="password">Password:</label>
                    <input
                        type="password"
                        id="password"
                        name="password"
                        value={credentials.password}
                        onChange={handleChange}
                        required
                    />

                    <button type="submit" disabled={loading}>
                        {loading ? "Chargement..." : isLogin ? "Login" : "Signup"}
                    </button>
                </form>

                {message && <p>{message}</p>}
                {error && <p>{error}</p>}

                <p>
                    {isLogin ? "Pas de compte ?" : "Déjà un compte ?"} {" "}
                    <Link to={isLogin ? "/signup" : "/login"}>
                        {isLogin ? "Créer un compte" : "Se connecter"}
                    </Link>
                </p>
            </div>
        </div>
    );
}