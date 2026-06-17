import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ThemeProvider } from "./components/theme/ThemeProvider";
import Auth from "./components/Auth";
import LandingPage from "./pages/LandingPage";
import Dashboard from "./pages/Dashboard";
import ExercisesPage from "./pages/ExercisesPage";
import NutritionPage from "./pages/NutritionPage";
import ProfilePage from "./pages/ProfilePage";
import NotFound from "./pages/NotFound";
import { getLanguage } from "./utils/languageUtils";
import { isLoggedIn } from "./utils/authUtils";
import "./App.css";

// Add Google Fonts Jost
const fontLink = document.createElement('link');
fontLink.href = 'https://fonts.googleapis.com/css2?family=Jost:wght@300;400;500;600;700&display=swap';
fontLink.rel = 'stylesheet';
document.head.appendChild(fontLink);

const queryClient = new QueryClient();

// Компонент для защиты маршрутов
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  return isLoggedIn() ? <>{children}</> : <Navigate to="/auth" />;
};

// Компонент для редиректа авторизованных пользователей
const PublicRoute = ({ children }: { children: React.ReactNode }) => {
  return !isLoggedIn() ? <>{children}</> : <Navigate to="/dashboard" />;
};

const App = () => {
  const defaultLanguage = getLanguage();

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="light" defaultLanguage={defaultLanguage}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <AnimatePresence mode="wait">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                <Routes>
                  {/* Главная страница - лендинг (доступна всем) */}
                  <Route path="/" element={<LandingPage />} />
                  
                  {/* Страница авторизации (только для неавторизованных) */}
                  <Route 
                    path="/auth" 
                    element={
                      <PublicRoute>
                        <Auth />
                      </PublicRoute>
                    } 
                  />
                  
                  {/* Защищенные маршруты (только для авторизованных) */}
                  <Route 
                    path="/dashboard" 
                    element={
                      <ProtectedRoute>
                        <Dashboard />
                      </ProtectedRoute>
                    } 
                  />
                  <Route 
                    path="/exercises" 
                    element={
                      <ProtectedRoute>
                        <ExercisesPage />
                      </ProtectedRoute>
                    } 
                  />
                  <Route 
                    path="/nutrition" 
                    element={
                      <ProtectedRoute>
                        <NutritionPage />
                      </ProtectedRoute>
                    } 
                  />
                  <Route 
                    path="/profile" 
                    element={
                      <ProtectedRoute>
                        <ProfilePage />
                      </ProtectedRoute>
                    } 
                  />
                  
                  {/* Редиректы */}
                  <Route path="/login" element={<Navigate to="/auth" />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </motion.div>
            </AnimatePresence>
          </BrowserRouter>
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
};

export default App;