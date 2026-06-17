// src/pages/Dashboard.tsx
import React, { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import DailyTasks from "./DailyTasks";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "../theme/ThemeProvider";
import { t } from "@/utils/languageUtils";
import { getOrCreateDailyTasks, updateUserData, UserData, Task, checkAuthState } from "@/utils/userUtils";
import { useNavigate } from "react-router-dom";
import { format, startOfDay } from "date-fns";

const CALORIES_PER_TASK = {
  strength: 150,
  cardio: 250,
  flexibility: 80,
};

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "goodMorning";
  if (hour < 18) return "goodAfternoon";
  return "goodEvening";
};

const defaultActivityData = [
  { day: "Mon", calories: 0 },
  { day: "Tue", calories: 0 },
  { day: "Wed", calories: 0 },
  { day: "Thu", calories: 0 },
  { day: "Fri", calories: 0 },
  { day: "Sat", calories: 0 },
  { day: "Sun", calories: 0 },
];

const Dashboard = () => {
  const { language } = useTheme();
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState<UserData | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [progress, setProgress] = useState(0);
  const [activityData, setActivityData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isTasksLoading, setIsTasksLoading] = useState(true);
  const [isActivityDataLoading, setIsActivityDataLoading] = useState(true);
  const [showFireworks, setShowFireworks] = useState(false);
  const [streakDays, setStreakDays] = useState(0);
  const [currentDate, setCurrentDate] = useState(format(startOfDay(new Date()), "yyyy-MM-dd"));
  const [hasAchieved100Today, setHasAchieved100Today] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      const { user, isLoading } = await checkAuthState();
      setCurrentUser(user);
      setIsAuthLoading(isLoading);
      if (!user || !user.loggedIn) {
        navigate("/auth");
      }
    };
    checkAuth();
  }, [navigate]);

  const calculateCaloriesBurned = (tasks: Task[]) => {
    return tasks.reduce((total, task) => {
      if (task.completed) {
        return total + (CALORIES_PER_TASK[task.category] || 0);
      }
      return total;
    }, 0);
  };

  const resetCaloriesForNewDay = async (currentUser: UserData, today: string, dayIndex: number, tasks: Task[]) => {
    let newCalories = [...currentUser.stats.calories];
    const lastUpdate = currentUser.stats.lastCalorieUpdate;

    const dailyProgress = currentUser.dailyProgress || [];
    const todayProgress = dailyProgress.find((entry) => entry.date === today) || { completedTaskIds: [] };
    const completedTasks = tasks.filter((task) => todayProgress.completedTaskIds.includes(task.id));

    newCalories[dayIndex] = 0;

    if (completedTasks.length > 0) {
      const caloriesForToday = calculateCaloriesBurned(completedTasks);
      newCalories[dayIndex] = caloriesForToday;
    }

    const updatedStats = {
      ...currentUser.stats,
      calories: newCalories,
      lastCalorieUpdate: today,
    };

    try {
      const updatedUser = await updateUserData(currentUser.id, { stats: updatedStats });
      if (updatedUser) {
        setUserData(updatedUser);
        setCurrentUser(updatedUser);
        return updatedUser.stats.calories;
      }
    } catch (error) {
      console.error("Error resetting calories for new day:", error);
    }
    return newCalories;
  };

  const updateActivityData = async (caloriesBurned: number, tasks: Task[]) => {
    const today = new Date().getDay();
    const dayIndex = today === 0 ? 6 : today - 1;
    const todayDate = format(startOfDay(new Date()), "yyyy-MM-dd");

    const currentUser = userData;
    if (currentUser && currentUser.stats) {
      const updatedCalories = await resetCaloriesForNewDay(currentUser, todayDate, dayIndex, tasks);

      const newCalories = [...updatedCalories];
      newCalories[dayIndex] = caloriesBurned;

      const updatedStats = {
        ...currentUser.stats,
        calories: newCalories,
        lastCalorieUpdate: todayDate,
      };

      try {
        const updatedUser = await updateUserData(currentUser.id, { stats: updatedStats });
        if (updatedUser) {
          setUserData(updatedUser);
          setCurrentUser(updatedUser);
          const days =
            language === "ru"
              ? ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"]
              : ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
          const newActivityData = newCalories.map((cal: number, index: number) => ({
            day: days[index],
            calories: cal,
          }));
          console.log("Dashboard.tsx - Updated activityData:", newActivityData);
          setActivityData(newActivityData);
          setIsActivityDataLoading(false);
        }
      } catch (error) {
        console.error("Error updating user stats:", error);
        setIsActivityDataLoading(false);
      }
    } else {
      setIsActivityDataLoading(false);
    }
  };

  const updateStreak = async (completedPercentage: number) => {
    if (!userData) return;

    const today = new Date();
    const todayDate = format(startOfDay(today), "yyyy-MM-dd");
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    const yesterdayDate = format(startOfDay(yesterday), "yyyy-MM-dd");

    const currentStats = userData.stats;
    let newStreakDays = currentStats.streakDays || 0;
    const lastStreakDate = currentStats.lastStreakDate || null;

    let shouldResetStreak = false;
    if (lastStreakDate) {
      const lastStreak = new Date(lastStreakDate);
      const diffTime = Math.abs(today.getTime() - lastStreak.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      if (diffDays > 1) {
        shouldResetStreak = true;
      }
    }

    if (completedPercentage >= 100) {
      if (!hasAchieved100Today && lastStreakDate !== todayDate) {
        if (lastStreakDate === yesterdayDate) {
          newStreakDays += 1;
        } else {
          newStreakDays = 1;
        }

        console.log("Showing fireworks with streakDays:", newStreakDays);

        setShowFireworks(true);
        setHasAchieved100Today(true);
        setTimeout(() => setShowFireworks(false), 3000);
      }
    } else if (shouldResetStreak) {
      newStreakDays = 0;
      setHasAchieved100Today(false);
    }

    const updatedStats = {
      ...currentStats,
      streakDays: newStreakDays,
      lastStreakDate: completedPercentage >= 100 ? todayDate : lastStreakDate,
    };

    try {
      const updatedUser = await updateUserData(userData.id, { stats: updatedStats });
      if (updatedUser) {
        setUserData(updatedUser);
        setCurrentUser(updatedUser);
        setStreakDays(newStreakDays);
        console.log("Dashboard.tsx - Streak updated:", { newStreakDays, lastStreakDate: todayDate });
      }
    } catch (error) {
      console.error("Error updating streak:", error);
    }
  };

  const loadUserData = async () => {
    if (!currentUser) return;

    try {
      setIsLoading(true);
      setIsTasksLoading(true);
      setIsActivityDataLoading(true);

      setUserData(currentUser);
      console.log("Initial streakDays from currentUser:", currentUser.stats.streakDays);
      setStreakDays(currentUser.stats.streakDays || 0);

      const today = new Date();
      const todayDate = format(startOfDay(today), "yyyy-MM-dd");
      const yesterday = new Date(today);
      yesterday.setDate(today.getDate() - 1);
      const yesterdayDate = format(startOfDay(yesterday), "yyyy-MM-dd");

      let initialStreakDays = currentUser.stats.streakDays || 0;
      const lastStreakDate = currentUser.stats.lastStreakDate || null;

      const dailyProgress = currentUser.dailyProgress || [];
      const todayProgress = dailyProgress.find((entry) => entry.date === todayDate) || { completedTaskIds: [] };
      const completedTasksCount = todayProgress.completedTaskIds.length;
      const totalTasks = (await getOrCreateDailyTasks(todayDate, language)).length;
      let completedPercentage = (completedTasksCount / totalTasks) * 100;
      setHasAchieved100Today(completedPercentage >= 100 && lastStreakDate === todayDate);

      if (lastStreakDate) {
        const lastStreak = new Date(lastStreakDate);
        const diffTime = Math.abs(today.getTime() - lastStreak.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        if (diffDays > 1) {
          initialStreakDays = 0;
          setHasAchieved100Today(false);
          const updatedStats = {
            ...currentUser.stats,
            streakDays: 0,
            lastStreakDate: null,
          };
          const updatedUser = await updateUserData(currentUser.id, { stats: updatedStats });
          if (updatedUser) {
            setUserData(updatedUser);
            setCurrentUser(updatedUser);
          }
        }
      }
      setStreakDays(initialStreakDays);

      if (currentUser.stats && currentUser.stats.calories) {
        const days =
          language === "ru"
            ? ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"]
            : ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
        const initialActivityData = currentUser.stats.calories.map((cal: number, index: number) => ({
          day: days[index],
          calories: cal,
        }));
        setActivityData(initialActivityData);
        console.log("Dashboard.tsx - Initial activityData:", initialActivityData);
      } else {
        const days =
          language === "ru"
            ? [
                { day: "Пн", calories: 0 },
                { day: "Вт", calories: 0 },
                { day: "Ср", calories: 0 },
                { day: "Чт", calories: 0 },
                { day: "Пт", calories: 0 },
                { day: "Сб", calories: 0 },
                { day: "Вс", calories: 0 },
              ]
            : defaultActivityData;
        setActivityData(days);
        console.log("Dashboard.tsx - Default activityData:", days);
      }

      const todayStr = format(startOfDay(new Date()), "yyyy-MM-dd");
      console.log("Dashboard.tsx - todayStr before getOrCreateDailyTasks:", todayStr);
      const dailyTasks = await getOrCreateDailyTasks(todayStr, language);

      const tasksWithProgress = dailyTasks.map((task) => ({
        ...task,
        completed: todayProgress.completedTaskIds.includes(task.id),
      }));

      if (!todayProgress || todayProgress.completedTaskIds.length === 0) {
        const resetTasks = tasksWithProgress.map((task) => ({
          ...task,
          completed: false,
        }));
        setTasks(resetTasks);

        const updatedDailyProgress = dailyProgress.filter((entry) => entry.date !== todayStr);
        updatedDailyProgress.push({ date: todayStr, completedTaskIds: [] });
        await updateUserData(currentUser.id, { dailyProgress: updatedDailyProgress });
      } else {
        setTasks(tasksWithProgress);
      }

      completedPercentage =
        (tasksWithProgress.filter((t: any) => t.completed).length / tasksWithProgress.length) * 100;
      setProgress(completedPercentage || 0);

      const calories = calculateCaloriesBurned(tasksWithProgress);
      await updateActivityData(calories, tasksWithProgress);

      await updateStreak(completedPercentage);
    } catch (error) {
      console.error("Dashboard.tsx - Error loading user data:", error);
    } finally {
      setIsLoading(false);
      setIsTasksLoading(false);
      setIsActivityDataLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthLoading) return;

    if (!currentUser || !currentUser.loggedIn) {
      navigate("/auth");
      return;
    }

    loadUserData();

    const interval = setInterval(() => {
      const newDate = format(startOfDay(new Date()), "yyyy-MM-dd");
      if (newDate !== currentDate) {
        console.log("Day changed, reloading tasks...");
        setCurrentDate(newDate);
        setIsTasksLoading(true);
        setHasAchieved100Today(false);
        loadUserData();
      }
    }, 10000);

    return () => clearInterval(interval);
  }, [isAuthLoading, navigate, language]);

  const updateTasks = async (updatedTasks: Task[]) => {
    if (!userData) return;

    const today = format(startOfDay(new Date()), "yyyy-MM-dd");

    const completedTaskIds = updatedTasks
      .filter((task) => task.completed)
      .map((task) => task.id);

    try {
      const dailyProgress = userData.dailyProgress || [];
      const updatedDailyProgress = dailyProgress.filter((entry) => entry.date !== today);
      updatedDailyProgress.push({ date: today, completedTaskIds });

      const updatedUser = await updateUserData(userData.id, { 
        dailyProgress: updatedDailyProgress,
        loggedIn: userData.loggedIn ?? true // Явно сохраняем loggedIn
      });
      if (updatedUser) {
        setUserData(updatedUser);
        setCurrentUser(updatedUser);
      }

      const completedPercentage =
        (updatedTasks.filter((t) => t.completed).length / updatedTasks.length) * 100;
      setProgress(completedPercentage || 0);

      const calories = calculateCaloriesBurned(updatedTasks);
      await updateActivityData(calories, updatedTasks);

      await updateStreak(completedPercentage);

      setTasks(updatedTasks);
    } catch (error) {
      console.error("Error updating tasks in Firestore:", error);
    }
  };

  const calculateBMI = () => {
    if (!userData) return 0;
    const heightInMeters = userData.height / 100;
    const bmi = userData.weight / (heightInMeters * heightInMeters);
    return bmi;
  };

  const getBMICategory = (bmi: number) => {
    if (bmi < 18.5) return "underweight";
    if (bmi < 25) return "normal";
    if (bmi < 30) return "overweight";
    return "obese";
  };

  const getBMIColor = (bmi: number) => {
    if (bmi < 18.5) return "#3b82f6";
    if (bmi < 25) return "#22c55e";
    if (bmi < 30) return "#f97316";
    return "#ef4444";
  };

  const getPositionPercentage = (bmi: number) => {
    const cappedBMI = Math.max(15, Math.min(40, bmi));
    return ((cappedBMI - 15) * 100) / 25;
  };

  if (isAuthLoading) {
    return <div>{t("checkingAuth", language)}</div>;
  }

  if (isLoading) {
    return <div>{t("loading", language)}</div>;
  }

  if (!userData) {
    return null;
  }

  const bmi = calculateBMI();
  const bmiCategory = getBMICategory(bmi);
  const bmiColor = getBMIColor(bmi);
  const bmiPosition = getPositionPercentage(bmi);

  return (
    <div className="w-full animate-fade-in space-y-6 relative">
      <AnimatePresence>
        {showFireworks && (
          <motion.div
            className="fixed inset-0 flex items-center justify-center z-50 bg-black/50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            <motion.div
              className="relative flex flex-col items-center justify-center"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            >
              <motion.div
                className="absolute w-64 h-64 rounded-full bg-gradient-to-r from-yellow-400 via-red-500 to-purple-500 opacity-50"
                initial={{ scale: 0 }}
                animate={{ scale: 2, opacity: 0 }}
                transition={{ duration: 1, repeat: 2, repeatType: "loop" }}
              />
              <motion.div
                className="absolute w-48 h-48 rounded-full bg-gradient-to-r from-blue-400 via-green-500 to-yellow-500 opacity-50"
                initial={{ scale: 0 }}
                animate={{ scale: 1.5, opacity: 0 }}
                transition={{ duration: 1, delay: 0.2, repeat: 2, repeatType: "loop" }}
              />
              <motion.div
                className="absolute w-32 h-32 rounded-full bg-gradient-to-r from-pink-400 via-purple-500 to-indigo-500 opacity-50"
                initial={{ scale: 0 }}
                animate={{ scale: 1.2, opacity: 0 }}
                transition={{ duration: 1, delay: 0.4, repeat: 2, repeatType: "loop" }}
              />
              <motion.div
                className="text-2xl font-semibold text-yellow-300 drop-shadow-lg z-10"
                initial={{ y: -50, opacity: 0 }}
                animate={{ y: -20, opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.2 }}
              >
                {t("greatJob", language)} 🎉
              </motion.div>
              <motion.div
                className="text-4xl font-bold text-yellow-300 drop-shadow-lg z-10"
                initial={{ y: -50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.3 }}
              >
                {streakDays} {t("daysInARow", language)}
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-col md:flex-row gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="w-full md:w-1/3"
        >
          <Card className="glass-card h-full border-4 border-arfit-purple/60 shadow-[0_10px_15px_-3px_rgba(74,42,130,0.3)] transform hover:scale-[1.02] transition-all">
            <CardHeader className="pb-2">
              <CardTitle className="text-xl font-semibold flex items-center gap-2">
                <span className="text-arfit-purple">{t(getGreeting(), language)},</span>
                <span>{userData.name}</span>
              </CardTitle>
              <CardDescription>{t("yourFitnessProfile", language)}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center">
                <div className="text-left">
                  <p className="text-sm text-muted-foreground">{t("age", language)}</p>
                  <p className="text-xl font-medium">
                    {userData.age} {t("years", language)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">BMI</p>
                  <p className="text-xl font-medium">{bmi.toFixed(1)}</p>
                </div>
              </div>

              <div className="w-full h-16 relative">
                <div className="w-full h-3 mt-2 rounded-full bg-gradient-to-r from-blue-500 via-green-500 via-orange-500 to-red-500"></div>
                <div
                  className="absolute top-0 -mt-1 transform -translate-x-1/2"
                  style={{ left: `${bmiPosition}%` }}
                >
                  <svg width="24" height="20" viewBox="0 0 24 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 0L23.2583 19.5H0.741669L12 0Z" fill="black" />
                  </svg>
                </div>
                <div className="flex justify-between text-xs mt-3 px-1">
                  <span className="text-blue-500">{t("underweight", language)}</span>
                  <span className="text-green-500">{t("normal", language)}</span>
                  <span className="text-orange-500">{t("overweight", language)}</span>
                  <span className="text-red-500">{t("obese", language)}</span>
                </div>
              </div>

              <div className="flex justify-between items-center">
                <div className="text-left">
                  <p className="text-sm text-muted-foreground">{t("weight", language)}</p>
                  <p className="text-xl font-medium">
                    {userData.weight} {t("kg", language)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">{t("height", language)}</p>
                  <p className="text-xl font-medium">
                    {userData.height} {t("cm", language)}
                  </p>
                </div>
              </div>

              <div className="flex justify-between items-center">
                <div className="text-left">
                  <p className="text-sm text-muted-foreground">{t("streak", language)}</p>
                  <p className="text-xl font-medium">
                    {streakDays} {t("days", language)}
                  </p>
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <p className="text-sm text-muted-foreground">{t("todaysGoal", language)}</p>
                  <Badge variant="outline" className="bg-arfit-purple/10 text-arfit-purple">
                    {progress.toFixed(0)}%
                  </Badge>
                </div>
                <Progress value={progress} className="h-2 bg-muted" />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="w-full md:w-2/3"
        >
          <Card className="glass-card h-full border-4 border-arfit-purple/60 shadow-[0_10px_15px_-3px_rgba(74,42,130,0.3)] transform hover:scale-[1.02] transition-all">
            <CardHeader className="pb-2">
              <CardTitle className="text-xl font-semibold">{t("weeklyActivity", language)}</CardTitle>
              <CardDescription>{t("caloriesBurned", language)}</CardDescription>
            </CardHeader>
            <CardContent>
              {isActivityDataLoading ? (
                <div>{t("loadingActivity", language)}</div>
              ) : (
                <div className="h-[200px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={activityData}
                      margin={{ top: 5, right: 20, left: 0, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                      <XAxis dataKey="day" />
                      <YAxis />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "rgba(255, 255, 255, 0.8)",
                          borderRadius: "0.5rem",
                          border: "none",
                          boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)",
                        }}
                        formatter={(value) => [`${value} ${t("calories", language)}`, ""]}
                      />
                      <Line
                        type="monotone"
                        dataKey="calories"
                        stroke="#4A2A82"
                        strokeWidth={2}
                        activeDot={{ r: 8, fill: "#9B87F5" }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
      >
        {isTasksLoading ? (
          <div>{t("loadingTasks", language)}</div>
        ) : (
          <DailyTasks tasks={tasks} updateTasks={updateTasks} />
        )}
      </motion.div>
    </div>
  );
};

export default Dashboard;