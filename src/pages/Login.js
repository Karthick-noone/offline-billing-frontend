import React, { useState } from "react";
import './../assets/css/Login.css';
import { X, Eye, EyeOff, Lock } from "lucide-react";
import { ApiUrl } from "../utils/api/ApiUrl";
import GlobalAlert from "../components/GlobalAlert";

const Login = ({ onLogin, onClose }) => {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [alert, setAlert] = useState({ message: "", type: "success" });

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await fetch(`${ApiUrl}/api/store/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const data = await res.json();

      if (data.success) {
        onLogin(data.user); // this will close overlay and navigate
      } else {
        // alert(data.message || "Incorrect password!");
        setAlert({ message: data.message || "Incorrect password!", type: "error" });

      }
    } catch (err) {
      console.error(err);
      // alert("Something went wrong!");
      setAlert({ message: "Something went wrong!", type: "error" });

    }
  };



  return (
    <div className="login-overlay">
      <form className="login-form" onSubmit={handleSubmit}>
        <button type="button" className="close-btn" onClick={onClose}>
          <X size={20} />
        </button>
        <h2>Admin Login</h2>
        <div className="password-label-group">
          <Lock className="lock-icon" size={18} />
          <label >Password</label>
        </div>
        <div className="input-group">


          <div className="password-wrapper">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoFocus
              placeholder="Enter your password"
            />
            <span
              className="eye-icon"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <Eye size={18} /> : <EyeOff size={18} />}
            </span>
          </div>

        </div>

        <button type="submit" className="login-btn">Login</button>
      </form>

      <GlobalAlert
        message={alert.message}
        type={alert.type}
        onClose={() => setAlert({ message: "", type: "success" })}
      />

    </div>
  );
};

export default Login;
