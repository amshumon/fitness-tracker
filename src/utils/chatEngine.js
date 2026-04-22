// ============================
// Rule-Based AI Chat Engine
// No external API — all logic is local
// ============================

import { RECIPES, searchRecipes, findByIngredients, getHighProteinRecipes, getLowCalorieRecipes } from '../data/recipes';

/**
 * Process a user message and return an AI response
 * @param {string} message - User's chat message
 * @returns {{ text: string, recipes?: Array, type: string }}
 */
export function processMessage(message) {
  const msg = message.toLowerCase().trim();

  // Detect intent
  const intent = detectIntent(msg);

  switch (intent.type) {
    case 'ingredient_search':
      return handleIngredientSearch(intent.ingredients);
    case 'recipe_request':
      return handleRecipeRequest(intent.keyword);
    case 'high_protein':
      return handleHighProtein();
    case 'fat_loss':
      return handleFatLoss();
    case 'meal_plan':
      return handleMealPlan();
    case 'breakfast_suggestion':
      return handleMealTime('breakfast');
    case 'lunch_suggestion':
      return handleMealTime('lunch');
    case 'dinner_suggestion':
      return handleMealTime('dinner');
    case 'snack_suggestion':
      return handleSnack();
    case 'macro_query':
      return handleMacroQuery(intent.keyword);
    case 'what_to_eat':
      return handleWhatToEat();
    case 'greeting':
      return handleGreeting();
    case 'thanks':
      return { text: "You're welcome! Keep crushing your goals! 💪🔥", type: 'text' };
    default:
      return handleDefault(msg);
  }
}

/**
 * Detect the intent from a message
 */
function detectIntent(msg) {
  // Ingredient search: "I have chicken, eggs, onion"
  const haveMatch = msg.match(/(?:i have|i got|i've got|available|at home|using|with)\s+(.+)/i);
  if (haveMatch) {
    const ingredients = haveMatch[1].split(/[,&+]|\sand\s/).map(s => s.trim()).filter(Boolean);
    if (ingredients.length > 0) return { type: 'ingredient_search', ingredients };
  }

  // Recipe request with specific ingredient
  const recipeMatch = msg.match(/(?:recipe|make|cook|prepare)\s+(?:with|for|using)?\s*(.+)/i);
  if (recipeMatch && !msg.includes('plan')) {
    return { type: 'recipe_request', keyword: recipeMatch[1].trim() };
  }

  // High protein
  if (msg.includes('high protein') || msg.includes('protein rich') || msg.includes('most protein') || msg.includes('max protein')) {
    return { type: 'high_protein' };
  }

  // Fat loss
  if (msg.includes('fat loss') || msg.includes('lose weight') || msg.includes('low calorie') || msg.includes('cutting') || msg.includes('lean')) {
    return { type: 'fat_loss' };
  }

  // Meal plan
  if (msg.includes('meal plan') || msg.includes('diet plan') || msg.includes('day plan') || msg.includes('full day')) {
    return { type: 'meal_plan' };
  }

  // Meal time specific
  if (msg.includes('breakfast') || msg.includes('morning meal')) return { type: 'breakfast_suggestion' };
  if (msg.includes('lunch') || msg.includes('afternoon')) return { type: 'lunch_suggestion' };
  if (msg.includes('dinner') || msg.includes('evening meal') || msg.includes('night')) return { type: 'dinner_suggestion' };
  if (msg.includes('snack') || msg.includes('pre workout') || msg.includes('post workout')) return { type: 'snack_suggestion' };

  // Macro query
  const macroMatch = msg.match(/(?:how much|calories|protein|carbs|fats|macros|nutrition)\s*(?:in|for|of)?\s*(.+)/i);
  if (macroMatch) {
    return { type: 'macro_query', keyword: macroMatch[1].trim() };
  }

  // What to eat
  if (msg.includes('what should') || msg.includes('what to eat') || msg.includes('what can i') || msg.includes('suggest') || msg.includes('recommend')) {
    return { type: 'what_to_eat' };
  }

  // Greeting
  if (/^(hi|hello|hey|sup|yo|good morning|good evening)/i.test(msg)) {
    return { type: 'greeting' };
  }

  // Thanks
  if (/^(thanks|thank you|thx|ty|great|awesome|perfect)/i.test(msg)) {
    return { type: 'thanks' };
  }

  // Specific recipe or ingredient mention
  const found = searchRecipes(msg);
  if (found.length > 0 && found.length < RECIPES.length) {
    return { type: 'recipe_request', keyword: msg };
  }

  return { type: 'unknown' };
}

// ============================
// Intent Handlers
// ============================

function handleIngredientSearch(ingredients) {
  const results = findByIngredients(ingredients);
  if (results.length === 0) {
    return {
      text: `Hmm, I couldn't find recipes matching "${ingredients.join(', ')}". Try different ingredients!`,
      type: 'text',
    };
  }
  const top = results.slice(0, 3);
  return {
    text: `Found ${results.length} recipe${results.length > 1 ? 's' : ''} using **${ingredients.join(', ')}**! Here are the best options (sorted by protein):`,
    recipes: top,
    type: 'recipes',
  };
}

function handleRecipeRequest(keyword) {
  const results = searchRecipes(keyword);
  if (results.length === 0) {
    return {
      text: `I don't have a recipe for "${keyword}" yet, but I have ${RECIPES.length} other recipes! Try searching for chicken, eggs, or oats.`,
      type: 'text',
    };
  }
  return {
    text: `Here's what I found for "${keyword}":`,
    recipes: results.slice(0, 3),
    type: 'recipes',
  };
}

function handleHighProtein() {
  const recipes = getHighProteinRecipes(3);
  return {
    text: "Here are the **highest protein** recipes per serving 💪:",
    recipes,
    type: 'recipes',
  };
}

function handleFatLoss() {
  const recipes = getLowCalorieRecipes(3);
  return {
    text: "Best **low-calorie** options for fat loss 🔥:",
    recipes,
    type: 'recipes',
  };
}

function handleMealPlan() {
  const breakfast = RECIPES.find(r => r.id === 'protein-oats');
  const lunch = RECIPES.find(r => r.id === 'chicken-rice-bowl');
  const snack = RECIPES.find(r => r.id === 'greek-yogurt-bowl');
  const dinner = RECIPES.find(r => r.id === 'grilled-chicken');
  const side = RECIPES.find(r => r.id === 'stir-fry-veggies');

  const totalCal = [breakfast, lunch, snack, dinner, side].reduce((s, r) => s + (r?.calories || 0), 0);
  const totalPro = [breakfast, lunch, snack, dinner, side].reduce((s, r) => s + (r?.protein || 0), 0);

  return {
    text: `Here's your **full day meal plan** for fat loss + muscle building:\n\n` +
      `🌅 **Breakfast**: ${breakfast.name} (${breakfast.calories} cal, ${breakfast.protein}g protein)\n` +
      `🍗 **Lunch**: ${lunch.name} (${lunch.calories} cal, ${lunch.protein}g protein)\n` +
      `🥛 **Snack**: ${snack.name} (${snack.calories} cal, ${snack.protein}g protein)\n` +
      `🥩 **Dinner**: ${dinner.name} + ${side.name} (${dinner.calories + side.calories} cal, ${dinner.protein + side.protein}g protein)\n\n` +
      `📊 **Daily Total**: ~${totalCal} cal | ${totalPro}g protein\n\n` +
      `This hits your protein target while staying under 2200 cal!`,
    recipes: [breakfast, lunch, dinner],
    type: 'meal_plan',
  };
}

function handleMealTime(time) {
  const suggestions = {
    breakfast: ['protein-oats', 'masala-omelette', 'boiled-eggs', 'greek-yogurt-bowl'],
    lunch: ['chicken-rice-bowl', 'chicken-masala', 'chicken-stir-fry', 'lemon-chicken'],
    dinner: ['grilled-chicken', 'pepper-chicken', 'tandoori-chicken', 'chicken-curry'],
  };
  const ids = suggestions[time] || suggestions.lunch;
  const recipes = ids.map(id => RECIPES.find(r => r.id === id)).filter(Boolean).slice(0, 3);

  return {
    text: `Here are great **${time}** options 🍽️:`,
    recipes,
    type: 'recipes',
  };
}

function handleSnack() {
  const recipes = RECIPES.filter(r =>
    r.tags.includes('quick') && r.calories < 300
  ).sort((a, b) => b.protein - a.protein).slice(0, 3);

  return {
    text: "Quick high-protein **snack** options ⚡:",
    recipes,
    type: 'recipes',
  };
}

function handleMacroQuery(keyword) {
  const results = searchRecipes(keyword);
  if (results.length > 0) {
    const r = results[0];
    return {
      text: `📊 **${r.name}** nutrition (per serving):\n\n` +
        `🔥 Calories: **${r.calories}**\n` +
        `🥩 Protein: **${r.protein}g**\n` +
        `🍚 Carbs: **${r.carbs}g**\n` +
        `🧈 Fats: **${r.fats}g**\n` +
        `⏱️ Cook time: ${r.cookTime}`,
      recipes: [r],
      type: 'macro',
    };
  }
  return {
    text: `I don't have nutrition info for "${keyword}". Try asking about a specific recipe like chicken or omelette!`,
    type: 'text',
  };
}

function handleWhatToEat() {
  // Pick 3 random high-protein recipes
  const shuffled = [...RECIPES].sort(() => Math.random() - 0.5);
  const picks = shuffled.filter(r => r.protein >= 15).slice(0, 3);

  return {
    text: "Here are some great options for you today 🍽️:",
    recipes: picks,
    type: 'recipes',
  };
}

function handleGreeting() {
  const hour = new Date().getHours();
  let greeting = 'Hey';
  if (hour < 12) greeting = 'Good morning';
  else if (hour < 17) greeting = 'Good afternoon';
  else greeting = 'Good evening';

  return {
    text: `${greeting}! 👋 I'm your FitTrack AI assistant. I can help you with:\n\n` +
      `🍗 **Recipe suggestions** — "recipe with chicken"\n` +
      `🥘 **Ingredient matching** — "I have chicken, eggs, onion"\n` +
      `💪 **High protein meals** — "high protein dinner"\n` +
      `📋 **Meal plans** — "meal plan for fat loss"\n` +
      `📊 **Nutrition info** — "calories in omelette"\n\n` +
      `What would you like to know?`,
    type: 'text',
  };
}

function handleDefault(msg) {
  // Try to find any recipe match as last resort
  const results = searchRecipes(msg);
  if (results.length > 0 && results.length < RECIPES.length) {
    return {
      text: `I found some recipes related to your query:`,
      recipes: results.slice(0, 3),
      type: 'recipes',
    };
  }

  return {
    text: "I'm not sure about that, but I can help with:\n\n" +
      "🍗 **Recipes** — ask for any recipe\n" +
      "🥘 **Ingredients** — \"I have chicken and eggs\"\n" +
      "💪 **High protein** meals\n" +
      "📋 **Meal plans**\n" +
      "📊 **Nutrition info**\n\n" +
      "Try asking something like \"give me a high protein dinner\" or \"recipe with chicken\"!",
    type: 'text',
  };
}

// Quick suggestion chips for the chat UI
export const QUICK_SUGGESTIONS = [
  "What should I eat today?",
  "High protein dinner",
  "Meal plan for fat loss",
  "I have chicken and eggs",
  "Recipe with chicken",
  "Low calorie options",
  "Breakfast ideas",
  "Calories in omelette",
];
