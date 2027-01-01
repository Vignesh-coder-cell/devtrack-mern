
import React, { useState } from "react";
import { authApi } from "./services/api";
import "./login.css";

function Login({ onLogin }) {
    const [mode, setMode] = useState("login");
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setNotice("");
        setSubmitting(true);

        try {
            if (mode === "register") {
                await authApi.register({ name, email, password });
                setMode("login");
                setPassword("");
                setNotice("Account created. Sign in with your new credentials.");
            } else {
                const data = await authApi.login({ email, password });
                localStorage.setItem("token", data.token);
                localStorage.setItem("user", JSON.stringify(data.user));
                onLogin();
            }
        } catch (authError) {
            setError(authError.message);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="login-container">
            <div className="login-box">

                <h1>CineBook</h1>
                <p>{mode === "login" ? "Sign in to find your next movie night." : "Create an account to start booking."}</p>

                <form onSubmit={handleSubmit}>
                    {mode === "register" && (
                        <>
                            <label htmlFor="register-name">Name</label>
                            <input
                                id="register-name"
                                type="text"
                                placeholder="Enter your name"
                                value={name}
                                autoComplete="name"
                                onChange={(e) => setName(e.target.value)}
                                required
                            />
                        </>
                    )}

                    <label htmlFor="auth-email">Email Address</label>
                    <input
                        id="auth-email"
                        type="email"
                        placeholder="Enter your email"
                        value={email}
                        autoComplete="email"
                        onChange={(e) =>
                            setEmail(e.target.value)
                        }
                        required
                    />

                    <label htmlFor="auth-password">Password</label>
                    <input
                        id="auth-password"
                        type="password"
                        placeholder="Enter your password"
                        value={password}
                        autoComplete={mode === "login" ? "current-password" : "new-password"}
                        onChange={(e) =>
                            setPassword(e.target.value)
                        }
                        required
                    />

                    {error && <p className="error" role="alert">{error}</p>}
                    {notice && <p className="success" role="status">{notice}</p>}

                    <button type="submit" disabled={submitting}>
                        {submitting
                            ? (mode === "login" ? "Signing in..." : "Creating account...")
                            : (mode === "login" ? "Sign in" : "Create account")}
                    </button>

                </form>

                <p className="auth-switch">
                    {mode === "login" ? "Don't have an account?" : "Already have an account?"}{" "}
                    <button
                        type="button"
                        className="auth-switch-button"
                        onClick={() => {
                            setMode(mode === "login" ? "register" : "login");
                            setError("");
                            setNotice("");
                        }}
                    >
                        {mode === "login" ? "Create one" : "Sign in"}
                    </button>
                </p>

            </div>
        </div>
    );
}

export default Login;
