import React, { useState, createContext, useContext, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from "react-router-dom";

// --- Auth Context ---
const AuthContext = createContext();

const useAuth = () => useContext(AuthContext);

const AuthProvider = ({ children }) => {
  const [users, setUsers] = useState(() => {
    // Try to load users from localStorage for persistence
    const stored = localStorage.getItem("users");
    return stored ? JSON.parse(stored) : [];
  });
  const [user, setUser] = useState(() => {
    const logged = localStorage.getItem("loggedInUser");
    return logged ? JSON.parse(logged) : null;
  });

  useEffect(() => {
    localStorage.setItem("users", JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    if (user) localStorage.setItem("loggedInUser", JSON.stringify(user));
    else localStorage.removeItem("loggedInUser");
  }, [user]);

  const register = (username, password) => {
    if (users.find(u => u.username === username)) {
      return false; // user exists
    }
    setUsers([...users, { username, password }]);
    return true;
  };

  const login = (username, password) => {
    const found = users.find(u => u.username === username && u.password === password);
    if (found) {
      setUser(found);
      return true;
    }
    return false;
  };

  const logout = () => setUser(null);

  return (
    <AuthContext.Provider value={{ user, register, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// --- Theme Context ---
const ThemeContext = createContext();

const useTheme = () => useContext(ThemeContext);

const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => {
    const stored = localStorage.getItem("theme");
    return stored || "light";
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => setTheme(t => (t === "light" ? "dark" : "light"));

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

// --- Components ---
const ThemeToggle = () => {
  const { theme, toggleTheme } = useTheme();
  return (
    <button aria-label="Toggle theme" onClick={toggleTheme} className="theme-toggle">
      {theme === "light" ? "🌙" : "☀️"}
    </button>
  );
};

const Register = () => {
  const { register } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const onSubmit = e => {
    e.preventDefault();
    if (!username || !password) {
      setMessage("Please fill in all fields");
      return;
    }
    if (register(username, password)) {
      setMessage("Registered successfully! You can now login.");
      setUsername("");
      setPassword("");
    } else {
      setMessage("Username already exists.");
    }
  };

  return (
    <div className="auth-container">
      <h2>Register</h2>
      <form onSubmit={onSubmit}>
        <input
          placeholder="Username"
          value={username}
          onChange={e => setUsername(e.target.value.trim())}
          autoComplete="off"
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={e => setPassword(e.target.value)}
        />
        <button type="submit">Register</button>
      </form>
      <p className="message">{message}</p>
      <p>
        Already have an account? <Link to="/login">Login here</Link>.
      </p>
    </div>
  );
};

const Login = () => {
  const { login } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const onSubmit = e => {
    e.preventDefault();
    if (login(username, password)) {
      setMessage("");
    } else {
      setMessage("Invalid credentials.");
    }
  };

  const { user } = useAuth();

  if (user) return <Navigate to="/secure" />;

  return (
    <div className="auth-container">
      <h2>Login</h2>
      <form onSubmit={onSubmit}>
        <input
          placeholder="Username"
          value={username}
          onChange={e => setUsername(e.target.value.trim())}
          autoComplete="off"
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={e => setPassword(e.target.value)}
        />
        <button type="submit">Login</button>
      </form>
      <p className="message">{message}</p>
      <p>
        Don't have an account? <Link to="/register">Register here</Link>.
      </p>
    </div>
  );
};

const SecurePage = () => {
  const { user, logout } = useAuth();

  if (!user) return <Navigate to="/login" />;

  return (
    <div className="secure-container">
      <h2>Welcome, {user.username}!</h2>
      <p>This is a secured page only visible to logged-in users.</p>
      <button onClick={logout}>Logout</button>
    </div>
  );
};

const Home = () => {
  const { user } = useAuth();
  return (
    <div className="home-container">
      <h1>Minimal Auth with React & Vite</h1>
      {user ? (
        <p>
          You are logged in as <strong>{user.username}</strong>. Go to{" "}
          <Link to="/secure">secured page</Link>.
        </p>
      ) : (
        <p>
          <Link to="/login">Login</Link> or <Link to="/register">Register</Link> to continue.
        </p>
      )}
    </div>
  );
};

// --- App ---
export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <div className="app">
            <nav className="nav">
              <Link to="/">Home</Link>
              <ThemeToggle />
            </nav>

            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/register" element={<Register />} />
              <Route path="/login" element={<Login />} />
              <Route path="/secure" element={<SecurePage />} />
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </div>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}
