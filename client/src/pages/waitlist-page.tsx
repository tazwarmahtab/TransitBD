import { WaitlistForm } from "@/components/ui/waitlist-form";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { useEffect } from "react";

export default function WaitlistPage() {
  const { t } = useTranslation();
  const { user, isLoading } = useAuth();
  const [, navigate] = useLocation();
  
  // Redirect to home if user is already authenticated
  useEffect(() => {
    if (user && !isLoading) {
      navigate("/");
    }
  }, [user, isLoading, navigate]);
  
  // Wait for auth check before deciding to show waitlist or redirect
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
      </div>
    );
  }
  
  // If user is not authenticated (and not loading), show waitlist page
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-background/80">
      <div className="container px-4 py-12 mx-auto">
        <div className="grid gap-8 lg:grid-cols-2 lg:gap-16 items-center">
          <div>
            <h1 className="text-4xl font-bold tracking-tight mb-4">
              {t("waitlist.title")}
            </h1>
            <p className="text-lg text-muted-foreground mb-8 max-w-md">
              {t("waitlist.description")}
            </p>
            
            <div className="grid grid-cols-2 gap-6 mb-10">
              <div className="flex flex-col">
                <span className="text-3xl font-bold mb-2">🚆</span>
                <h3 className="text-xl font-semibold mb-1">{t("waitlist.features.seamless.title")}</h3>
                <p className="text-muted-foreground">
                  {t("waitlist.features.seamless.description")}
                </p>
              </div>
              <div className="flex flex-col">
                <span className="text-3xl font-bold mb-2">🎙️</span>
                <h3 className="text-xl font-semibold mb-1">{t("waitlist.features.voice.title")}</h3>
                <p className="text-muted-foreground">
                  {t("waitlist.features.voice.description")}
                </p>
              </div>
              <div className="flex flex-col">
                <span className="text-3xl font-bold mb-2">💳</span>
                <h3 className="text-xl font-semibold mb-1">{t("waitlist.features.payment.title")}</h3>
                <p className="text-muted-foreground">
                  {t("waitlist.features.payment.description")}
                </p>
              </div>
              <div className="flex flex-col">
                <span className="text-3xl font-bold mb-2">🌏</span>
                <h3 className="text-xl font-semibold mb-1">{t("waitlist.features.bilingual.title")}</h3>
                <p className="text-muted-foreground">
                  {t("waitlist.features.bilingual.description")}
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-card p-6 rounded-lg shadow-lg">
            <h2 className="text-2xl font-bold mb-6 text-center">{t("waitlist.joinNow")}</h2>
            <WaitlistForm />
          </div>
        </div>
      </div>
    </div>
  );
}