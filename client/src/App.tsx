import { Switch, Route, Redirect } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { AnimatePresence } from "framer-motion";
import { lazy, Suspense, useEffect, useState } from "react";

// Providers
import { AuthProvider, useAuth } from "./hooks/use-auth";
import { TutorialProvider } from "./hooks/use-tutorial";
import { ThemeProvider } from "./hooks/use-theme";
import { queryClient } from "./lib/queryClient";
import { preloadCriticalResources, preloadHighPriorityResources, preloadRemainingResources } from './lib/preloader';
import { setupConnectivityListeners, isOnline } from './lib/offline-utils';

// Components
import { Toaster } from "./components/ui/toaster";
import { ProtectedRoute } from "./components/protected-route";
import { MobileFrame } from "./components/ui/mobile-frame";
import { MobileNavigation } from "./components/ui/mobile-navigation";
import { AppBar } from "./components/ui/app-bar";
import { Wifi, WifiOff } from "lucide-react";

// Lazily loaded pages
const HomePage = lazy(() => import("./pages/home-page"));
const AuthPage = lazy(() => import("./pages/auth-page"));
const ProfilePage = lazy(() => import("./pages/profile-page"));
const WalletPage = lazy(() => import("./pages/wallet-page"));
const RoutesPage = lazy(() => import("./pages/routes-page"));
const NotFound = lazy(() => import("./pages/not-found"));

function Router() {
  const { user, isLoading } = useAuth();

  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          <p className="text-muted-foreground">Loading your profile...</p>
        </div>
      </div>
    );
  }

  return (
    <AnimatePresence mode="wait">
      <Suspense fallback={
        <div className="flex items-center justify-center min-h-screen">
          <div className="flex flex-col items-center gap-4">
            <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
            <p className="text-muted-foreground">Loading...</p>
          </div>
        </div>
      }>
        <Switch>
          <Route path="/" component={HomePage} />
          <Route path="/auth">
            {() => (user ? <Redirect to="/" /> : <AuthPage />)}
          </Route>
          <Route path="/routes" component={RoutesPage} />
          <ProtectedRoute path="/wallet" component={WalletPage} />
          <ProtectedRoute path="/profile" component={ProfilePage} />
          <Route path="/:rest*" component={NotFound} />
        </Switch>
      </Suspense>
    </AnimatePresence>
  );
}

// Offline status indicator component
function OfflineIndicator() {
  const [isOffline, setIsOffline] = useState(!isOnline());

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (!isOffline) return null;

  return (
    <div className="fixed top-0 left-0 right-0 bg-destructive text-destructive-foreground z-50 py-1.5 px-4 flex items-center justify-center text-sm font-medium animate-in fade-in slide-in-from-top-2">
      <WifiOff className="h-4 w-4 mr-2" />
      <span>You are offline</span>
    </div>
  );
}

// This component must be inside the AuthProvider to access user
function AppLayout() {
  const { user } = useAuth();

  return (
    <MobileFrame>
      <div className="flex flex-col h-full relative">
        <OfflineIndicator />
        <AppBar />
        <div className={`flex-1 overflow-auto ${user ? 'pb-20' : 'pb-6'} pt-2`}>
          <Router />
        </div>
        {user && <MobileNavigation />}
      </div>
    </MobileFrame>
  );
}

function App() {
  // Start preloading resources after component mounts
  useEffect(() => {
    // Preload critical resources immediately
    preloadCriticalResources();

    // After a short delay, preload high priority resources
    setTimeout(() => {
      preloadHighPriorityResources();
    }, 2000);

    // During extended user session, load remaining resources
    setTimeout(() => {
      preloadRemainingResources();
    }, 5000);
    
    // Setup offline support
    setupConnectivityListeners();
    
    // Add global CSS class for offline state
    if (!isOnline()) {
      document.body.classList.add('offline');
    }
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <ThemeProvider>
            <TutorialProvider>
              <AppLayout />
              <Toaster />
            </TutorialProvider>
          </ThemeProvider>
        </AuthProvider>
      </QueryClientProvider>
    </div>
  );
}

export default App;