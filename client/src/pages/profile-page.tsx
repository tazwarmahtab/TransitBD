import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useAuth } from "../hooks/use-auth";
import { useTheme } from "../hooks/use-theme";
import { ProfileSettings } from "../components/ui/profile-settings";
import { useLocation } from "wouter";

const ProfilePage = () => {
  const { t, i18n } = useTranslation();
  const { user, logoutMutation } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [, navigate] = useLocation();

  // Local state for notifications
  const [notifications, setNotifications] = useState(true);

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  const handleLogin = () => {
    navigate("/auth");
  };

  const handleLanguageChange = () => {
    const newLang = i18n.language === "en" ? "bn" : "en";
    i18n.changeLanguage(newLang);
  };

  const handleNotificationsToggle = (enabled: boolean) => {
    setNotifications(enabled);
    // Implement notifications setting logic
  };

  return (
    <div className="p-4 pb-24">
      <h1 className="text-2xl font-bold mb-4">{t("profile.title")}</h1>

      {/* Profile content */}
      <div>
        <ProfileSettings
          username={user?.username}
          isLoggedIn={!!user}
          language={i18n.language === "en" ? "English" : "বাংলা"}
          darkMode={theme === "dark"}
          notifications={notifications}
          onLanguageChange={handleLanguageChange}
          onDarkModeToggle={() => toggleTheme()}
          onNotificationsToggle={handleNotificationsToggle}
          onLogin={handleLogin}
          onLogout={handleLogout}
          accountDescription={t("profile.account_description")}
          preferencesDescription={t("profile.preferences_description")}
        />

        <div className="mt-8 text-center text-xs text-muted-foreground">
          <p>Bangladesh Transit App</p>
          <p className="mt-1">v1.0.0</p>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;