import { useState } from "react";

import LandingPage from "./pages/Landing/LandingPage";
import AuthPage from "./pages/Auth/AuthPage";
import ResetPassword from "./pages/Auth/ResetPassword";

function App() {
  const [showAuth, setShowAuth] = useState(false);
  const [isWebsitePreview, setIsWebsitePreview] = useState(false);

  const isResetRoute = window.location.pathname === "/reset-password";

  const resetToken = new URLSearchParams(window.location.search).get("token");

  const handleOpenAuth = () => {
    setShowAuth(true);
  };

  const handleCloseAuth = () => {
    setShowAuth(false);
  };

  if (isResetRoute) {
    return (
      <ResetPassword
        token={resetToken}
        onResetComplete={() => {
          window.history.replaceState({}, "", "/");
          setShowAuth(true);
        }}
      />
    );
  }

  return (
    <div className="app">
      {!(showAuth && isWebsitePreview) && (
        <LandingPage onOpenAuth={handleOpenAuth} />
      )}

      {showAuth && (
        <AuthPage
          onClose={handleCloseAuth}
          onPreviewChange={setIsWebsitePreview}
        />
      )}
    </div>
  );
}

export default App;
