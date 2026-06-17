// src/pages/LandingPage.tsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "@/components/theme/ThemeProvider";
import { t, setDefaultLanguage } from "@/utils/languageUtils";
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
  Languages,
  Sparkles,
  Trophy,
  Clock,
  Zap,
  Star,
  ChevronRight,
  Play,
  Pause
} from "lucide-react";

const LandingPage = () => {
  const navigate = useNavigate();
  const { language, setLanguage } = useTheme();
  const [activeFeature, setActiveFeature] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    if (!isPlaying) return;
    
    const interval = setInterval(() => {
      setActiveFeature((prev) => (prev + 1) % features.length);
    }, 4000);

    return () => clearInterval(interval);
  }, [isPlaying]);

  const features = [
    {
      icon: <Target className="h-10 w-10 text-white" />,
      title: t("personalizedTraining", language),
      description: t("personalizedTrainingDesc", language),
      gradient: "from-blue-600 to-purple-600",
      stats: "95% пользователей достигают целей"
    },
    {
      icon: <Brain className="h-10 w-10 text-white" />,
      title: t("aiPoweredTraining", language),
      description: t("aiPoweredTrainingDesc", language),
      gradient: "from-purple-600 to-pink-600",
      stats: "ИИ анализирует ваш прогресс"
    },
    {
      icon: <BarChart3 className="h-10 w-10 text-white" />,
      title: t("progressTracking", language),
      description: t("progressTrackingDesc", language),
      gradient: "from-emerald-600 to-green-600",
      stats: "Отслеживайте каждый шаг к успеху"
    },
    {
      icon: <Smartphone className="h-10 w-10 text-white" />,
      title: t("arTechnology", language),
      description: t("arTechnologyDesc", language),
      gradient: "from-orange-600 to-red-600",
      stats: "Технологии будущего уже здесь"
    }
  ];

  const appPages = [
    {
      icon: <Home className="h-7 w-7 text-white" />,
      title: t("dashboard", language),
      description: t("dashboardDesc", language),
      color: "from-blue-600 to-blue-700",
      features: ["Прогресс", "Статистика", "Цели"]
    },
    {
      icon: <Activity className="h-7 w-7 text-white" />,
      title: t("training", language),
      description: t("trainingDesc", language),
      color: "from-green-600 to-green-700",
      features: ["Упражнения", "Тренировки", "AR-режим"]
    },
    {
      icon: <Utensils className="h-7 w-7 text-white" />,
      title: t("nutrition", language),
      description: t("nutritionDesc", language),
      color: "from-amber-600 to-amber-700",
      features: ["Калькулятор", "Питание", "Рекомендации"]
    },
    {
      icon: <User className="h-7 w-7 text-white" />,
      title: t("profile", language),
      description: t("profileDesc", language),
      color: "from-purple-600 to-purple-700",
      features: ["Настройки", "Подписка", "Достижения"]
    }
  ];

  const stats = [
    { number: "10K+", label: "активных пользователей", icon: <Users className="h-5 w-5" /> },
    { number: "95%", label: "достигают целей", icon: <Trophy className="h-5 w-5" /> },
    { number: "24/7", label: "поддержка", icon: <Clock className="h-5 w-5" /> },
    { number: "50+", label: "тренировок", icon: <Zap className="h-5 w-5" /> }
  ];

  const handleGetStarted = () => {
    navigate("/auth");
  };

  const toggleLanguage = () => {
    const newLanguage = language === "ru" ? "en" : "ru";
    setLanguage(newLanguage);
    setDefaultLanguage(newLanguage);
  };

  const toggleAutoplay = () => {
    setIsPlaying(!isPlaying);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 p-4 flex items-center justify-between bg-white/95 backdrop-blur-md border-b border-gray-200/50 z-50 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center shadow-md">
            <Dumbbell className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">MarZank</h1>
            <p className="text-xs text-gray-500 -mt-1">Фитнес будущего</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={toggleLanguage}
            className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:text-blue-600 transition-colors border border-gray-300 rounded-lg hover:border-blue-400 bg-white"
          >
            <Languages className="h-4 w-4" />
            <span>{language === "ru" ? "EN" : "RU"}</span>
          </button>
          <button
            onClick={handleGetStarted}
            className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold hover:shadow-lg transition-all duration-200 hover:scale-105 shadow-md"
          >
            {t("getStarted", language)}
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-28 pb-16 px-4">
        <div className="container mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 border border-blue-200 rounded-full mb-8">
            <Sparkles className="h-4 w-4 text-blue-600" />
            <span className="text-sm font-medium text-blue-700">
              {t("revolutionaryFitness", language)}
            </span>
          </div>
          
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
            Преобразите ваше тело с{" "}
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              MarZank
            </span>
          </h1>
          
          <p className="text-lg md:text-xl text-gray-700 mb-10 max-w-2xl mx-auto leading-relaxed">
            Инновационный фитнес-помощник с ИИ и AR технологиями для достижения ваших целей
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16">
            <button
              onClick={handleGetStarted}
              className="group px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-semibold text-lg hover:shadow-xl transition-all duration-200 hover:scale-105 shadow-lg flex items-center gap-3"
            >
              <span>Начать бесплатно</span>
              <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-3xl mx-auto">
            {stats.map((stat, index) => (
              <div key={index} className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
                <div className="flex justify-center mb-3 text-blue-600">
                  {stat.icon}
                </div>
                <div className="text-2xl font-bold text-gray-900 mb-2">
                  {stat.number}
                </div>
                <div className="text-sm text-gray-600 font-medium">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Почему выбирают MarZank?
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Самый инновационный подход к фитнесу с передовыми технологиями
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Feature Showcase - ЛЕВАЯ ЧАСТЬ */}
            <div className="flex flex-col items-center">
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-200 w-full max-w-md">
                <div className={`h-64 bg-gradient-to-br ${features[activeFeature].gradient} rounded-xl mb-6 flex flex-col items-center justify-center transition-all duration-500 shadow-lg`}>
                  <div className="text-white text-center px-4">
                    <div className="flex justify-center mb-4">
                      {features[activeFeature].icon}
                    </div>
                    <div className="text-2xl font-bold">{features[activeFeature].title}</div>
                  </div>
                </div>
                <p className="text-gray-700 text-lg leading-relaxed mb-4 text-center">
                  {features[activeFeature].description}
                </p>
                <div className="flex items-center justify-between">
                  <div className="text-sm font-medium text-gray-500">
                    {features[activeFeature].stats}
                  </div>
                  <button
                    onClick={toggleAutoplay}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-600"
                  >
                    {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              {/* Feature Dots */}
              <div className="flex justify-center gap-2 mt-6">
                {features.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      setActiveFeature(index);
                      setIsPlaying(false);
                    }}
                    className={`w-3 h-3 rounded-full transition-all duration-300 ${
                      index === activeFeature 
                        ? 'bg-blue-600' 
                        : 'bg-gray-300 hover:bg-gray-400'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Features List - ПРАВАЯ ЧАСТЬ */}
            <div className="space-y-4">
              {features.map((feature, index) => (
                <div
                  key={index}
                  className={`p-5 rounded-xl border-2 transition-all duration-300 cursor-pointer ${
                    index === activeFeature
                      ? 'border-blue-500 bg-blue-50 shadow-md'
                      : 'border-gray-200 bg-gray-50 hover:border-gray-300'
                  }`}
                  onClick={() => {
                    setActiveFeature(index);
                    setIsPlaying(false);
                  }}
                >
                  <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-lg bg-gradient-to-r ${feature.gradient} shadow-md flex-shrink-0 w-12 h-12 flex items-center justify-center`}>
                      {feature.icon}
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        {feature.title}
                      </h3>
                      <p className="text-gray-600 leading-relaxed">
                        {feature.description}
                      </p>
                    </div>
                    <ChevronRight className={`h-5 w-5 flex-shrink-0 transition-transform ${
                      index === activeFeature ? 'rotate-90 text-blue-600' : 'text-gray-400'
                    }`} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* App Pages Section */}
      <section className="py-16 bg-gradient-to-br from-slate-800 to-slate-900">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-white mb-4">
              Возможности приложения
            </h2>
            <p className="text-lg text-gray-300 max-w-2xl mx-auto">
              Все инструменты для вашего фитнес-пути в одном месте
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {appPages.map((page, index) => (
              <div
                key={index}
                className="group bg-white rounded-xl p-6 hover:shadow-xl transition-all duration-300 hover:scale-105 shadow-lg"
              >
                <div className={`inline-flex items-center justify-center w-14 h-14 rounded-xl bg-gradient-to-r ${page.color} mb-4 shadow-md`}>
                  {page.icon}
                </div>
                
                <h3 className="text-lg font-bold text-gray-900 mb-3">
                  {page.title}
                </h3>
                
                <p className="text-gray-600 mb-4 leading-relaxed text-sm">
                  {page.description}
                </p>
                
                <div className="space-y-1">
                  {page.features.map((feature, featureIndex) => (
                    <div key={featureIndex} className="flex items-center gap-2 text-sm text-gray-500">
                      <Star className="h-3 w-3 text-amber-500" />
                      {feature}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="py-16 bg-gradient-to-r from-blue-600 to-purple-600">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            Готовы начать трансформацию?
          </h2>
          
          <p className="text-lg text-blue-100 mb-8 max-w-xl mx-auto">
            Присоединяйтесь к тысячам пользователей, меняющих свою жизнь с MarZank
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <button
              onClick={handleGetStarted}
              className="px-8 py-4 bg-white text-blue-600 rounded-xl font-bold text-lg hover:shadow-2xl transition-all duration-200 hover:scale-105 shadow-lg"
            >
              Начать бесплатно
            </button>
            
            <div className="text-blue-100">
              <p className="text-sm">7 дней бесплатно • Без кредитной карты</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 bg-slate-900 text-white">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-3 mb-3">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
              <Dumbbell className="h-4 w-4 text-white" />
            </div>
            <span className="text-lg font-bold">MarZank</span>
          </div>
          <p className="text-gray-400 text-sm">
            Инновационный фитнес-помощник © 2025
          </p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;