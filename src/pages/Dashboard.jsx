import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useLocalStorage } from '../hooks/useLocalStorage';
import GlassCard from '../components/GlassCard';
import ProgressRing from '../components/ProgressRing';
import MacroBar from '../components/MacroBar';
import { getToday, getGreeting, getLiveTime, getDisplayDate, calculateStreak, formatDate, formatTime, minutesUntil, formatMinutes } from '../utils/dates';
import { MEALS, WATER_GOAL, DEFAULT_MEAL_SCHEDULE } from '../utils/workoutData';
import { getUserProfile, getMealSchedule } from '../utils/storage';
import { getDailyRecommendation, getRandomRecipe } from '../data/recipes';

export default function Dashboard() {
  const navigate = useNavigate();
  const [calendarData] = useLocalStorage('ft_calendar', {});
  const [dietLogs] = useLocalStorage('ft_diet', {});
  const [workoutHistory] = useLocalStorage('ft_workouts', {});
  const [foodLog, setFoodLog] = useLocalStorage('ft_food_log', {});
  const [liveTime, setLiveTime] = useState(getLiveTime());
  const [manualSuggestion, setManualSuggestion] = useState(null);

  const today = getToday();
  const greeting = getGreeting();
  const displayDate = getDisplayDate();
  const streak = calculateStreak(calendarData);
  const todayCalendar = calendarData[today] || {};
  const todayDiet = dietLogs[today] || {};
  const todayWorkout = workoutHistory[today] || {};
  const userProfile = getUserProfile();
  const proteinGoal = userProfile.proteinGoal || 156;
  const calorieGoal = userProfile.calorieGoal || 2200;
  const todayFoodLog = foodLog[today] || { totals: { calories: 0, protein: 0, carbs: 0, fats: 0 } };
  const caloriesConsumed = todayFoodLog.totals?.calories || 0;
  const foodProtein = todayFoodLog.totals?.protein || 0;

  // Live clock — updates every second
  useEffect(() => {
    const timer = setInterval(() => setLiveTime(getLiveTime()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Today's diet progress
  const mealsCompleted = Object.values(todayDiet.meals || {}).filter(Boolean).length;
  const totalMeals = 5;
  const proteinConsumed = todayDiet.protein || 0;
  const waterConsumed = todayDiet.water || 0;

  // Workout progress
  const workoutDone = todayCalendar.workoutDone || false;
  const exercisesDone = todayWorkout.exerciseData
    ? Object.values(todayWorkout.exerciseData).filter(e => e.done).length
    : 0;
  const totalExercises = todayWorkout.totalExercises || 7;

  // Weekly workout count
  const weekWorkouts = useMemo(() => {
    let count = 0;
    const now = new Date();
    for (let i = 0; i < 7; i++) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const key = formatDate(d);
      if (calendarData[key]?.workoutDone) count++;
    }
    return count;
  }, [calendarData]);

  // Next meal calculation
  const nextMeal = useMemo(() => {
    const schedule = getMealSchedule() || DEFAULT_MEAL_SCHEDULE;
    const mealsDone = todayDiet.meals || {};

    for (const meal of MEALS) {
      const time = schedule[meal.id] || meal.defaultTime;
      const mins = minutesUntil(time);
      if (mins > -30 && !mealsDone[meal.id]) {
        return { ...meal, scheduledTime: time, minutesAway: mins };
      }
    }
    return null;
  }, [todayDiet]);

  // Daily Recipe Suggestion
  const suggestedRecipe = useMemo(() => {
    return manualSuggestion || getDailyRecommendation(today);
  }, [manualSuggestion, today]);

  const handleShuffleRecipe = () => {
    setManualSuggestion(getRandomRecipe(suggestedRecipe.id));
  };

  const logSuggestedMeal = () => {
    if (!suggestedRecipe) return;
    const todayLog = foodLog[today] || { entries: [], totals: { calories: 0, protein: 0, carbs: 0, fats: 0 } };
    const entry = {
      id: Date.now().toString(),
      recipeId: suggestedRecipe.id,
      name: suggestedRecipe.name,
      icon: suggestedRecipe.icon,
      portion: 1,
      calories: suggestedRecipe.calories,
      protein: suggestedRecipe.protein,
      carbs: suggestedRecipe.carbs,
      fats: suggestedRecipe.fats,
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
    };
    todayLog.entries = [...(todayLog.entries || []), entry];
    todayLog.totals = {
      calories: todayLog.entries.reduce((s, e) => s + e.calories, 0),
      protein: todayLog.entries.reduce((s, e) => s + e.protein, 0),
      carbs: todayLog.entries.reduce((s, e) => s + e.carbs, 0),
      fats: todayLog.entries.reduce((s, e) => s + e.fats, 0),
    };
    setFoodLog(prev => ({ ...prev, [today]: todayLog }));
    // Optional: show some feedback toast if we had the context, but state update is enough
  };

  return (
    <div className="flex-1 px-4 pt-2 pb-nav space-y-4">
      {/* Header — Live Clock + Greeting */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-text-primary">{greeting} 💪</h1>
            <p className="text-sm text-text-secondary mt-0.5">{displayDate}</p>
          </div>
          <div className="text-right">
            <div className="text-lg font-bold text-purple-400 tabular-nums">{liveTime}</div>
            <div className="flex items-center gap-1 justify-end">
              <span className="text-sm">🔥</span>
              <span className="text-sm font-bold text-purple-400">{streak}</span>
              <span className="text-[10px] text-text-muted">streak</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Today's Progress Rings */}
      <GlassCard delay={0.05}>
        <h2 className="text-sm font-semibold text-text-secondary mb-4">Today's Progress</h2>
        <div className="flex justify-around">
          {/* Workout Ring */}
          <div className="flex flex-col items-center gap-2">
            <ProgressRing
              progress={workoutDone ? 100 : (exercisesDone / totalExercises) * 100}
              size={72}
              strokeWidth={5}
              color={workoutDone ? '#22c55e' : '#a855f7'}
            >
              <span className="text-lg">{workoutDone ? '✅' : '🏋️'}</span>
            </ProgressRing>
            <span className="text-[11px] text-text-muted font-medium">Workout</span>
          </div>

          {/* Diet Ring */}
          <div className="flex flex-col items-center gap-2">
            <ProgressRing
              progress={(mealsCompleted / totalMeals) * 100}
              size={72}
              strokeWidth={5}
              color={mealsCompleted === totalMeals ? '#22c55e' : '#a855f7'}
            >
              <span className="text-sm font-bold text-text-primary">{mealsCompleted}/{totalMeals}</span>
            </ProgressRing>
            <span className="text-[11px] text-text-muted font-medium">Diet</span>
          </div>

          {/* Water Ring */}
          <div className="flex flex-col items-center gap-2">
            <ProgressRing
              progress={(waterConsumed / WATER_GOAL) * 100}
              size={72}
              strokeWidth={5}
              color={waterConsumed >= WATER_GOAL ? '#22c55e' : '#3b82f6'}
              bgColor="rgba(59, 130, 246, 0.15)"
            >
              <span className="text-sm font-bold text-text-primary">{waterConsumed}L</span>
            </ProgressRing>
            <span className="text-[11px] text-text-muted font-medium">Water</span>
          </div>

          {/* Protein Ring */}
          <div className="flex flex-col items-center gap-2">
            <ProgressRing
              progress={(proteinConsumed / proteinGoal) * 100}
              size={72}
              strokeWidth={5}
              color={proteinConsumed >= proteinGoal ? '#22c55e' : '#eab308'}
              bgColor="rgba(234, 179, 8, 0.15)"
            >
              <span className="text-[11px] font-bold text-text-primary">{proteinConsumed}g</span>
            </ProgressRing>
            <span className="text-[11px] text-text-muted font-medium">Protein</span>
          </div>
        </div>
      </GlassCard>

      {/* Next Meal Card */}
      {nextMeal && (
        <GlassCard delay={0.1} className="gradient-purple-soft">
          <div className="flex items-center gap-4">
            <span className="text-3xl">{nextMeal.icon}</span>
            <div className="flex-1">
              <p className="text-xs text-text-muted font-medium">Next Meal</p>
              <p className="text-base font-bold text-text-primary">{nextMeal.name}</p>
              <p className="text-xs text-text-secondary mt-0.5">{nextMeal.description}</p>
            </div>
            <div className="text-right">
              <p className="text-sm font-bold text-purple-400">{formatTime(nextMeal.scheduledTime)}</p>
              <p className="text-xs text-text-muted">{formatMinutes(nextMeal.minutesAway)}</p>
            </div>
          </div>
        </GlassCard>
      )}

      {/* Daily Recipe Suggestion */}
      {suggestedRecipe && (
        <GlassCard delay={0.12}>
          <div className="flex justify-between items-center mb-3">
            <h2 className="text-sm font-semibold text-text-secondary">Meal Idea</h2>
            <button onClick={handleShuffleRecipe} className="text-[10px] bg-bg-elevated text-purple-400 px-2 py-1 rounded-md font-medium active:scale-95 transition-transform flex items-center gap-1">
              <span>🎲</span> Switch
            </button>
          </div>
          <div className="flex items-center gap-3 mb-3">
            <span className="text-3xl flex-shrink-0">{suggestedRecipe.icon}</span>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-text-primary">{suggestedRecipe.name}</p>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-[10px] text-text-muted">{suggestedRecipe.calories} cal</span>
                <span className="text-[10px] text-text-muted">•</span>
                <span className="text-[10px] text-purple-400 font-medium">{suggestedRecipe.protein}g protein</span>
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => navigate('/recipes')}
              className="flex-1 py-2 rounded-xl bg-bg-elevated text-text-secondary text-xs font-semibold active:scale-[0.98] transition-transform"
            >
              View Recipe
            </button>
            <button
              onClick={logSuggestedMeal}
              className="flex-1 py-2 rounded-xl gradient-purple text-white text-xs font-semibold active:scale-[0.98] transition-transform"
            >
              + Log Meal
            </button>
          </div>
        </GlassCard>
      )}

      {/* Calorie & Macro Summary */}
      <GlassCard delay={0.1}>
        <h2 className="text-sm font-semibold text-text-secondary mb-3">Today's Nutrition</h2>
        <div className="flex items-center gap-4">
          <ProgressRing
            progress={Math.min(100, (caloriesConsumed / calorieGoal) * 100)}
            size={72}
            strokeWidth={5}
            color={caloriesConsumed >= calorieGoal ? '#ef4444' : '#a855f7'}
          >
            <div className="text-center">
              <div className="text-xs font-bold text-text-primary">{caloriesConsumed}</div>
              <div className="text-[8px] text-text-muted">cal</div>
            </div>
          </ProgressRing>
          <div className="flex-1 space-y-2">
            <MacroBar label="Protein" current={foodProtein} goal={proteinGoal} color="#a855f7" icon="🥩" />
            <MacroBar label="Calories" current={caloriesConsumed} goal={calorieGoal} color="#ef4444" unit="" icon="🔥" />
          </div>
        </div>
      </GlassCard>

      {/* Quick Actions */}
      <div className="grid grid-cols-3 gap-3">
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate('/chat')}
          className="glass rounded-xl p-3 flex flex-col items-center gap-1.5"
        >
          <span className="text-xl">🤖</span>
          <span className="text-[10px] text-text-secondary font-medium">AI Chat</span>
        </motion.button>
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate('/recipes')}
          className="glass rounded-xl p-3 flex flex-col items-center gap-1.5"
        >
          <span className="text-xl">📖</span>
          <span className="text-[10px] text-text-secondary font-medium">Recipes</span>
        </motion.button>
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate('/food-log')}
          className="glass rounded-xl p-3 flex flex-col items-center gap-1.5"
        >
          <span className="text-xl">📝</span>
          <span className="text-[10px] text-text-secondary font-medium">Food Log</span>
        </motion.button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-3">
        <GlassCard delay={0.15} className="text-center">
          <div className="text-2xl mb-1">🏆</div>
          <div className="text-xl font-bold text-purple-400">{weekWorkouts}/7</div>
          <div className="text-[11px] text-text-muted mt-1">This Week</div>
        </GlassCard>
        <GlassCard delay={0.2} className="text-center">
          <div className="text-2xl mb-1">🔥</div>
          <div className="text-xl font-bold text-green-400">{streak}</div>
          <div className="text-[11px] text-text-muted mt-1">Day Streak</div>
        </GlassCard>
      </div>

      {/* Motivational Quote */}
      <GlassCard delay={0.3} variant="subtle" className="gradient-purple-soft">
        <p className="text-sm text-text-primary italic text-center leading-relaxed">
          "{getMotivationalQuote()}"
        </p>
      </GlassCard>
    </div>
  );
}

function getMotivationalQuote() {
  const quotes = [
    "The only bad workout is the one that didn't happen.",
    "Your body can stand almost anything. It's your mind you have to convince.",
    "Push harder than yesterday if you want a different tomorrow.",
    "Discipline is doing what needs to be done, even if you don't want to.",
    "The pain you feel today will be the strength you feel tomorrow.",
    "Don't stop when you're tired. Stop when you're done.",
    "Success isn't given. It's earned in the gym, on the track, in the kitchen.",
    "Strive for progress, not perfection.",
    "The only place where success comes before work is in the dictionary.",
    "Wake up with determination. Go to bed with satisfaction.",
  ];
  const dayOfYear = Math.floor((new Date() - new Date(new Date().getFullYear(), 0, 0)) / 86400000);
  return quotes[dayOfYear % quotes.length];
}
