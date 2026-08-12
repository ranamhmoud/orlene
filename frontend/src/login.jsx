import { useState } from "react";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async (event) => {
    event.preventDefault();

    try {
      const response = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        alert("Login successful!");

        // هنستخدم بيانات الـ user بعدين
        localStorage.setItem("user", JSON.stringify(data.user));

        window.location.href = "/";
      } else {
        alert(data.message || "Invalid email or password");
      }
    } catch (error) {
      console.error("Login error:", error);
      alert("Something went wrong. Please try again.");
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-box">
       <p className="section-label">ORLÈNE</p>

        <h1>Welcome Back</h1>
        <p className="auth-subtitle">
          Login to your account and continue shopping.
        </p>

        <form onSubmit={handleLogin}>
          <label>EMAIL</label>
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />

          <label>PASSWORD</label>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />

         <button type="submit">
  LOGIN
</button>
<a
  href="/forgot-password"
  className="forgot-password-link"
>
  Forgot Password?
</a>
        </form>
        <a
  href="/forgot-password"
  className="forgot-password-link"
>
  Forgot Password?
</a>

        <p className="auth-switch">
          Don't have an account? <a href="/signup">Sign Up</a>
        </p>

        <a href="/" className="auth-back">
          ← Back to Store
        </a>
      </div>
    </div>
  );
}

export default Login;