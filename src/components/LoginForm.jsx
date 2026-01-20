import{ useMemo, useState} from "react";

export default function LoginForm({ onLogin, loading, error }) {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");

    const [touched, setTouched] = useState({
        username: false,
        password: false,
    });
  const validation = useMemo(() => {
    const usernameError = username.trim() ? "" : "El usuario es requerido.";
    const passwordError = password.trim() ? "" : "La contraseña es requerida.";
    const isValid = !usernameError && !passwordError;
    return { usernameError, passwordError, isValid };
  }, [username, password]);

  function handleSubmit(e) {
    e.preventDefault();
    setTouched({ username: true, password: true });
    if (!validation.isValid) return;
    onLogin({ username: username.trim(), password: password.trim() });
  }

  return (
    <div className="card">
      <h1 className="title">Inicio de sesión</h1>
      <p className="subtitle">Ingresa con las credenciales de la prueba.</p>

      <form onSubmit={handleSubmit} className="form">
        <label className="label">
          Usuario
          <input
            className="input"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            onBlur={() => setTouched((t) => ({ ...t, username: true }))}
            disabled={loading}
            placeholder="admin"
            autoComplete="username"
          />
          {touched.username && validation.usernameError ? (
            <span className="fieldError">{validation.usernameError}</span>
          ) : null}
        </label>

        <label className="label">
          Contraseña
          <input
            className="input"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onBlur={() => setTouched((t) => ({ ...t, password: true }))}
            disabled={loading}
            placeholder="1234"
            autoComplete="current-password"
          />
          {touched.password && validation.passwordError ? (
            <span className="fieldError">{validation.passwordError}</span>
          ) : null}
        </label>

        {error ? <div className="alert">{error}</div> : null}

        <button className="btn" type="submit" disabled={loading}>
          {loading ? "Cargando..." : "Ingresar"}
        </button>
      </form>
    </div>
  );
}   
