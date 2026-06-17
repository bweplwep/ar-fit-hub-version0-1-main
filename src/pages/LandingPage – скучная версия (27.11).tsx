// src/pages/LandingPage.tsx
import React from "react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "@/components/theme/ThemeProvider";
import { t, setDefaultLanguage, getLanguage } from "@/utils/languageUtils";
import { 
  Dumbbell, 
  Target, 
  Users, 
  BarChart3, 
  ArrowRight, 
  Brain, 
  Smartphone, 
  Heart,
  Home,
  Activity,
  Utensils,
  User,
  Languages
} from "lucide-react";

const LandingPage = () => {
  const navigate = useNavigate();
  const { language, setLanguage } = useTheme();

  const features = [
    {
      icon: <Target className="h-8 w-8 text-arfit-purple" />,
      title: t("personalizedTraining", language),
      description: t("personalizedTrainingDesc", language)
    },
    {
      icon: <Users className="h-8 w-8 text-arfit-purple" />,
      title: t("expertGuidance", language),
      description: t("expertGuidanceDesc", language)
    },
    {
      icon: <BarChart3 className="h-8 w-8 text-arfit-purple" />,
      title: t("progressTracking", language),
      description: t("progressTrackingDesc", language)
    },
    {
      icon: <Brain className="h-8 w-8 text-arfit-purple" />,
      title: t("aiPoweredTraining", language),
      description: t("aiPoweredTrainingDesc", language)
    },
    {
      icon: <Smartphone className="h-8 w-8 text-arfit-purple" />,
      title: t("arTechnology", language),
      description: t("arTechnologyDesc", language)
    },
    {
      icon: <Heart className="h-8 w-8 text-arfit-purple" />,
      title: t("communitySupport", language),
      description: t("communitySupportDesc", language)
    }
  ];

  const appPages = [
    {
      icon: <Home className="h-6 w-6 text-arfit-purple" />,
      title: t("dashboard", language),
      description: t("dashboardDesc", language),
      path: "/dashboard",
      color: "from-blue-500 to-purple-600"
    },
    {
      icon: <Activity className="h-6 w-6 text-arfit-purple" />,
      title: t("training", language),
      description: t("trainingDesc", language),
      path: "/exercises",
      color: "from-green-500 to-teal-600"
    },
    {
      icon: <Utensils className="h-6 w-6 text-arfit-purple" />,
      title: t("nutrition", language),
      description: t("nutritionDesc", language),
      path: "/nutrition",
      color: "from-orange-500 to-red-600"
    },
    {
      icon: <User className="h-6 w-6 text-arfit-purple" />,
      title: t("profile", language),
      description: t("profileDesc", language),
      path: "/profile",
      color: "from-purple-500 to-pink-600"
    }
  ];

  const handleGetStarted = () => {
    navigate("/auth");
  };

  const toggleLanguage = () => {
    const newLanguage = language === "ru" ? "en" : "ru";
    setLanguage(newLanguage);
    setDefaultLanguage(newLanguage);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-white to-gray-50">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 p-4 flex items-center justify-between shadow-sm bg-white/80 backdrop-blur-sm z-10">
        <div className="flex items-center">
          <Dumbbell className="h-6 w-6 text-arfit-purple mr-2" />
          <h1 className="text-xl font-bold text-arfit-purple">AR-FIT</h1>
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={toggleLanguage}
            className="flex items-center gap-2 px-3 py-2 text-sm text-gray-600 hover:text-arfit-purple transition-colors border border-gray-300 rounded-lg hover:border-arfit-purple"
          >
            <Languages className="h-4 w-4" />
            <span>{language === "ru" ? "EN" : "RU"}</span>
          </button>
          <button
            onClick={handleGetStarted}
            className="px-4 py-2 bg-arfit-purple text-white rounded-lg hover:bg-purple-700 transition-colors"
          >
            {t("login", language)}
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-24 pb-16 px-4">
        <div className="container mx-auto text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
            {t("transformYourFitness", language)}
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            {t("landingSubtitle", language)}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <button
              onClick={handleGetStarted}
              className="bg-arfit-purple text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-purple-700 transition-colors flex items-center justify-center"
            >
              {t("getStarted", language)}
              <ArrowRight className="ml-2 h-5 w-5" />
            </button>
            <div className="text-sm text-gray-500">
              <p>{t("freeTrial", language)}</p>
              <p>{t("noCreditCard", language)}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            {t("whyChooseArFit", language)}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="text-center p-6 rounded-lg hover:shadow-lg transition-shadow border border-gray-100"
              >
                <div className="flex justify-center mb-4">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                  {feature.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* App Pages Section */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-4">
            {t("discoverOurFeatures", language)}
          </h2>
          <p className="text-lg text-gray-600 text-center mb-12 max-w-2xl mx-auto">
            {t("featuresDescription", language)}
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {appPages.map((page, index) => (
              <div
                key={index}
                className="bg-white rounded-xl p-6 shadow-sm hover:shadow-lg transition-shadow border border-gray-100"
              >
                <div className={`inline-flex items-center justify-center w-12 h-12 rounded-lg bg-gradient-to-r ${page.color} mb-4`}>
                  {page.icon}
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {page.title}
                </h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  {page.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="py-16 bg-gradient-to-r from-arfit-purple to-purple-600">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            {t("startTransformation", language)}
          </h2>
          <p className="text-purple-100 mb-8 text-lg max-w-2xl mx-auto">
            {t("joinThousands", language)}
          </p>
          <button
            onClick={handleGetStarted}
            className="bg-white text-arfit-purple px-8 py-4 rounded-lg text-lg font-semibold hover:bg-gray-100 transition-colors shadow-lg"
          >
            {t("joinNow", language)}
          </button>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;