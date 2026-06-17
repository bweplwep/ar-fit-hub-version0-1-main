import { v4 as uuidv4 } from 'uuid';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  UserCredential,
  onAuthStateChanged,
  User,
} from 'firebase/auth';
import { doc, setDoc, getDoc, updateDoc, collection, getDocs, query, where } from 'firebase/firestore';
import { auth, db } from './firebase';
import { toast } from 'sonner';
import { t } from './languageUtils';

// Функция для замены undefined на null в объекте
const replaceUndefinedWithNull = (obj: any): any => {
  if (obj === undefined) return null;
  if (obj === null || typeof obj !== 'object') return obj;

  const newObj = Array.isArray(obj) ? [] : {};
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      newObj[key] = replaceUndefinedWithNull(obj[key]);
    }
  }
  return newObj;
};

// Интерфейс для задач
export interface Task {
  id: string;
  title: string;
  description: string;
  category: "strength" | "cardio" | "flexibility";
  completed: boolean;
}

// Интерфейс для записи о задачах за день (в коллекции dailyTasks)
export interface DailyTaskEntry {
  date: string; // Формат: "YYYY-MM-DD"
  tasks: Task[];
}

// Интерфейс для прогресса пользователя по задачам
export interface DailyProgressEntry {
  date: string; // Формат: "YYYY-MM-DD"
  completedTaskIds: string[]; // ID задач, которые пользователь выполнил
}

// Интерфейс для записи о еде
export interface MealEntry {
  id: string;
  name: string;
  calories: number;
  date: string;
}

// Интерфейс для данных подписки
export interface SubscriptionData {
  type: 'workout' | 'nutrition' | 'combo';
  duration: 1 | 6 | 12;
  startDate: string;
  endDate: string;
  price: number;
}

// Интерфейс для данных пользователя
export interface UserData {
  id: string;
  name: string;
  email: string;
  gender: "male" | "female";
  age: number;
  weight: number;
  height: number;
  loggedIn: boolean;
  createdAt: string;
  bodyProblems?: string[] | null;
  dietRestrictions?: string[] | null;
  meals?: MealEntry[] | null;
  stats: {
    calories: number[];
    steps?: number[] | null;
    workoutsCompleted: number;
    streakDays: number;
    lastStreakDate: string | null;
    lastCalorieUpdate: string | null;
    lastTaskDate?: string | null;
  };
  subscriptions?: {
    workout: SubscriptionData | null;
    nutrition: SubscriptionData | null;
  } | null;
  dailyProgress?: DailyProgressEntry[] | null;
  workout?: any;
  nutrition?: any;
  bodyProgress?: any;
}

// Значения по умолчанию для stats
export const defaultStats = {
  calories: [0, 0, 0, 0, 0, 0, 0],
  steps: [0, 0, 0, 0, 0, 0, 0],
  workoutsCompleted: 0,
  streakDays: 0,
  lastStreakDate: null,
  lastCalorieUpdate: null,
  lastTaskDate: null,
};

// Кэширование текущего пользователя
let currentUserSession: UserData | null = null;

// Ключ для хранения в localStorage
const USER_CACHE_KEY = "ar-fit-user-session";

// Функция для сохранения пользователя в кэш
const saveUserToCache = (user: UserData | null) => {
  if (user) {
    localStorage.setItem(USER_CACHE_KEY, JSON.stringify(user));
    console.log('userUtils.ts - User saved to cache:', user);
  } else {
    localStorage.removeItem(USER_CACHE_KEY);
    console.log('userUtils.ts - User cache cleared');
  }
};

// Функция для загрузки пользователя из кэша
const loadUserFromCache = (): UserData | null => {
  const cachedUser = localStorage.getItem(USER_CACHE_KEY);
  if (cachedUser) {
    const userData = JSON.parse(cachedUser) as UserData;
    console.log('userUtils.ts - User loaded from cache:', userData);
    return userData;
  }
  return null;
};

// Инициализация currentUserSession из кэша при загрузке модуля
currentUserSession = loadUserFromCache();

// Получение текущего пользователя
export const getCurrentUser = (): UserData | null => {
  console.log('userUtils.ts - Getting current user:', currentUserSession);
  return currentUserSession;
};

// Проверка состояния аутентификации и загрузка пользователя
export const checkAuthState = (): Promise<{ user: UserData | null; isLoading: boolean }> => {
  return new Promise((resolve) => {
    console.log('userUtils.ts - Checking auth state...');
    let isLoading = true;
    const unsubscribe = onAuthStateChanged(
      auth,
      async (firebaseUser: User | null) => {
        console.log('userUtils.ts - onAuthStateChanged triggered');
        try {
          if (firebaseUser) {
            const uid = firebaseUser.uid;
            const email = firebaseUser.email || '';
            console.log('userUtils.ts - Firebase user detected with UID:', uid);

            const userRef = doc(db, 'users', uid);
            console.log('userUtils.ts - Fetching user data from Firestore:', userRef.path);
            const userDoc = await getDoc(userRef);

            if (userDoc.exists()) {
              const userData = userDoc.data() as UserData;
              const updatedStats = {
                ...defaultStats,
                ...userData.stats,
                lastStreakDate: userData.stats.lastStreakDate ?? null,
                lastCalorieUpdate: userData.stats.lastCalorieUpdate ?? null,
              };
              const loggedInUser = { ...userData, id: uid, email, loggedIn: true, stats: updatedStats };
              currentUserSession = loggedInUser;
              saveUserToCache(loggedInUser);
              console.log('userUtils.ts - User session initialized:', loggedInUser);
              isLoading = false;
              resolve({ user: loggedInUser, isLoading: false });
            } else {
              console.log('userUtils.ts - User document not found in Firestore');
              currentUserSession = null;
              saveUserToCache(null);
              isLoading = false;
              resolve({ user: null, isLoading: false });
            }
          } else {
            console.log('userUtils.ts - No Firebase user detected');
            currentUserSession = null;
            saveUserToCache(null);
            isLoading = false;
            resolve({ user: null, isLoading: false });
          }
        } catch (error) {
          console.error('userUtils.ts - Error in onAuthStateChanged handler:', error);
          currentUserSession = null;
          saveUserToCache(null);
          isLoading = false;
          resolve({ user: null, isLoading: false });
        } finally {
          unsubscribe();
        }
      },
      (error) => {
        console.error('userUtils.ts - Error in onAuthStateChanged:', error);
        currentUserSession = null;
        saveUserToCache(null);
        isLoading = false;
        resolve({ user: null, isLoading: false });
      }
    );
  });
};

// Добавление нового пользователя (регистрация)
export const addUser = async (user: Partial<UserData>): Promise<UserData> => {
  console.log('userUtils.ts - Adding new user to Firestore:', user);
  const { email, password, name, gender, age, weight, height, bodyProblems, dietRestrictions } = user;
  if (!email || !password) {
    console.error('userUtils.ts - Email or password missing');
    throw new Error('Email and password are required');
  }

  try {
    const userCredential: UserCredential = await createUserWithEmailAndPassword(auth, email, password);
    const uid = userCredential.user.uid;
    console.log('userUtils.ts - Created user in Firebase Auth with UID:', uid);

    const newUser: UserData = {
      id: uid,
      name: name || '',
      email,
      gender: gender || 'male',
      age: age || 0,
      weight: weight || 0,
      height: height || 0,
      loggedIn: true,
      createdAt: new Date().toISOString(),
      bodyProblems: bodyProblems || null,
      dietRestrictions: dietRestrictions || null,
      meals: null,
      stats: {
        calories: [0, 0, 0, 0, 0, 0, 0],
        steps: [0, 0, 0, 0, 0, 0, 0],
        workoutsCompleted: 0,
        streakDays: 0,
        lastStreakDate: null,
        lastCalorieUpdate: null,
        lastTaskDate: null,
      },
      dailyProgress: [],
      subscriptions: {
        workout: null,
        nutrition: null,
      },
      workout: null,
      nutrition: null,
      bodyProgress: null,
    };

    const sanitizedUser = replaceUndefinedWithNull(newUser);
    const userRef = doc(db, 'users', uid);
    await setDoc(userRef, sanitizedUser);
    currentUserSession = newUser;
    saveUserToCache(newUser);
    console.log('userUtils.ts - New user added successfully:', newUser);
    return newUser;
  } catch (error: any) {
    console.error('userUtils.ts - Error adding user:', error);
    if (error.code === "auth/email-already-in-use") {
      throw new Error("auth/email-already-in-use");
    }
    throw error;
  }
};

// Аутентификация пользователя (вход)
export const authenticateUser = async (email: string, password: string): Promise<UserData | null> => {
  console.log('userUtils.ts - Authenticating user:', email);
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const uid = userCredential.user.uid;
    console.log('userUtils.ts - Authenticated user with UID:', uid);

    const userRef = doc(db, 'users', uid);
    const userDoc = await getDoc(userRef);

    if (userDoc.exists()) {
      const userData = userDoc.data() as UserData;
      const updatedStats = {
        ...defaultStats,
        ...userData.stats,
        lastStreakDate: userData.stats.lastStreakDate ?? null,
        lastCalorieUpdate: userData.stats.lastCalorieUpdate ?? null,
      };
      const loggedInUser = { ...userData, id: uid, email, loggedIn: true, stats: updatedStats };
      currentUserSession = loggedInUser;
      saveUserToCache(loggedInUser);
      console.log('userUtils.ts - User logged in successfully:', loggedInUser);
      return loggedInUser;
    } else {
      console.log('userUtils.ts - User document not found in Firestore');
      return null;
    }
  } catch (error: any) {
    console.error('userUtils.ts - Error authenticating user:', error);
    if (error.code === "auth/wrong-password" || error.code === "auth/user-not-found") {
      throw new Error("auth/invalid-credentials");
    }
    throw error;
  }
};

// Выход пользователя из системы
export const logoutUser = async (): Promise<void> => {
  console.log('userUtils.ts - Logging out user');
  try {
    if (currentUserSession) {
      const userRef = doc(db, 'users', currentUserSession.id);
      await updateDoc(userRef, { loggedIn: false });
      console.log('userUtils.ts - User loggedIn status updated in Firestore');
    }
    await signOut(auth);
    currentUserSession = null;
    saveUserToCache(null);
    console.log('userUtils.ts - User logged out');
  } catch (error) {
    console.error('userUtils.ts - Error logging out user:', error);
    throw error;
  }
};

// Обновление данных пользователя
export const updateUserData = async (userId: string, updatedFields: Partial<UserData>): Promise<UserData | null> => {
  console.log('userUtils.ts - Updating user data for userId:', userId, updatedFields);
  try {
    const userRef = doc(db, 'users', userId);
    const userDoc = await getDoc(userRef);

    if (!userDoc.exists()) {
      console.log('userUtils.ts - User not found in Firestore');
      return null;
    }

    const updatedUser = { ...userDoc.data(), ...updatedFields } as UserData;
    const sanitizedFields = replaceUndefinedWithNull(updatedFields);
    await updateDoc(userRef, sanitizedFields);
    console.log('userUtils.ts - User updated in Firestore:', updatedUser);

    if (currentUserSession?.id === userId) {
      currentUserSession = updatedUser;
      saveUserToCache(updatedUser);
    }
    return updatedUser;
  } catch (error) {
    console.error('userUtils.ts - Error updating user data:', error);
    throw error;
  }
};

// Обновление прогресса (калории, шаги, тренировки, стрик)
export const updateUserProgress = async (
  userId: string,
  progress: Partial<UserData['stats']>
): Promise<UserData | null> => {
  console.log('userUtils.ts - Updating user progress for userId:', userId, progress);
  const user = getCurrentUser();
  if (!user || user.id !== userId) {
    console.log('userUtils.ts - User not found or not logged in');
    return null;
  }

  try {
    const updatedStats = {
      ...user.stats,
      ...progress,
      lastStreakDate: progress.lastStreakDate ?? user.stats.lastStreakDate ?? null,
      lastCalorieUpdate: progress.lastCalorieUpdate ?? user.stats.lastCalorieUpdate ?? null,
    };

    const updatedFields = {
      stats: updatedStats,
    };

    return await updateUserData(userId, updatedFields);
  } catch (error) {
    console.error('userUtils.ts - Error updating user progress:', error);
    throw error;
  }
};

// Добавление записи о еде
export const addMealEntry = async (userId: string, meal: Omit<MealEntry, 'id'>): Promise<UserData | null> => {
  console.log('userUtils.ts - Adding meal entry for userId:', userId, meal);
  const user = getCurrentUser();
  if (!user || user.id !== userId) {
    console.log('userUtils.ts - User not found or not logged in');
    return null;
  }

  try {
    const newMeal: MealEntry = {
      ...meal,
      id: uuidv4(),
    };

    const updatedMeals = [...(user.meals || []), newMeal];

    const updatedFields = {
      meals: updatedMeals,
    };

    return await updateUserData(userId, updatedFields);
  } catch (error) {
    console.error('userUtils.ts - Error adding meal entry:', error);
    throw error;
  }
};

// Проверка активной подписки
export const hasActiveSubscription = (user: UserData | null, type: 'workout' | 'nutrition'): boolean => {
  if (!user || !user.subscriptions) return false;

  const { workout, nutrition } = user.subscriptions;

  if (workout?.type === 'combo') {
    const endDate = new Date(workout.endDate);
    if (endDate > new Date()) return true;
  }

  const subscription = type === 'workout' ? workout : nutrition;
  if (!subscription) return false;

  const endDate = new Date(subscription.endDate);
  return endDate > new Date();
};

// Активация подписки
export const activateSubscription = async (
  userId: string,
  type: 'workout' | 'nutrition' | 'combo',
  duration: 1 | 6 | 12,
  price: number
): Promise<UserData | null> => {
  console.log('userUtils.ts - Activating subscription for userId:', userId, { type, duration, price });
  const user = getCurrentUser();
  if (!user || user.id !== userId) {
    console.log('userUtils.ts - User not found or not logged in');
    return null;
  }

  try {
    const startDate = new Date();
    const endDate = new Date();
    endDate.setMonth(endDate.getMonth() + duration);

    const subscriptionData: SubscriptionData = {
      type,
      duration,
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
      price,
    };

    const updatedUser = {
      ...user,
      subscriptions: {
        ...user.subscriptions || {},
        workout: type === 'workout' || type === 'combo' ? subscriptionData : user.subscriptions?.workout || null,
        nutrition: type === 'nutrition' || type === 'combo' ? subscriptionData : user.subscriptions?.nutrition || null,
      },
    };

    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, { subscriptions: updatedUser.subscriptions });
    currentUserSession = updatedUser;
    saveUserToCache(updatedUser);
    console.log('userUtils.ts - Subscription activated:', updatedUser);
    return updatedUser;
  } catch (error) {
    console.error('userUtils.ts - Error activating subscription:', error);
    throw error;
  }
};

// Функция для генерации задач на основе даты (одинаковые для всех пользователей)
export const generateDailyTasksForDate = (date: string, language: "en" | "ru"): Task[] => {
  console.log('userUtils.ts - Generating daily tasks for date:', date);
  const seed = date.split('-').join('');
  const seedNumber = parseInt(seed, 10);

  const categories: ("strength" | "cardio" | "flexibility")[] = ["strength", "cardio", "flexibility"];

  const exerciseTemplates: { [key: string]: { title: string; description: string; duration: string }[] } = {
    strength: [
      { title: "pushUps", description: "pushUpsDesc", duration: "pushUpsDuration" },
      { title: "squats", description: "squatsDesc", duration: "squatsDuration" },
      { title: "lunges", description: "lungesDesc", duration: "lungesDuration" },
    ],
    cardio: [
      { title: "running", description: "runningDesc", duration: "runningDuration" },
      { title: "jumpingJacks", description: "jumpingJacksDesc", duration: "jumpingJacksDuration" },
      { title: "burpees", description: "burpeesDesc", duration: "burpeesDuration" },
    ],
    flexibility: [
      { title: "hamstringStretch", description: "hamstringStretchDesc", duration: "hamstringStretchDuration" },
      { title: "shoulderStretch", description: "shoulderStretchDesc", duration: "shoulderStretchDuration" },
      { title: "hipFlexorStretch", description: "hipFlexorStretchDesc", duration: "hipFlexorStretchDuration" },
    ],
  };

  const seededRandom = (seed: number, index: number) => {
    const x = Math.sin(seed + index) * 10000;
    return x - Math.floor(x);
  };

  const tasks: Task[] = [];
  for (let i = 0; i < 5; i++) {
    const categoryIndex = Math.floor(seededRandom(seedNumber, i) * categories.length);
    const category = categories[categoryIndex];
    const exercises = exerciseTemplates[category];
    const exerciseIndex = Math.floor(seededRandom(seedNumber, i + 1) * exercises.length);
    const exercise = exercises[exerciseIndex];

    tasks.push({
      id: `${date}-${i}`,
      title: exercise.title,
      description: exercise.description,
      category,
      completed: false,
    });
  }

  console.log('userUtils.ts - Generated tasks:', tasks);
  return tasks;
};

// Получение или создание задач для текущего дня
export const getOrCreateDailyTasks = async (date: string, language: "en" | "ru"): Promise<Task[]> => {
  console.log('userUtils.ts - Getting or creating daily tasks for date:', date);
  const dailyTasksRef = collection(db, 'dailyTasks');
  const q = query(dailyTasksRef, where('date', '==', date));
  const querySnapshot = await getDocs(q);

  if (!querySnapshot.empty) {
    const doc = querySnapshot.docs[0];
    const tasks = doc.data().tasks as Task[];
    console.log('userUtils.ts - Daily tasks found in Firestore:', tasks);
    return tasks;
  }

  const tasks = generateDailyTasksForDate(date, language);
  const taskDocRef = doc(db, 'dailyTasks', date);
  await setDoc(taskDocRef, replaceUndefinedWithNull({ date, tasks }));
  console.log('userUtils.ts - Daily tasks created and saved to Firestore:', tasks);
  return tasks;
};

// Обновление прогресса пользователя по задачам
export const updateUserTaskProgress = async (userId: string, date: string, taskId: string, completed: boolean): Promise<UserData | null> => {
  console.log('userUtils.ts - Updating user task progress for userId:', userId, { date, taskId, completed });
  const user = getCurrentUser();
  if (!user || user.id !== userId) {
    console.log('userUtils.ts - User not found or not logged in');
    return null;
  }

  try {
    const dailyProgress = user.dailyProgress || [];
    let todayProgress = dailyProgress.find((entry) => entry.date === date);

    if (!todayProgress) {
      todayProgress = { date, completedTaskIds: [] };
      dailyProgress.push(todayProgress);
    }

    if (completed) {
      if (!todayProgress.completedTaskIds.includes(taskId)) {
        todayProgress.completedTaskIds.push(taskId);
      }
    } else {
      todayProgress.completedTaskIds = todayProgress.completedTaskIds.filter((id) => id !== taskId);
    }

    const updatedFields = {
      dailyProgress,
    };

    return await updateUserData(userId, updatedFields);
  } catch (error) {
    console.error('userUtils.ts - Error updating user task progress:', error);
    throw error;
  }
};