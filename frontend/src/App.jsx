import { Routes, Route, Navigate } from "react-router-dom";
import Store from "./Store";
import Admin from "./Admin";
import AdminLogin from "./adminlogin";
import Signup from "./signup";
import "./App.css";
import ForgotPassword from "./forgotpassword";
import Login from "./login";

function ProtectedAdmin() {
  const isLoggedIn =
    localStorage.getItem("adminLoggedIn") === "true";

  if (!isLoggedIn) {
    return <Navigate to="/admin-login" replace />;
  }

  return <Admin />;
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Store />} />
      <Route path="/login" element={<Login />} />
      <Route
  path="/forgot-password"
  element={<ForgotPassword />}
/>
      <Route
        path="/admin-login"
        element={<AdminLogin />}
      />
      <Route path="/signup" element={<Signup />} />
      <Route
        path="/admin"
        element={<ProtectedAdmin />}
      />
    </Routes>
  );
}

export default App;