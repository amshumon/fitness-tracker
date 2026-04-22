// ============================
// Workout & Diet Data — Personalized
// ============================

export const WORKOUT_SPLITS = [
  {
    id: 'chest-triceps',
    name: 'Chest + Triceps',
    icon: '💪',
    day: 'Day 1',
    exercises: [
      { id: 'bench-press', name: 'Bench Press', defaultSets: 4, defaultReps: 10 },
      { id: 'incline-db', name: 'Incline Dumbbell Press', defaultSets: 3, defaultReps: 12 },
      { id: 'cable-fly', name: 'Cable Flyes', defaultSets: 3, defaultReps: 15 },
      { id: 'push-ups', name: 'Push Ups', defaultSets: 3, defaultReps: 20 },
      { id: 'tricep-pushdown', name: 'Tricep Pushdown', defaultSets: 3, defaultReps: 12 },
      { id: 'overhead-extension', name: 'Overhead Extension', defaultSets: 3, defaultReps: 12 },
      { id: 'dips', name: 'Dips', defaultSets: 3, defaultReps: 10 },
    ],
  },
  {
    id: 'back-biceps',
    name: 'Back + Biceps',
    icon: '🏋️',
    day: 'Day 2',
    exercises: [
      { id: 'pull-ups', name: 'Pull Ups', defaultSets: 4, defaultReps: 8 },
      { id: 'barbell-row', name: 'Barbell Row', defaultSets: 4, defaultReps: 10 },
      { id: 'lat-pulldown', name: 'Lat Pulldown', defaultSets: 3, defaultReps: 12 },
      { id: 'cable-row', name: 'Seated Cable Row', defaultSets: 3, defaultReps: 12 },
      { id: 'face-pulls', name: 'Face Pulls', defaultSets: 3, defaultReps: 15 },
      { id: 'barbell-curl', name: 'Barbell Curl', defaultSets: 3, defaultReps: 12 },
      { id: 'hammer-curl', name: 'Hammer Curl', defaultSets: 3, defaultReps: 12 },
    ],
  },
  {
    id: 'shoulders',
    name: 'Shoulders',
    icon: '🎯',
    day: 'Day 3',
    exercises: [
      { id: 'overhead-press', name: 'Overhead Press', defaultSets: 4, defaultReps: 10 },
      { id: 'lateral-raise', name: 'Lateral Raise', defaultSets: 4, defaultReps: 15 },
      { id: 'front-raise', name: 'Front Raise', defaultSets: 3, defaultReps: 12 },
      { id: 'rear-delt-fly', name: 'Rear Delt Fly', defaultSets: 3, defaultReps: 15 },
      { id: 'shrugs', name: 'Shrugs', defaultSets: 4, defaultReps: 12 },
      { id: 'upright-row', name: 'Upright Row', defaultSets: 3, defaultReps: 12 },
    ],
  },
  {
    id: 'legs',
    name: 'Legs',
    icon: '🦵',
    day: 'Day 4',
    exercises: [
      { id: 'squats', name: 'Squats', defaultSets: 4, defaultReps: 10 },
      { id: 'leg-press', name: 'Leg Press', defaultSets: 4, defaultReps: 12 },
      { id: 'romanian-dl', name: 'Romanian Deadlift', defaultSets: 3, defaultReps: 10 },
      { id: 'leg-extension', name: 'Leg Extension', defaultSets: 3, defaultReps: 15 },
      { id: 'leg-curl', name: 'Leg Curl', defaultSets: 3, defaultReps: 15 },
      { id: 'calf-raise', name: 'Calf Raise', defaultSets: 4, defaultReps: 20 },
      { id: 'lunges', name: 'Walking Lunges', defaultSets: 3, defaultReps: 12 },
    ],
  },
];

// ============================
// Personalized Meals with Exact Portions
// ============================
export const MEALS = [
  {
    id: 'breakfast',
    name: 'Breakfast',
    icon: '🍳',
    defaultTime: '08:00',
    portions: [
      { name: 'Whole Eggs', quantity: 4, unit: 'eggs', protein: 24 },
      { name: 'Egg Whites', quantity: 2, unit: 'whites', protein: 8 },
    ],
    get protein() { return this.portions.reduce((sum, p) => sum + p.protein, 0); },
    get description() { return this.portions.map(p => `${p.quantity} ${p.name}`).join(' + '); },
  },
  {
    id: 'lunch',
    name: 'Lunch',
    icon: '🍗',
    defaultTime: '13:00',
    portions: [
      { name: 'Chicken Breast', quantity: 200, unit: 'g', protein: 46 },
      { name: 'Rice / Roti', quantity: 1, unit: 'serving', protein: 4 },
      { name: 'Vegetables', quantity: 1, unit: 'bowl', protein: 2 },
    ],
    get protein() { return this.portions.reduce((sum, p) => sum + p.protein, 0); },
    get description() { return '200g chicken + rice/roti + veggies'; },
  },
  {
    id: 'pre-workout',
    name: 'Pre-Workout',
    icon: '🍌',
    defaultTime: '16:00',
    portions: [
      { name: 'Banana', quantity: 1, unit: 'pc', protein: 1 },
      { name: 'Coffee', quantity: 1, unit: 'cup', protein: 0 },
    ],
    get protein() { return this.portions.reduce((sum, p) => sum + p.protein, 0); },
    get description() { return 'Banana + coffee'; },
  },
  {
    id: 'post-workout',
    name: 'Post-Workout',
    icon: '🥤',
    defaultTime: '18:00',
    portions: [
      { name: 'Whey Protein', quantity: 1, unit: 'scoop', protein: 25 },
      { name: 'Egg Whites', quantity: 3, unit: 'whites', protein: 12 },
    ],
    get protein() { return this.portions.reduce((sum, p) => sum + p.protein, 0); },
    get description() { return 'Whey protein + egg whites'; },
  },
  {
    id: 'dinner',
    name: 'Dinner',
    icon: '🥩',
    defaultTime: '20:30',
    portions: [
      { name: 'Chicken / Fish', quantity: 200, unit: 'g', protein: 44 },
      { name: 'Vegetables', quantity: 1, unit: 'bowl', protein: 3 },
    ],
    get protein() { return this.portions.reduce((sum, p) => sum + p.protein, 0); },
    get description() { return '200g chicken/fish + vegetables'; },
  },
];

// Calculate total protein from default meals
export const DEFAULT_PROTEIN_GOAL = MEALS.reduce((sum, m) => sum + m.protein, 0); // ~169g
export const WATER_GOAL = 5; // liters

/**
 * Calculate protein goal from user weight
 * @param {number} weightKg - body weight in kg
 * @returns {number} recommended daily protein in grams
 */
export function calculateProteinGoal(weightKg) {
  if (!weightKg || weightKg <= 0) return DEFAULT_PROTEIN_GOAL;
  return Math.round(weightKg * 2); // 2g per kg body weight
}

export const DEFAULT_MEAL_SCHEDULE = {
  breakfast: '08:00',
  lunch: '13:00',
  'pre-workout': '16:00',
  'post-workout': '18:00',
  dinner: '20:30',
};

export const MOOD_OPTIONS = [
  { value: 'amazing', label: '🔥 Amazing', color: '#22c55e' },
  { value: 'good', label: '😊 Good', color: '#a855f7' },
  { value: 'okay', label: '😐 Okay', color: '#eab308' },
  { value: 'tired', label: '😴 Tired', color: '#f97316' },
  { value: 'bad', label: '😞 Bad', color: '#ef4444' },
];

export const ENERGY_LEVELS = [
  { value: 5, label: 'Peak', color: '#22c55e' },
  { value: 4, label: 'High', color: '#a855f7' },
  { value: 3, label: 'Medium', color: '#eab308' },
  { value: 2, label: 'Low', color: '#f97316' },
  { value: 1, label: 'Exhausted', color: '#ef4444' },
];

export const BODY_METRICS = [
  { id: 'weight', name: 'Weight', unit: 'kg', icon: '⚖️' },
  { id: 'chest', name: 'Chest', unit: 'in', icon: '📏' },
  { id: 'waist', name: 'Waist', unit: 'in', icon: '📏' },
  { id: 'arms', name: 'Arms', unit: 'in', icon: '💪' },
  { id: 'bodyFat', name: 'Body Fat', unit: '%', icon: '📊' },
];
