// ============================
// IndexedDB + Memory Cache Data Access Layer
// ============================

const KEYS = {
  CALENDAR: 'ft_calendar',
  WORKOUTS: 'ft_workouts',
  DIET: 'ft_diet',
  METRICS: 'ft_metrics',
  PHOTOS: 'ft_photos',
  SETTINGS: 'ft_settings',
  USER_PROFILE: 'ft_user_profile',
  MEAL_SCHEDULE: 'ft_meal_schedule',
  NOTIFICATIONS: 'ft_notifications',
  FOOD_LOG: 'ft_food_log',
  CHAT_HISTORY: 'ft_chat_history',
  GROCERY_LIST: 'ft_grocery_list',
  FAVORITE_RECIPES: 'ft_favorite_recipes',
};

const DB_NAME = 'FitTrackDB';
const STORE_NAME = 'keyval';
let cache = {};
const listeners = new Map();

function initDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore(STORE_NAME);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function initStorage() {
  if (typeof window === 'undefined') return;
  const db = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.getAllKeys();
    
    request.onsuccess = async () => {
      const keys = request.result;
      
      // Load all from IDB to cache
      for (const key of keys) {
        const valReq = store.get(key);
        await new Promise(res => {
          valReq.onsuccess = () => {
            cache[key] = valReq.result;
            res();
          };
        });
      }
      
      // Migrate from localStorage if needed (only on first boot if IDB is empty)
      if (keys.length === 0 && localStorage.length > 0) {
        for (let i = 0; i < localStorage.length; i++) {
           const k = localStorage.key(i);
           if (k && k.startsWith('ft_')) {
             try {
               const val = JSON.parse(localStorage.getItem(k));
               cache[k] = val;
               idbSet(k, val);
             } catch(e) {}
           }
        }
      }
      
      resolve();
    };
    request.onerror = () => reject(request.error);
  });
}

function idbSet(key, value) {
  initDB().then(db => {
    const transaction = db.transaction(STORE_NAME, 'readwrite');
    transaction.objectStore(STORE_NAME).put(value, key);
  }).catch(e => console.error("IDB Set Error", e));
}

function idbRemove(key) {
  initDB().then(db => {
    const transaction = db.transaction(STORE_NAME, 'readwrite');
    transaction.objectStore(STORE_NAME).delete(key);
  }).catch(e => console.error("IDB Remove Error", e));
}

function notifyListeners(key, value) {
  if (listeners.has(key)) {
    listeners.get(key).forEach(cb => cb(value));
  }
}

export function subscribe(key, callback) {
  if (!listeners.has(key)) listeners.set(key, new Set());
  listeners.get(key).add(callback);
  return () => {
    listeners.get(key).delete(callback);
  };
}

export function get(key, fallback = null) {
  return cache[key] !== undefined && cache[key] !== null ? cache[key] : fallback;
}

export function set(key, value) {
  cache[key] = value;
  idbSet(key, value);
  notifyListeners(key, value);
  return true;
}

// User Profile (height, weight, protein target)
export function getUserProfile() {
  return get(KEYS.USER_PROFILE, {
    heightFt: 5,
    heightIn: 11,
    weight: 78,
    proteinGoal: 156,
    calorieGoal: 2200,
    carbGoal: 220,
    fatGoal: 60,
  });
}

export function saveUserProfile(profile) {
  return set(KEYS.USER_PROFILE, profile);
}

// Meal Schedule (user-set times for each meal)
export function getMealSchedule() {
  return get(KEYS.MEAL_SCHEDULE, null); // null = use defaults
}

export function saveMealSchedule(schedule) {
  return set(KEYS.MEAL_SCHEDULE, schedule);
}

// Notification preferences
export function getNotificationPrefs() {
  return get(KEYS.NOTIFICATIONS, {
    meals: true,
    workout: true,
    water: true,
    permission: 'default', // 'granted' | 'denied' | 'default'
    lastFiredMeals: {}, // { mealId: 'YYYY-MM-DD' } to avoid repeat fires
  });
}

export function saveNotificationPrefs(prefs) {
  return set(KEYS.NOTIFICATIONS, prefs);
}

// Calendar data (keyed by date string YYYY-MM-DD)
export function getCalendarData() {
  return get(KEYS.CALENDAR, {});
}

export function setCalendarDay(dateStr, data) {
  const cal = getCalendarData();
  cal[dateStr] = { ...(cal[dateStr] || {}), ...data };
  return set(KEYS.CALENDAR, cal);
}

// Workout history
export function getWorkoutHistory() {
  return get(KEYS.WORKOUTS, {});
}

export function saveWorkout(dateStr, workoutData) {
  const history = getWorkoutHistory();
  history[dateStr] = workoutData;
  return set(KEYS.WORKOUTS, history);
}

// Diet logs
export function getDietLogs() {
  return get(KEYS.DIET, {});
}

export function saveDietLog(dateStr, dietData) {
  const logs = getDietLogs();
  logs[dateStr] = dietData;
  return set(KEYS.DIET, logs);
}

// Body metrics history
export function getMetricsHistory() {
  return get(KEYS.METRICS, []);
}

export function saveMetrics(entry) {
  const history = getMetricsHistory();
  const idx = history.findIndex(h => h.date === entry.date);
  if (idx >= 0) {
    history[idx] = entry;
  } else {
    history.push(entry);
  }
  history.sort((a, b) => a.date.localeCompare(b.date));
  return set(KEYS.METRICS, history);
}

// Progress photos
export function getPhotos() {
  return get(KEYS.PHOTOS, []);
}

export function savePhoto(photoEntry) {
  const photos = getPhotos();
  photos.push(photoEntry);
  return set(KEYS.PHOTOS, photos);
}

export function deletePhoto(id) {
  const photos = getPhotos().filter(p => p.id !== id);
  return set(KEYS.PHOTOS, photos);
}

// Get storage usage
export function getStorageUsage() {
  let totalBytes = 0;
  for (const key in cache) {
    if (Object.hasOwn(cache, key)) {
      totalBytes += JSON.stringify(cache[key]).length * 2; // approximation
    }
  }
  const usedMB = (totalBytes / (1024 * 1024)).toFixed(2);
  const maxMB = 1000; // Increased to 1GB visually
  
  return {
    usedMB,
    maxMB,
    percentage: Math.min(100, (parseFloat(usedMB) / maxMB) * 100),
  };
}

// Food log (keyed by date)
export function getFoodLog() {
  return get(KEYS.FOOD_LOG, {});
}

export function saveFoodLog(dateStr, logData) {
  const logs = getFoodLog();
  logs[dateStr] = logData;
  return set(KEYS.FOOD_LOG, logs);
}

// Chat history
export function getChatHistory() {
  return get(KEYS.CHAT_HISTORY, []);
}

export function saveChatHistory(messages) {
  // Keep last 100 messages
  const trimmed = messages.slice(-100);
  return set(KEYS.CHAT_HISTORY, trimmed);
}

// Grocery list
export function getGroceryList() {
  return get(KEYS.GROCERY_LIST, { items: [], lastGenerated: null });
}

export function saveGroceryList(list) {
  return set(KEYS.GROCERY_LIST, list);
}

// Reset all data
export function resetAllData() {
  Object.values(KEYS).forEach(key => {
    delete cache[key];
    idbRemove(key);
    notifyListeners(key, null);
  });
}

export { KEYS };

