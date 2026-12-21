import BookingsPage from "../Bookings/BookingsPage";
import HomePage from "../Home/HomePage";
import { useState, useCallback, useRef, useEffect } from "react";
import { Video } from "lucide-react";
import Cropper from "react-easy-crop";
import "./AuthPage.css";
import googleIcon from "../../assets/google.png";
import appleIcon from "../../assets/apple.png";
import emailIcon from "../../assets/email.png";
import mobileIcon from "../../assets/mobile.png";
import backArrowIcon from "../../assets/back-arrow.png";
import eyeIcon from "../../assets/eye.png";
import warningIcon from "../../assets/warning.png";
import redWarningIcon from "../../assets/redwarning.png";
import profileIcon from "../../assets/profile.png";
import plusIcon from "../../assets/plus.png";
import pictureIcon from "../../assets/picture.png";
import sendIcon from "../../assets/send.png";
import linkIcon from "../../assets/link.png";
import sellIcon from "../../assets/sell.png";
import pinnedIcon from "../../assets/pinned.png";
import tickIcon from "../../assets/tick.png";

import colorRed from "../../assets/Ellipsered.png";
import colorOrange from "../../assets/Ellipseorange.png";
import colorBlack from "../../assets/Ellipseblack.png";
import colorPurple from "../../assets/Ellipseblue.png";

import highlightImage from "../../assets/doter.png";
import creatorProfileImage from "../../assets/Dp.png";
import creatorHeroImage from "../../assets/Heroimage.png";

import dotImage from "../../assets/Ellipsedot.png";

const createCroppedImage = async (imageSrc, pixelCrop) => {
  const image = new Image();
  image.src = imageSrc;

  await new Promise((resolve, reject) => {
    image.onload = resolve;
    image.onerror = reject;
  });

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");

  canvas.width = pixelCrop.width;
  canvas.height = pixelCrop.height;

  ctx.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    pixelCrop.width,
    pixelCrop.height,
  );

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Could not crop image"));
          return;
        }

        resolve(blob);
      },
      "image/jpeg",
      0.95,
    );
  });
};

function AuthPage({ onPreviewChange }) {
  const [screen, setScreen] = useState("entry");
  const [showBookings, setShowBookings] = useState(false);
  const [activeDashboardPage, setActiveDashboardPage] = useState("Bookings");
  const [showCallNotification, setShowCallNotification] = useState(false);
  const [showCallLobby, setShowCallLobby] = useState(false);
  const [bookingSetupCompleted, setBookingSetupCompleted] = useState(false);
  const [bookingStatusLoading, setBookingStatusLoading] = useState(false);
  useEffect(() => {
    if (!showBookings) return;

    const fetchBookingSetupStatus = async () => {
      const token = localStorage.getItem("authToken");

      if (!token) return;

      try {
        setBookingStatusLoading(true);

        const response = await fetch(
          "${import.meta.env.VITE_API_URL}/api/bookings/setup-status",
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        const data = await response.json();

        if (response.ok && data.success) {
          setBookingSetupCompleted(data.bookingSetupCompleted);
        }
      } catch (error) {
        console.error("Booking setup status error:", error);
      } finally {
        setBookingStatusLoading(false);
      }
    };

    fetchBookingSetupStatus();
  }, [showBookings]);
  const [callHasStarted, setCallHasStarted] = useState(false);

  const reminderShownRef = useRef(false);
  const liveNotificationShownRef = useRef(false);

  const [callCurrentTime, setCallCurrentTime] = useState(new Date());

  const callStartTime = new Date();
  callStartTime.setHours(16, 0, 0, 0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCallCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const minutesUntilCall = Math.ceil(
    (callStartTime.getTime() - callCurrentTime.getTime()) / 60000,
  );

  const shouldShowCallReminder = minutesUntilCall <= 10 && minutesUntilCall > 0;

  const shouldShowLiveNotification = minutesUntilCall <= 0;

  useEffect(() => {
    if (!showBookings || !bookingSetupCompleted) {
      return;
    }

    if (minutesUntilCall > 10) {
      setShowCallNotification(false);
      setCallHasStarted(false);
      reminderShownRef.current = false;
      liveNotificationShownRef.current = false;
    }

    if (shouldShowCallReminder && !reminderShownRef.current) {
      reminderShownRef.current = true;
      setCallHasStarted(false);
      setShowCallNotification(true);
    }

    if (shouldShowLiveNotification && !liveNotificationShownRef.current) {
      liveNotificationShownRef.current = true;
      reminderShownRef.current = true;
      setCallHasStarted(true);
      setShowCallNotification(true);
    }
  }, [
    showBookings,
    bookingSetupCompleted,
    activeDashboardPage,
    shouldShowCallReminder,
    shouldShowLiveNotification,
  ]);

  useEffect(() => {
    onPreviewChange?.(screen === "website-preview");
  }, [screen, onPreviewChange]);

  const [loginType, setLoginType] = useState("email");

  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [resendTimer, setResendTimer] = useState(30);
  const otpInputRefs = useRef([]);

  const [showPassword, setShowPassword] = useState(false);
  const [showError, setShowError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUsername] = useState("");
  const [profilePhoto, setProfilePhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [profilePhotoUrl, setProfilePhotoUrl] = useState("");

  const [cropModalOpen, setCropModalOpen] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState("");
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);

  const [photoError, setPhotoError] = useState("");
  const [showUploadFailed, setShowUploadFailed] = useState(false);
  const [pendingPhoto, setPendingPhoto] = useState(null);

  const [selectedColor, setSelectedColor] = useState("Purple");
  const [selectedFont, setSelectedFont] = useState("Geist");

  const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const isValidMobile = /^\d{10}$/.test(mobile);
  const isValidPassword =
    password.length >= 8 &&
    /[A-Za-z]/.test(password) &&
    /\d/.test(password) &&
    /[^A-Za-z0-9]/.test(password);

  const isValidUsername = /^[a-z][a-z0-9._]{2,19}$/.test(username);

  const isWeakPassword = password.length > 0 && !isValidPassword;

  const updateError = (message) => {
    setShowError(true);
    setErrorMessage(message);
  };

  const resetError = () => {
    setShowError(false);
    setErrorMessage("");
  };

  useEffect(() => {
    if (screen !== "otp" || resendTimer <= 0) {
      return;
    }

    const timer = setInterval(() => {
      setResendTimer((prev) => Math.max(prev - 1, 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [screen, resendTimer]);

  const handleEntryContinue = async () => {
    resetError();

    if (loginType === "email") {
      if (!isValidEmail) {
        setShowError(true);
        setErrorMessage("Please enter a valid email address.");
        return;
      }

      try {
        const response = await fetch(
          "${import.meta.env.VITE_API_URL}/api/auth/check-email",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              email: email.trim().toLowerCase(),
            }),
          },
        );

        const data = await response.json();

        if (!response.ok) {
          updateError(data.message || "Unable to check email.");
          return;
        }

        if (data.exists) {
          setScreen("login");
        } else {
          setScreen("create-password");
        }
      } catch (error) {
        console.error("Email lookup failed:", error);
        updateError("Unable to connect. Please try again.");
      }

      return;
    }

    if (!isValidMobile) {
      updateError("Please enter a valid mobile number.");
      return;
    }

    try {
      const response = await fetch("${import.meta.env.VITE_API_URL}/api/auth/send-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ mobile }),
      });

      const data = await response.json();

      if (!response.ok) {
        updateError(data.message || "Unable to send OTP.");
        return;
      }

      setOtp(["", "", "", "", "", ""]);
      setResendTimer(30);
      resetError();
      setScreen("otp");

      console.log("Development OTP:", data.developmentOtp);
    } catch (error) {
      console.error("Send OTP failed:", error);
      updateError("Unable to connect. Please try again.");
    }
  };

  const handlePasswordContinue = async () => {
    resetError();

    if (!password) {
      updateError("Please enter your password.");
      return;
    }

    try {
      const response = await fetch("${import.meta.env.VITE_API_URL}/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        updateError(
          response.status === 401
            ? "Incorrect password. Try again or reset it."
            : data.message || "Login failed.",
        );
        return;
      }
      localStorage.setItem("authToken", data.token);

      resetError();

      if (data.nextScreen === "preview") {
        setScreen("website-preview");
      } else {
        setScreen("profile");
      }
    } catch (error) {
      console.error("Login failed:", error);
      updateError("Unable to connect. Please try again.");
    }
  };

  const handleSendResetLink = async () => {
    if (!isValidEmail) {
      updateError("Please enter a valid email address.");
      return;
    }

    try {
      resetError();

      const response = await fetch(
        "${import.meta.env.VITE_API_URL}/api/auth/forgot-password",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: email.trim().toLowerCase(),
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        updateError(data.message || "Unable to send reset link.");
        return;
      }

      setScreen("inbox");
    } catch (error) {
      console.error("Forgot password error:", error);
      updateError("Unable to connect. Please try again.");
    }
  };

  const handleCreateAccount = () => {
    resetError();

    if (!isValidPassword) {
      updateError(
        "Password must be 8+ characters and include a letter, a number, and a symbol.",
      );
      return;
    }

    setScreen("profile");
  };

  const handleOtpChange = (index, value) => {
    const digits = value.replace(/\D/g, "");

    if (!digits) {
      setOtp((prev) => prev.map((digit, i) => (i === index ? "" : digit)));
      resetError();
      return;
    }

    const digit = digits.slice(-1);

    setOtp((prev) => prev.map((item, i) => (i === index ? digit : item)));

    if (index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }

    resetError();
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    }

    if (e.key === "ArrowLeft" && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    }

    if (e.key === "ArrowRight" && index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();

    const pastedDigits = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);

    const newOtp = Array(6).fill("");

    pastedDigits.split("").forEach((digit, index) => {
      newOtp[index] = digit;
    });

    setOtp(newOtp);
    resetError();

    const nextIndex = Math.min(pastedDigits.length, 5);
    otpInputRefs.current[nextIndex]?.focus();
  };

  const handleResendOtp = async () => {
    if (resendTimer > 0) return;

    try {
      const response = await fetch("${import.meta.env.VITE_API_URL}/api/auth/send-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ mobile }),
      });

      const data = await response.json();

      if (!response.ok) {
        updateError(data.message || "Unable to resend OTP.");
        return;
      }

      setOtp(["", "", "", "", "", ""]);
      setResendTimer(30);
      resetError();

      console.log("New development OTP:", data.developmentOtp);
      otpInputRefs.current[0]?.focus();
    } catch (error) {
      console.error("Resend OTP failed:", error);
      updateError("Unable to connect. Please try again.");
    }
  };

  const handleVerifyOtp = async () => {
    if (otp.some((digit) => !digit)) {
      updateError("Please enter the complete verification code.");
      return;
    }

    try {
      const response = await fetch(
        "${import.meta.env.VITE_API_URL}/api/auth/verify-otp",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            mobile,
            otp: otp.join(""),
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        updateError(data.message || "OTP verification failed.");
        return;
      }

      resetError();

      if (data.nextScreen === "profile") {
        setScreen("profile");
      } else if (data.nextScreen === "preview") {
        localStorage.setItem("authToken", data.token);
        setScreen("website-preview");
      } else {
        updateError("Unable to proceed. Please try again.");
      }
    } catch (error) {
      console.error("Verify OTP failed:", error);
      updateError("Unable to connect. Please try again.");
    }
  };

  const goBack = () => {
    resetError();
    setPassword("");
    setScreen("entry");
  };

  const renderEntry = () => (
    <>
      <div className="creator-logo" />

      <h2>Welcome to Creators.app</h2>

      <p className="auth-subtitle">Please sign in or sign up below.</p>

      <div className="input-heading">
        <strong>{loginType === "email" ? "Email" : "Mobile Number"}</strong>

        <button
          type="button"
          className="toggle-type"
          onClick={() => {
            setLoginType(loginType === "email" ? "mobile" : "email");
            resetError();
          }}
        >
          <img
            src={loginType === "email" ? mobileIcon : emailIcon}
            alt=""
            className="input-heading-icon"
          />
          {loginType === "email" ? "Use Mobile Number" : "Use Email"}
        </button>
      </div>

      {loginType === "email" ? (
        <input
          type="email"
          placeholder="you@email.com"
          value={email}
          className={showError ? "input-error" : ""}
          onChange={(e) => {
            setEmail(e.target.value);
            resetError();
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleEntryContinue();
          }}
        />
      ) : (
        <div
          className={`mobile-input-wrapper ${showError ? "input-error" : ""}`}
        >
          <span className="country-code">+91</span>
          <input
            type="tel"
            placeholder="00000 00000"
            value={
              mobile.length > 5
                ? `${mobile.slice(0, 5)} ${mobile.slice(5)}`
                : mobile
            }
            maxLength={11}
            onChange={(e) => {
              const value = e.target.value.replace(/\D/g, "").slice(0, 10);
              setMobile(value);
              resetError();
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleEntryContinue();
            }}
          />
        </div>
      )}

      {showError && (
        <p className="email-error-message">
          <img src={warningIcon} alt="" />
          <span>{errorMessage}</span>
        </p>
      )}

      <button
        type="button"
        className="email-continue-button"
        disabled={loginType === "email" ? !email.trim() : !isValidMobile}
        onClick={handleEntryContinue}
      >
        {loginType === "email" ? "Continue with Email" : "Send Code"}
      </button>
    </>
  );

  const renderPassword = () => (
    <div className="login-screen">
      <button className="auth-back" onClick={goBack}>
        <img src={backArrowIcon} alt="Back" />
      </button>

      <div className="auth-email-display">
        <span>{email}</span>
        <button type="button" onClick={goBack}>
          Edit
        </button>
      </div>

      <h2>Enter your password</h2>

      <p className="auth-subtitle">
        Welcome back! Enter your password to continue.
      </p>

      <div className="password-input-wrapper">
        <input
          type={showPassword ? "text" : "password"}
          placeholder="Enter your password"
          value={password}
          className={showError ? "input-error" : ""}
          onChange={(e) => {
            setPassword(e.target.value);
            resetError();
          }}
        />

        <button
          type="button"
          className="password-eye"
          onClick={() => setShowPassword(!showPassword)}
        >
          <img
            src={eyeIcon}
            alt={showPassword ? "Hide password" : "Show password"}
          />
        </button>
      </div>

      {showError && (
        <p className="login-error-message">
          <img src={warningIcon} alt="" />
          <span>{errorMessage}</span>
        </p>
      )}

      <button
        className="forgot-password"
        type="button"
        onClick={() => {
          resetError();
          setScreen("reset");
        }}
      >
        Forgot password?
      </button>

      <button
        className="continue-button"
        disabled={!password}
        onClick={handlePasswordContinue}
      >
        Log In
      </button>
    </div>
  );

  const renderCreatePassword = () => (
    <div className="create-password-screen">
      <button
        type="button"
        className="create-password-back"
        onClick={goBack}
        aria-label="Go back"
      >
        <img src={backArrowIcon} alt="Back" />
      </button>

      <div className="create-email-display">
        <span>{email}</span>
        <button
          type="button"
          onClick={() => {
            resetError();
            setPassword("");
            setScreen("entry");
          }}
        >
          Edit
        </button>
      </div>

      <h2>Create a password</h2>

      <p className="create-password-subtitle">
        You're creating a new Creators.app account.
      </p>

      <div className="create-password-label">Password</div>

      <div className="password-input-wrapper">
        <input
          type={showPassword ? "text" : "password"}
          placeholder="Create a password"
          value={password}
          className={isWeakPassword || showError ? "input-error" : ""}
          onChange={(e) => {
            setPassword(e.target.value);
            resetError();
          }}
        />

        <button
          type="button"
          className="password-eye"
          onClick={() => setShowPassword(!showPassword)}
          aria-label={showPassword ? "Hide password" : "Show password"}
        >
          <img src={eyeIcon} alt="" className="password-eye-icon" />
        </button>
      </div>

      {isWeakPassword ? (
        <p className="validation-error password-validation-error">
          <img src={warningIcon} alt="" className="warning-icon-img" />
          Password must be 8+ characters and include a letter, a number, and a
          symbol.
        </p>
      ) : (
        <p className="create-password-hint">
          Use 8+ characters with a mix of letters, numbers &amp; symbols.
        </p>
      )}

      {showError && <p className="validation-error">{errorMessage}</p>}

      <button
        type="button"
        className="email-continue-button"
        disabled={!isValidPassword}
        onClick={handleCreateAccount}
      >
        Create Account
      </button>
    </div>
  );

  const renderOtp = () => (
    <div className="otp-screen">
      <button type="button" className="otp-back-button" onClick={goBack}>
        <img src={backArrowIcon} alt="Back" />
      </button>

      <h2>Enter verification code</h2>

      <p className="otp-subtitle">
        We sent a 6-digit code to +91{" "}
        {mobile.length === 10
          ? `${mobile.slice(0, 5)} ${mobile.slice(5)}`
          : mobile}
        .
      </p>

      <div className="otp-container">
        {otp.map((digit, index) => (
          <input
            key={index}
            ref={(el) => (otpInputRefs.current[index] = el)}
            type="text"
            inputMode="numeric"
            maxLength={1}
            value={digit}
            autoFocus={index === 0}
            className={showError ? "otp-input otp-input-error" : "otp-input"}
            onChange={(e) => handleOtpChange(index, e.target.value)}
            onKeyDown={(e) => handleOtpKeyDown(index, e)}
            onPaste={handleOtpPaste}
          />
        ))}
      </div>

      {showError && (
        <p className="otp-error-message">
          <img src={warningIcon} alt="Warning" />
          {errorMessage}
        </p>
      )}

      <p className="resend-text">
        Didn't get a code?{" "}
        {resendTimer > 0 ? (
          `Resend in 00:${String(resendTimer).padStart(2, "0")}`
        ) : (
          <button
            type="button"
            className="resend-button"
            onClick={handleResendOtp}
          >
            Resend Code
          </button>
        )}
      </p>

      <button
        type="button"
        className="continue-button"
        disabled={otp.some((digit) => !digit)}
        onClick={handleVerifyOtp}
      >
        Verify
      </button>
    </div>
  );

  const renderReset = () => (
    <div className="reset-screen">
      <button
        type="button"
        className="reset-back-button"
        onClick={() => {
          resetError();
          setScreen("login");
        }}
      >
        <img src={backArrowIcon} alt="Back" />
      </button>

      <div className="reset-email-display">
        <span>{email}</span>
        <button
          type="button"
          onClick={() => {
            resetError();
            setScreen("entry");
          }}
        >
          Edit
        </button>
      </div>

      <h2>Reset your password</h2>

      <p className="reset-subtitle">
        We'll send a reset link to the email above.
      </p>

      <button
        type="button"
        className="continue-button"
        onClick={handleSendResetLink}
      >
        Send Reset Link
      </button>
    </div>
  );

  const renderInbox = () => (
    <div className="reset-screen inbox-screen">
      <button
        type="button"
        className="reset-back-button"
        onClick={() => setScreen("login")}
      >
        <img src={backArrowIcon} alt="Back" />
      </button>

      <div className="reset-email-display">
        <span>{email}</span>
        <button type="button" onClick={() => setScreen("entry")}>
          Edit
        </button>
      </div>

      <h2>Check your inbox</h2>

      <p className="reset-subtitle">
        We've sent a password reset link to {email}.
      </p>

      <button
        type="button"
        className="continue-button"
        onClick={() => {
          resetError();
          setPassword("");
          setScreen("login");
        }}
      >
        Back to Log In
      </button>

      <button
        type="button"
        className="forgot-password resend-reset-link"
        onClick={() => setScreen("inbox")}
      >
        Didn't get it? Resend link
      </button>
    </div>
  );

  const handleProfileSubmit = async () => {
    resetError();

    if (!profilePhoto || !profilePhotoUrl) {
      setShowError(true);
      setErrorMessage("Please upload your profile photo.");
      return;
    }

    try {
      const payload = {
        firstName,
        lastName,
        username,
        profilePhoto: profilePhotoUrl,
      };

      if (loginType === "email") {
        payload.email = email.trim().toLowerCase();
        payload.password = password;
      } else {
        payload.mobile = mobile;
      }

      const response = await fetch(
        "${import.meta.env.VITE_API_URL}/api/auth/create-profile",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        updateError(data.message || "Unable to save profile.");
        return;
      }

      console.log("Profile created:", data.user);

      localStorage.setItem("authToken", data.token);

      setScreen("website-preview");
    } catch (error) {
      console.error("Profile creation failed:", error);
      updateError("Unable to connect. Please try again.");
    }
  };

  const handleProfilePhoto = (e) => {
    console.log("Profile photo:", profilePhoto);
    const file = e.target.files?.[0];

    if (!file) return;

    setPhotoError("");
    resetError();

    if (!["image/png", "image/jpeg"].includes(file.type)) {
      setPhotoError("invalid");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setPhotoError("large");
      e.target.value = "";
      return;
    }

    const imageUrl = URL.createObjectURL(file);

    setPendingPhoto(file);
    setSelectedPhoto(imageUrl);
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setCroppedAreaPixels(null);

    setCropModalOpen(true);

    e.target.value = "";
  };

  const handleCropComplete = useCallback((_, croppedPixels) => {
    setCroppedAreaPixels(croppedPixels);
  }, []);

  const handleCancelCrop = () => {
    if (selectedPhoto) {
      URL.revokeObjectURL(selectedPhoto);
    }

    setSelectedPhoto("");
    setCropModalOpen(false);
    setZoom(1);
  };

  const uploadProfilePhoto = async (file) => {
    const formData = new FormData();
    formData.append("profilePhoto", file);

    const response = await fetch(
      "${import.meta.env.VITE_API_URL}/api/auth/upload-photo",
      {
        method: "POST",
        body: formData,
      },
    );

    const data = await response.json();
    setProfilePhotoUrl(data.photoUrl);

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Photo upload failed.");
    }

    const previewUrl = URL.createObjectURL(file);

    if (photoPreview) {
      URL.revokeObjectURL(photoPreview);
    }

    setProfilePhoto(file);
    setPhotoPreview(previewUrl);
    setPendingPhoto(null);
    setShowUploadFailed(false);
    setCropModalOpen(false);
    setZoom(1);
    resetError();
  };

  const handleSaveCroppedPhoto = async () => {
    if (!selectedPhoto || !croppedAreaPixels) return;

    let croppedFile;

    try {
      const croppedBlob = await createCroppedImage(
        selectedPhoto,
        croppedAreaPixels,
      );

      croppedFile = new File([croppedBlob], "profile-photo.jpg", {
        type: "image/jpeg",
      });
    } catch (error) {
      console.error("Photo cropping failed:", error);
      updateError("Unable to crop photo. Please try again.");
      return;
    }

    try {
      await uploadProfilePhoto(croppedFile);

      URL.revokeObjectURL(selectedPhoto);
      setSelectedPhoto("");
    } catch (error) {
      console.error("Photo upload failed:", error);

      setPendingPhoto(croppedFile);

      URL.revokeObjectURL(selectedPhoto);
      setSelectedPhoto("");
      setCropModalOpen(false);

      setShowUploadFailed(true);
    }
  };

  const handleRetryPhotoUpload = async () => {
    if (!pendingPhoto) return;

    try {
      await uploadProfilePhoto(pendingPhoto);
    } catch (error) {
      console.error("Photo retry failed:", error);
      setShowUploadFailed(true);
    }
  };

  const renderProfileCompletion = () => (
    <div className="profile-completion">
      <h2>Complete your profile</h2>

      <p className="profile-subtitle">This is how fans will see you.</p>

      <div className="profile-photo-wrapper">
        <label
          className={`profile-photo-upload ${
            (showError && !profilePhoto) || photoError ? "photo-error" : ""
          }`}
        >
          {photoPreview ? (
            <img
              src={photoPreview}
              alt="Profile"
              className="profile-uploaded-photo"
            />
          ) : (
            <>
              <img
                src={profileIcon}
                alt="Profile placeholder"
                className="profile-placeholder-icon"
              />

              <div className="profile-photo-plus">
                <img src={plusIcon} alt="" />
              </div>
            </>
          )}

          <input
            type="file"
            accept="image/png,image/jpeg"
            onChange={handleProfilePhoto}
            hidden
          />
        </label>

        {photoPreview && (
          <label className="profile-photo-replace">
            Replace Photo
            <input
              type="file"
              accept="image/png,image/jpeg"
              onChange={handleProfilePhoto}
              hidden
            />
          </label>
        )}
      </div>

      {(photoError || showError) && (
        <p className="validation-error">
          <img src={redWarningIcon} alt="" className="warning-icon-img" />

          <span>
            {photoError === "large"
              ? "This file is too large. Please use a PNG or JPG under 5MB."
              : photoError === "invalid"
                ? "Please use a PNG or JPG image."
                : errorMessage}
          </span>
        </p>
      )}

      <div className="profile-name-row">
        <div className="profile-field">
          <label>First Name</label>
          <input
            type="text"
            placeholder="First name"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
          />
        </div>

        <div className="profile-field">
          <label>Last Name</label>
          <input
            type="text"
            placeholder="Last name"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
          />
        </div>
      </div>

      <div className="profile-field username-field">
        <label>Username</label>
        <input
          type="text"
          placeholder="Choose a username"
          value={username}
          onChange={(e) =>
            setUsername(e.target.value.toLowerCase().replace(/\s/g, ""))
          }
        />
      </div>

      <p className="profile-url">creators.app/{username || "username"}</p>

      <button
        type="button"
        className={`continue-button ${
          photoPreview ? "photo-uploaded" : "photo-not-uploaded"
        }`}
        disabled={!firstName.trim() || !lastName.trim() || !isValidUsername}
        onClick={handleProfileSubmit}
      >
        Continue
      </button>
    </div>
  );

  const renderWebsitePreview = () => (
    <div className="website-preview-page">
      <h1>Here's your website</h1>
      <p className="website-preview-subtitle">
        Preview and customize the look — you can always change this later.
      </p>

      <div className="website-preview-layout">
        <div className="website-browser">
          <div className="browser-topbar">
            <span className="browser-dots">● ● ●</span>
            <span className="browser-address">creators.app/{username}</span>
          </div>

          <div className="website-browser-content creator-site">
            <div className="creator-nav">
              <div className="creator-nav-links">
                <span className="active">Home</span>
                <span>Exclusive</span>
              </div>

              <div className="creator-nav-actions">
                <span>Log In</span>
                <button>Join</button>
                <img src={sendIcon} alt="" />
              </div>
            </div>

            <div className="creator-site-grid">
              <aside className="creator-profile-sidebar">
                <img
                  src={creatorHeroImage}
                  alt="Creator cover"
                  className="creator-cover"
                />

                <div className="creator-profile-details">
                  <img
                    src={
                      photoPreview ||
                      (profilePhotoUrl
                        ? `${import.meta.env.VITE_API_URL}${profilePhotoUrl}`
                        : creatorProfileImage)
                    }
                    alt="Creator"
                    className="creator-avatar"
                  />

                  <h3 className="creator-name">
                    {firstName} {lastName}
                    <img src={tickIcon} alt="Verified" />
                  </h3>

                  <p className="creator-bio">
                    Yoga teacher & wellness coach · slow living advocate.
                    Sharing what's helping me build a life that feels good, one
                    mindful step at a time
                    <span className="bio-see-more"> see more</span>
                  </p>

                  <div className="creator-profile-buttons">
                    <button>Send Enquiry</button>

                    <button>
                      Connect <span className="connect-arrow"></span>
                    </button>
                  </div>
                </div>

                <div className="creator-highlights">
                  <h4>Highlights</h4>

                  <div className="highlight-items">
                    {["Yoga", "Recipes", "Studio", "Q&A", "Travel", "Tip"].map(
                      (label) => (
                        <div className="highlight-item" key={label}>
                          <img src={highlightImage} alt={label} />
                          <span>{label}</span>
                        </div>
                      ),
                    )}
                  </div>
                </div>
              </aside>

              <main className="creator-feed">
                <div className="creator-feed-filters">
                  <button className="active">All</button>
                  <button>Members Only</button>
                  <button>Public</button>
                </div>

                <h4>Recent</h4>

                <div className="creator-pinned">
                  <img src={pinnedIcon} alt="" />
                  Pinned · 1h ago
                </div>

                <div className="creator-post-grid">
                  <div className="post-image large">
                    <img src={pictureIcon} alt="" />
                  </div>
                  <div className="post-image">
                    <img src={pictureIcon} alt="" />
                  </div>
                  <div className="post-image">
                    <img src={pictureIcon} alt="" />
                  </div>
                  <div className="post-image">
                    <img src={pictureIcon} alt="" />
                  </div>
                  <div className="post-image more">+3</div>
                </div>

                <p className="creator-post-caption">
                  Sunday market haul + what's in my studio bag this week
                </p>

                <p className="creator-post-time">2h ago</p>

                <p className="creator-post-description">
                  Three things I wish someone told me before my first year of
                  teaching
                  <br />
                  yoga: your body will not look like your students' bodies, rest
                  is a practice
                  <br /> not a reward, and the...
                  <span className="post-see-more">see more</span>
                </p>

                <p className="creator-post-time">5h ago</p>
                <div className="creator-post-grid second-post">
                  <div className="post-image large">
                    <img src={pictureIcon} alt="" />
                  </div>
                  <div className="post-image">
                    <img src={pictureIcon} alt="" />
                  </div>
                  <div className="post-image">
                    <img src={pictureIcon} alt="" />
                  </div>
                </div>

                <p className="creator-post-caption">Studio shoot</p>
                <p className="creator-post-time">18h ago</p>
              </main>

              <aside className="creator-right-sidebar">
                <div className="creator-event-card">
                  <span className="event-label">
                    <span className="event-status-dot"></span>
                    UPCOMING EVENT
                  </span>
                  <h3>Live Q&A: Building a Slow Morning Routine</h3>
                  <button>Set Reminder</button>
                </div>
                <div className="event-pagination">
                  <span className="active"></span>
                  <span></span>
                  <span></span>
                </div>
                <div className="creator-subscriptions">
                  <div className="subscription-heading">
                    <h4>Subscriptions</h4>
                    <span>View all ›</span>
                  </div>

                  <div className="subscription-card">
                    <h4>Community</h4>
                    <strong>
                      ₹199<small>/mo</small>
                    </strong>
                    <p>Community posts & Lives</p>
                    <button>Subscribe</button>
                  </div>

                  <div className="subscription-card">
                    <h4>Inner Circle</h4>
                    <strong>
                      ₹599<small>/mo</small>
                    </strong>
                    <p>Everything + 1:1 advice</p>
                    <button>Subscribe</button>
                  </div>
                </div>
              </aside>
            </div>
          </div>
        </div>

        <div className="website-right-column">
          <div className="website-customization">
            <h2>Make it yours</h2>
            <p>Pick a look for your site. You can change this anytime.</p>

            <label>Color</label>
            <div className="website-colors">
              {[
                { name: "Purple", value: "#5B2EFF" },
                { name: "Charcoal", value: "#000000" },
                { name: "Orange", value: "#FF5700" },
                { name: "Red", value: "#E52B26" },
              ].map((color) => (
                <button
                  type="button"
                  key={color.name}
                  className={`website-color-option ${
                    selectedColor === color.name ? "selected" : ""
                  }`}
                  onClick={() => setSelectedColor(color.name)}
                >
                  <span style={{ backgroundColor: color.value }} />
                  {color.name}
                </button>
              ))}
            </div>

            <label>Font</label>
            <div className="website-fonts">
              {["Geist", "Figtree", "DM Sans", "Urbanist"].map((font) => (
                <button
                  type="button"
                  key={font}
                  className={`website-font-option ${
                    selectedFont === font ? "selected" : ""
                  }`}
                  onClick={() => setSelectedFont(font)}
                >
                  Aa&nbsp;&nbsp; {font}
                </button>
              ))}
            </div>
          </div>
          <div className="website-benefits">
            <div className="website-benefit">
              <img src={pictureIcon} alt="" />
              <span>Post exclusive content for your subscribers</span>
            </div>

            <div className="website-benefit">
              <img src={sellIcon} alt="" />
              <span>Sell memberships & one-off unlocks</span>
            </div>

            <div className="website-benefit">
              <img src={linkIcon} alt="" />
              <span>Replace every other bio link with this one</span>
            </div>
          </div>
        </div>
      </div>

      <div className="website-preview-actions">
        <button type="button" className="website-build-button">
          Complete Building the Website
        </button>

        <button
          type="button"
          className="website-skip-button"
          onClick={() => setShowBookings(true)}
        >
          Skip to Dashboard
        </button>
      </div>
    </div>
  );

  if (showBookings && bookingStatusLoading) {
    return <div>Loading your bookings...</div>;
  }

  if (showBookings) {
    return (
      <>
        {activeDashboardPage === "Home" ? (
          <HomePage onNavigate={setActiveDashboardPage} />
        ) : (
          <BookingsPage
            onNavigate={setActiveDashboardPage}
            initialScreen={bookingSetupCompleted ? "dashboard" : "intro"}
            onJoinCall={() => {
              setCallHasStarted(true);
              setShowCallNotification(true);
            }}
            onSetupComplete={async () => {
              const token = localStorage.getItem("authToken");

              const response = await fetch(
                "${import.meta.env.VITE_API_URL}/api/bookings/setup-complete",
                {
                  method: "PATCH",
                  headers: {
                    Authorization: `Bearer ${token}`,
                  },
                },
              );

              const data = await response.json();

              if (!response.ok || !data.success) {
                throw new Error(
                  data.message || "Unable to save booking setup.",
                );
              }

              setBookingSetupCompleted(true);
            }}
          />
        )}

        {showCallNotification && showBookings && bookingSetupCompleted && (
          <div className="c51-notification">
            <button
              className="c51-close"
              onClick={() => setShowCallNotification(false)}
            >
              ×
            </button>

            <div className="c51-avatar">K</div>

            <div className="c51-content">
              <strong className="c51-timing">
                {callHasStarted ? "🔴 LIVE NOW" : "STARTS IN 10 MIN"}
              </strong>
              <h3>
                {callHasStarted
                  ? "Kabir is waiting — your call has started"
                  : "Your call with Kabir is coming up"}
              </h3>
              <p>Kabir Singh · Video · 30 min</p>

              <div className="c51-actions">
                {callHasStarted ? (
                  <>
                    <button
                      className="c51-remind"
                      onClick={() => setShowCallNotification(false)}
                    >
                      Dismiss
                    </button>

                    <button
                      className="c51-lobby c51-live-button"
                      onClick={() => {
                        setShowCallNotification(false);
                        setShowCallLobby(true);
                      }}
                    >
                      <Video size={14} /> Join now
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      className="c51-remind"
                      onClick={() => {
                        setShowCallNotification(false);
                        window.setTimeout(
                          () => {
                            setShowCallNotification(true);
                          },
                          5 * 60 * 1000,
                        );
                      }}
                    >
                      Remind me in 5 min
                    </button>

                    <button
                      className="c51-lobby"
                      onClick={() => {
                        setShowCallNotification(false);
                        setShowCallLobby(true);
                      }}
                    >
                      <Video size={14} /> Open lobby
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {showCallLobby && (
          <div className="call-lobby-overlay">
            <div className="call-lobby-card">
              <div className="call-lobby-header">
                <strong>Creators.app</strong>
                <span>Video call · 30 min</span>
              </div>

              <div className="call-lobby-video">
                <div className="call-lobby-avatar">K</div>
                <h2>Kabir Singh</h2>
                <p>You're connected to the call</p>
              </div>

              <div className="call-lobby-footer">
                <span>Call with Kabir Singh</span>

                <button onClick={() => setShowCallLobby(false)}>
                  Leave call
                </button>
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

  if (screen === "website-preview") {
    return (
      <div className="website-preview-screen">{renderWebsitePreview()}</div>
    );
  }

  return (
    <div className="auth-overlay">
      <div
        className={`auth-card ${
          loginType === "mobile" && screen === "entry" ? "mobile-auth-card" : ""
        } ${screen === "create-password" ? "create-password-card" : ""} ${
          screen === "profile" ? "profile-card" : ""
        } ${screen === "otp" ? "otp-auth-card" : ""}${
          screen === "login" ? "login-auth-card" : ""
        }${["reset", "inbox"].includes(screen) ? "reset-auth-card" : ""}`}
      >
        <div className="auth-main">
          {screen === "entry" && renderEntry()}
          {screen === "login" && renderPassword()}
          {screen === "create-password" && renderCreatePassword()}
          {screen === "otp" && renderOtp()}
          {screen === "reset" && renderReset()}
          {screen === "inbox" && renderInbox()}
          {screen === "profile" && renderProfileCompletion()}
        </div>

        {screen === "entry" && loginType === "email" && (
          <div className="social-section">
            <button type="button" className="social-button">
              <img src={googleIcon} alt="" className="social-icon" />
              Sign in with Google
            </button>

            <button type="button" className="social-button">
              <img src={appleIcon} alt="" className="social-icon" />
              Sign in with Apple
            </button>
          </div>
        )}

        {cropModalOpen && (
          <div className="crop-modal-overlay">
            <div className="crop-modal">
              <h2>Crop your photo</h2>

              <p className="crop-description">
                For best results, use a PNG or JPG image at least 300 × 300px.
              </p>

              <div className="crop-container">
                <Cropper
                  image={selectedPhoto}
                  crop={crop}
                  zoom={zoom}
                  aspect={1}
                  cropSize={{ width: 280, height: 280 }}
                  cropShape="round"
                  showGrid={false}
                  onCropChange={setCrop}
                  onZoomChange={setZoom}
                  onCropComplete={handleCropComplete}
                />
              </div>

              <div className="crop-zoom-control">
                <img src={pictureIcon} alt="" className="zoom-end-icon" />

                <input
                  type="range"
                  min={1}
                  max={3}
                  step={0.1}
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className="zoom-range-input"
                />

                <img src={pictureIcon} alt="" className="zoom-end-icon" />
              </div>

              <div className="crop-actions">
                <button
                  type="button"
                  className="crop-cancel-button"
                  onClick={handleCancelCrop}
                >
                  Cancel
                </button>

                <button
                  type="button"
                  className="crop-save-button"
                  onClick={handleSaveCroppedPhoto}
                  disabled={!croppedAreaPixels}
                >
                  Save Photo
                </button>
              </div>
            </div>
          </div>
        )}

        {showUploadFailed && (
          <div className="upload-failed-overlay">
            <div className="upload-failed-modal">
              <h2>Upload failed</h2>

              <p>Check your connection and try again.</p>

              <div className="upload-failed-content">
                <div className="upload-warning-icon">⚠</div>
                <span>Upload failed</span>
              </div>

              <div className="upload-failed-actions">
                <button
                  type="button"
                  onClick={() => {
                    setShowUploadFailed(false);
                    setPendingPhoto(null);
                  }}
                >
                  Cancel
                </button>

                <button type="button" onClick={handleRetryPhotoUpload}>
                  Try Again
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AuthPage;
