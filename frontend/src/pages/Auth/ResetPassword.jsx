import { useState } from "react";
import "./ResetPassword.css";

function ResetPassword({ token, onResetComplete }) {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  const isValidPassword =
    /^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/.test(newPassword);

  const handleResetPassword = async (e) => {
    e.preventDefault();

    setMessage("");
    setSuccess(false);

    if (!token) {
      setMessage("Invalid or missing reset link.");
      return;
    }

    if (!isValidPassword) {
      setMessage(
        "Password must contain at least 8 characters, a letter, a number and a special character.",
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        "${import.meta.env.VITE_API_URL}/api/auth/reset-password",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            token,
            newPassword,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Unable to reset password.");
        return;
      }

      setSuccess(true);
      setMessage("Your password has been reset successfully!");
      setNewPassword("");
      setConfirmPassword("");

      setTimeout(() => {
        onResetComplete();
      }, 2500);
    } catch (error) {
      console.error("Reset password error:", error);
      setMessage("Unable to connect. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="reset-password-page">
      <div className="reset-password-card">
        <h2>Reset Password</h2>

        <p>Create a new password for your account.</p>

        <form onSubmit={handleResetPassword}>
          <label>New Password</label>

          <div className="reset-password-input">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Enter new password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>

          <label>Confirm Password</label>

          <input
            type="password"
            placeholder="Confirm new password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />

          <p className="password-hint">
            Minimum 8 characters, including a letter, number and special
            character.
          </p>

          {message && (
            <p className={success ? "reset-success" : "reset-error"}>
              {message}
            </p>
          )}

          <button type="submit" disabled={loading}>
            {loading ? "Resetting..." : "Reset Password"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default ResetPassword;
