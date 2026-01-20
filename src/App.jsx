import { useEffect, useState, useCallback } from "react";
import "./App.css";
import LoginForm from "./components/LoginForm";
import AlbumsTable from "./components/AlbumsTable";

const VALID_USER = "admin";
const VALID_PASS = "1234";
const STORAGE_KEY = "react_test_isAuth";

export default function App() {
  const [isAuth, setIsAuth] = useState(false);

  const [loadingAuth, setLoadingAuth] = useState(false);
  const [authError, setAuthError] = useState("");

  // ✅ Persistencia: al cargar la app, leer localStorage
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "true") {
      setIsAuth(true);
    }
  }, []);

  const handleLogin = useCallback(({ username, password }) => {
    setLoadingAuth(true);
    setAuthError("");

    // Simular proceso de autenticación (loading)
    setTimeout(() => {
      const ok = username === VALID_USER && password === VALID_PASS;

      if (ok) {
        setIsAuth(true);
        localStorage.setItem(STORAGE_KEY, "true"); // ✅ guardar sesión
      } else {
        setAuthError("Usuario o contraseña incorrectos.");
      }

      setLoadingAuth(false);
    }, 900);
  }, []);

  const handleLogout = useCallback(() => {
    setIsAuth(false);
    setAuthError("");
    setLoadingAuth(false);
    localStorage.removeItem(STORAGE_KEY); // ✅ limpiar sesión
  }, []);

  return (
    <div className="page">
      <div className="container">
        {!isAuth ? (
          <LoginForm
            onLogin={handleLogin}
            loading={loadingAuth}
            error={authError}
          />
        ) : (
          <AlbumsTable onLogout={handleLogout} />
        )}

        <footer className="footer">
          PRUEBA FABIAN ANDRES ORTIZ CIFUENTES
        </footer>
      </div>
    </div>
  );
}
