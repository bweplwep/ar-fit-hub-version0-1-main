// src/components/Auth.tsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import GenderSelection from "./GenderSelection";
import ProfileSetup from "./ProfileSetup";
import { authenticateUser, addUser } from "@/utils/userUtils";
import { useTheme } from "@/components/theme/ThemeProvider";
import { t } from "@/utils/languageUtils";
import { toast } from "sonner";
import { ChevronLeft, Globe, Dumbbell } from "lucide-react";
import { v4 as uuidv4 } from "uuid";

type AuthStep = "auth" | "gender" | "profile";

const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [step, setStep] = useState<AuthStep>("auth");
  const [gender, setGender] = useState<"male" | "female" | null>(null);
  const navigate = useNavigate();
  const { language, setLanguage } = useTheme();
  const [isMobile, setIsMobile] = useState(false);

  const lastStreakDays = localStorage.getItem("lastStreakDays") || "0";

  useEffect(() => {
    const checkIfMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkIfMobile();
    window.addEventListener("resize", checkIfMobile);

    return () => {
      window.removeEventListener("resize", checkIfMobile);
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLogin) {
      try {
        const user = await authenticateUser(email, password);
        if (user) {
          // Сохраняем ID пользователя в localStorage
          localStorage.setItem("currentUserId", user.id);
          toast.success(t("loginSuccess", language));
          navigate("/dashboard");
        } else {
          toast.error(t("invalidCredentials", language));
        }
      } catch (error: any) {
        toast.error(t("authError", language));
      }
    } else {
      setStep("gender");
    }
  };

  const handleGenderSelect = (selectedGender: "male" | "female") => {
    setGender(selectedGender);
    setStep("profile");
  };

  const handleProfileComplete = async (profileData: any) => {
    const userData = {
      id: uuidv4(),
      email,
      password,
      gender,
      bodyProblems: [],
      dietRestrictions: [],
      ...profileData,
      loggedIn: true,
      createdAt: new Date().toISOString(),
      stats: {
        calories: [0, 0, 0, 0, 0, 0, 0],
        steps: [0, 0, 0, 0, 0, 0, 0],
        workoutsCompleted: 0,
        streakDays: 0,
      },
      subscriptions: {
        workout: null,
        nutrition: null,
      },
    };

    try {
      const newUser = await addUser(userData);
      if (newUser) {
        // Сохраняем ID пользователя в localStorage
        localStorage.setItem("currentUserId", userData.id);
        toast.success(t("registrationSuccess", language));
        navigate("/dashboard");
      } else {
        toast.error(t("registrationFailed", language));
      }
    } catch (error: any) {
      console.error("Registration error:", error);
      if (error.message === "auth/email-already-in-use") {
        toast.error(t("emailAlreadyInUse", language) || "Этот email уже используется");
      } else {
        toast.error(t("registrationFailed", language));
      }
    }
  };

  const goBack = () => {
    if (step === "gender") {
      setStep("auth");
    } else if (step === "profile") {
      setStep("gender");
    }
  };

  const welcomeText = t("welcome", language);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-arfit-blue to-arfit-purple px-4">
      {step === "gender" ? (
        <>
          <Button
            onClick={goBack}
            variant="ghost"
            className="absolute top-4 left-4 flex items-center p-2"
          >
            <ChevronLeft className="w-5 h-5 mr-1" />
            {t("goBack", language)}
          </Button>
          <GenderSelection onSelect={handleGenderSelect} />
        </>
      ) : step === "profile" ? (
        <>
          <Button
            onClick={goBack}
            variant="ghost"
            className="absolute top-4 left-4 flex items-center p-2"
          >
            <ChevronLeft className="w-5 h-5 mr-1" />
            {t("goBack", language)}
          </Button>
          <ProfileSetup onComplete={handleProfileComplete} gender={gender || "male"} />
        </>
      ) : (
        <Card className="w-full max-w-md glass-card animate-scale-in border-arfit-purple/60 shadow-[0_10px_15px_-3px_rgba(74,42,130,0.3)]">
          <CardHeader className="pb-2">
            <CardTitle className="text-3xl font-bold text-center text-arfit-purple text-3d">
              {welcomeText}
            </CardTitle>
            {lastStreakDays !== "0" && (
              <p className="text-center text-sm text-muted-foreground mt-2">
                {t("lastStreak", language)}: {lastStreakDays} {t("days", language)}
              </p>
            )}
          </CardHeader>
          <CardContent>
            <Tabs defaultValue={isLogin ? "login" : "register"} className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger
                  value="login"
                  onClick={() => setIsLogin(true)}
                  className="data-[state=active]:bg-arfit-purple data-[state=active]:text-white"
                >
                  {t("login", language)}
                </TabsTrigger>
                <TabsTrigger
                  value="register"
                  onClick={() => setIsLogin(false)}
                  className="data-[state=active]:bg-arfit-purple data-[state=active]:text-white"
                >
                  {t("register", language)}
                </TabsTrigger>
              </TabsList>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">{t("email", language)}</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="example@mail.com"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="glass-input border-arfit-purple/30 focus:border-arfit-purple"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">{t("password", language)}</Label>
                  <Input
                    id="password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="glass-input border-arfit-purple/30 focus:border-arfit-purple"
                  />
                </div>
                <Button
                  type="submit"
                  className={`w-full glass-button ${isMobile ? "py-3 text-base" : ""}`}
                >
                  {isLogin ? t("login", language) : t("continue", language)}
                </Button>
              </form>
            </Tabs>
          </CardContent>
          <CardFooter className="flex flex-col gap-4">
            <p className="text-sm text-muted-foreground">
              {isLogin ? t("dontHaveAccount", language) : t("alreadyHaveAccount", language)}
              <button
                onClick={() => setIsLogin(!isLogin)}
                className="text-arfit-purple hover:underline ml-1"
              >
                {isLogin ? t("register", language) : t("login", language)}
              </button>
            </p>

            <div className="flex justify-center items-center gap-2 text-sm">
              <Globe className="h-4 w-4" />
              <button
                onClick={() => setLanguage(language === "ru" ? "en" : "ru")}
                className="text-arfit-purple hover:underline"
              >
                {language === "ru" ? "English" : "Русский"}
              </button>
            </div>
          </CardFooter>
        </Card>
      )}
    </div>
  );
};

export default Auth;