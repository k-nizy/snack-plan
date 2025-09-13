const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const compression = require('compression');
const nodemailer = require('nodemailer');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(compression());
app.use(morgan('combined'));
app.use(cors({
  origin: [
    'http://localhost:3000',
    'http://127.0.0.1:5500',
    'http://localhost:5500',
    'file://'
  ],
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Enhanced Food Database with Weight Gain Focus
const foodDatabase = {
  // High-Calorie Healthy Foods for Weight Gain
  proteins: [
    {
      id: 'chicken_breast',
      name: 'Chicken Breast',
      calories: 165,
      protein: 31,
      carbs: 0,
      fat: 3.6,
      fiber: 0,
      pricePerKg: 3500,
      category: 'protein',
      benefits: ['High protein', 'Low fat', 'Muscle building']
    },
    {
      id: 'eggs',
      name: 'Eggs',
      calories: 155,
      protein: 13,
      carbs: 1.1,
      fat: 11,
      fiber: 0,
      pricePerKg: 2000,
      category: 'protein',
      benefits: ['Complete protein', 'B vitamins', 'Easy to cook']
    },
    {
      id: 'peanut_butter',
      name: 'Peanut Butter',
      calories: 588,
      protein: 25,
      carbs: 20,
      fat: 50,
      fiber: 8,
      pricePerKg: 4500,
      category: 'protein',
      benefits: ['High calories', 'Healthy fats', 'Easy snack']
    },
    {
      id: 'beans',
      name: 'Beans (Red)',
      calories: 127,
      protein: 8.7,
      carbs: 22.8,
      fat: 0.5,
      fiber: 6.4,
      pricePerKg: 1200,
      category: 'protein',
      benefits: ['Plant protein', 'Fiber', 'Iron']
    },
    {
      id: 'fish_tilapia',
      name: 'Tilapia Fish',
      calories: 96,
      protein: 20,
      carbs: 0,
      fat: 1.7,
      fiber: 0,
      pricePerKg: 2800,
      category: 'protein',
      benefits: ['Lean protein', 'Omega-3', 'Easy digest']
    }
  ],
  
  carbohydrates: [
    {
      id: 'rice_brown',
      name: 'Brown Rice',
      calories: 111,
      protein: 2.6,
      carbs: 23,
      fat: 0.9,
      fiber: 1.8,
      pricePerKg: 1500,
      category: 'carb',
      benefits: ['Complex carbs', 'Fiber', 'B vitamins']
    },
    {
      id: 'sweet_potato',
      name: 'Sweet Potato',
      calories: 86,
      protein: 1.6,
      carbs: 20,
      fat: 0.1,
      fiber: 3,
      pricePerKg: 800,
      category: 'carb',
      benefits: ['Beta carotene', 'Complex carbs', 'Antioxidants']
    },
    {
      id: 'plantains',
      name: 'Plantains',
      calories: 122,
      protein: 1.3,
      carbs: 32,
      fat: 0.4,
      fiber: 2.3,
      pricePerKg: 600,
      category: 'carb',
      benefits: ['High calories', 'Potassium', 'Vitamin C']
    },
    {
      id: 'oats',
      name: 'Oats',
      calories: 389,
      protein: 17,
      carbs: 66,
      fat: 7,
      fiber: 11,
      pricePerKg: 2500,
      category: 'carb',
      benefits: ['Slow release energy', 'Fiber', 'Protein']
    }
  ],
  
  healthy_fats: [
    {
      id: 'avocado',
      name: 'Avocado',
      calories: 160,
      protein: 2,
      carbs: 9,
      fat: 15,
      fiber: 7,
      pricePerKg: 3000,
      category: 'fat',
      benefits: ['Monounsaturated fats', 'Fiber', 'Potassium']
    },
    {
      id: 'nuts_mixed',
      name: 'Mixed Nuts',
      calories: 607,
      protein: 20,
      carbs: 21,
      fat: 54,
      fiber: 7,
      pricePerKg: 8000,
      category: 'fat',
      benefits: ['Healthy fats', 'Protein', 'Vitamins']
    },
    {
      id: 'olive_oil',
      name: 'Olive Oil',
      calories: 884,
      protein: 0,
      carbs: 0,
      fat: 100,
      fiber: 0,
      pricePerL: 5000,
      category: 'fat',
      benefits: ['Monounsaturated fats', 'Antioxidants', 'Heart healthy']
    }
  ],
  
  vegetables: [
    {
      id: 'spinach',
      name: 'Spinach',
      calories: 23,
      protein: 2.9,
      carbs: 3.6,
      fat: 0.4,
      fiber: 2.2,
      pricePerKg: 1000,
      category: 'vegetable',
      benefits: ['Iron', 'Folate', 'Vitamin K']
    },
    {
      id: 'carrots',
      name: 'Carrots',
      calories: 41,
      protein: 0.9,
      carbs: 10,
      fat: 0.2,
      fiber: 2.8,
      pricePerKg: 800,
      category: 'vegetable',
      benefits: ['Beta carotene', 'Vitamin A', 'Antioxidants']
    },
    {
      id: 'tomatoes',
      name: 'Tomatoes',
      calories: 18,
      protein: 0.9,
      carbs: 3.9,
      fat: 0.2,
      fiber: 1.2,
      pricePerKg: 1200,
      category: 'vegetable',
      benefits: ['Lycopene', 'Vitamin C', 'Antioxidants']
    }
  ],
  
  fruits: [
    {
      id: 'bananas',
      name: 'Bananas',
      calories: 89,
      protein: 1.1,
      carbs: 23,
      fat: 0.3,
      fiber: 2.6,
      pricePerKg: 1000,
      category: 'fruit',
      benefits: ['Potassium', 'Quick energy', 'B6']
    },
    {
      id: 'mangoes',
      name: 'Mangoes',
      calories: 60,
      protein: 0.8,
      carbs: 15,
      fat: 0.4,
      fiber: 1.6,
      pricePerKg: 1500,
      category: 'fruit',
      benefits: ['Vitamin C', 'Beta carotene', 'Natural sugar']
    }
  ]
};

// Goal Setting System
const goalTypes = {
  weight_gain: {
    name: 'Weight Gain',
    description: 'Healthy weight gain for students',
    calorieMultiplier: 1.2,
    proteinTarget: 1.6, // g per kg body weight
    carbTarget: 4, // g per kg body weight
    fatTarget: 1 // g per kg body weight
  },
  muscle_building: {
    name: 'Muscle Building',
    description: 'Build lean muscle mass',
    calorieMultiplier: 1.3,
    proteinTarget: 2.2,
    carbTarget: 4,
    fatTarget: 1.2
  },
  energy_boost: {
    name: 'Energy Boost',
    description: 'Increase energy for studies',
    calorieMultiplier: 1.1,
    proteinTarget: 1.4,
    carbTarget: 5,
    fatTarget: 0.8
  }
};

// Calculate daily calorie needs
function calculateDailyCalories(weight, height, age, gender, activityLevel, goalType) {
  // BMR calculation (Mifflin-St Jeor Equation)
  let bmr;
  if (gender === 'male') {
    bmr = 10 * weight + 6.25 * height - 5 * age + 5;
  } else {
    bmr = 10 * weight + 6.25 * height - 5 * age - 161;
  }
  
  // Activity multipliers
  const activityMultipliers = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    active: 1.725,
    very_active: 1.9
  };
  
  const tdee = bmr * activityMultipliers[activityLevel];
  const goalCalories = tdee * goalTypes[goalType].calorieMultiplier;
  
  return Math.round(goalCalories);
}

// Generate personalized meal plan
async function generatePersonalizedMealPlan(userProfile) {
  const { weight, height, age, gender, activityLevel, goalType, budget, preferences } = userProfile;
  
  const dailyCalories = calculateDailyCalories(weight, height, age, gender, activityLevel, goalType);
  const goal = goalTypes[goalType];
  
  // Calculate macro targets
  const proteinTarget = Math.round(weight * goal.proteinTarget);
  const carbTarget = Math.round(weight * goal.carbTarget);
  const fatTarget = Math.round(weight * goal.fatTarget);
  
  const weeklyPlan = {
    monday: { meals: {} },
    tuesday: { meals: {} },
    wednesday: { meals: {} },
    thursday: { meals: {} },
    friday: { meals: {} },
    saturday: { meals: {} },
    sunday: { meals: {} }
  };
  
  const days = Object.keys(weeklyPlan);
  let totalCost = 0;
  const shoppingList = {};
  const nutritionSummary = { 
    dailyAverage: { 
      calories: 0, 
      protein: 0, 
      carbs: 0, 
      fat: 0, 
      fiber: 0 
    },
    weeklyTotal: {
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
      fiber: 0
    }
  };
  
  // Generate meals for each day
  for (const day of days) {
    const dayMeals = {};
    let dayCalories = 0;
    let dayProtein = 0;
    let dayCarbs = 0;
    let dayFat = 0;
    let dayFiber = 0;
    
    // Breakfast (25% of daily calories)
    const breakfastCalories = Math.round(dailyCalories * 0.25);
    const breakfast = generateMeal('breakfast', breakfastCalories, goal, preferences);
    dayMeals.breakfast = breakfast;
    dayCalories += breakfast.calories;
    dayProtein += breakfast.protein;
    dayCarbs += breakfast.carbs;
    dayFat += breakfast.fat;
    dayFiber += breakfast.fiber;
    totalCost += breakfast.cost;
    
    // Lunch (35% of daily calories)
    const lunchCalories = Math.round(dailyCalories * 0.35);
    const lunch = generateMeal('lunch', lunchCalories, goal, preferences);
    dayMeals.lunch = lunch;
    dayCalories += lunch.calories;
    dayProtein += lunch.protein;
    dayCarbs += lunch.carbs;
    dayFat += lunch.fat;
    dayFiber += lunch.fiber;
    totalCost += lunch.cost;
    
    // Dinner (30% of daily calories)
    const dinnerCalories = Math.round(dailyCalories * 0.30);
    const dinner = generateMeal('dinner', dinnerCalories, goal, preferences);
    dayMeals.dinner = dinner;
    dayCalories += dinner.calories;
    dayProtein += dinner.protein;
    dayCarbs += dinner.carbs;
    dayFat += dinner.fat;
    dayFiber += dinner.fiber;
    totalCost += dinner.cost;
    
    // Snacks (10% of daily calories)
    const snackCalories = Math.round(dailyCalories * 0.10);
    const snack = generateMeal('snack', snackCalories, goal, preferences);
    dayMeals.snack = snack;
    dayCalories += snack.calories;
    dayProtein += snack.protein;
    dayCarbs += snack.carbs;
    dayFat += snack.fat;
    dayFiber += snack.fiber;
    totalCost += snack.cost;
    
    // Add to shopping list
    addToShoppingList(breakfast, shoppingList);
    addToShoppingList(lunch, shoppingList);
    addToShoppingList(dinner, shoppingList);
    addToShoppingList(snack, shoppingList);
    
    weeklyPlan[day].meals = dayMeals;
    weeklyPlan[day].nutrition = {
      calories: dayCalories,
      protein: dayProtein,
      carbs: dayCarbs,
      fat: dayFat,
      fiber: dayFiber
    };
    
    // Add to weekly totals
    nutritionSummary.weeklyTotal.calories += dayCalories;
    nutritionSummary.weeklyTotal.protein += dayProtein;
    nutritionSummary.weeklyTotal.carbs += dayCarbs;
    nutritionSummary.weeklyTotal.fat += dayFat;
    nutritionSummary.weeklyTotal.fiber += dayFiber;
  }
  
  // Calculate daily averages
  nutritionSummary.dailyAverage = {
    calories: Math.round(nutritionSummary.weeklyTotal.calories / 7),
    protein: Math.round(nutritionSummary.weeklyTotal.protein / 7 * 10) / 10,
    carbs: Math.round(nutritionSummary.weeklyTotal.carbs / 7 * 10) / 10,
    fat: Math.round(nutritionSummary.weeklyTotal.fat / 7 * 10) / 10,
    fiber: Math.round(nutritionSummary.weeklyTotal.fiber / 7 * 10) / 10
  };
  
  const planId = `plan_${Date.now()}`;
  
  return {
    success: true,
    planId,
    userProfile,
    dailyCalories,
    macroTargets: {
      protein: proteinTarget,
      carbs: carbTarget,
      fat: fatTarget
    },
    weeklyCost: totalCost,
    nutritionSummary,
    shoppingList: Object.values(shoppingList),
    weeklyPlan
  };
}

// Generate a single meal
function generateMeal(mealType, targetCalories, goal, preferences) {
  const mealRecipes = {
    breakfast: [
      {
        name: 'Protein Oatmeal',
        ingredients: [
          { name: 'oats', quantity: 0.5, unit: 'cup' },
          { name: 'peanut_butter', quantity: 2, unit: 'tbsp' },
          { name: 'bananas', quantity: 1, unit: 'piece' },
          { name: 'milk', quantity: 1, unit: 'cup' }
        ],
        prepTime: 10,
        difficulty: 'easy'
      },
      {
        name: 'Scrambled Eggs with Avocado',
        ingredients: [
          { name: 'eggs', quantity: 3, unit: 'pieces' },
          { name: 'avocado', quantity: 0.5, unit: 'piece' },
          { name: 'tomatoes', quantity: 1, unit: 'piece' },
          { name: 'olive_oil', quantity: 1, unit: 'tbsp' }
        ],
        prepTime: 15,
        difficulty: 'easy'
      }
    ],
    lunch: [
      {
        name: 'Chicken Rice Bowl',
        ingredients: [
          { name: 'chicken_breast', quantity: 150, unit: 'g' },
          { name: 'rice_brown', quantity: 1, unit: 'cup' },
          { name: 'spinach', quantity: 1, unit: 'cup' },
          { name: 'carrots', quantity: 0.5, unit: 'cup' }
        ],
        prepTime: 25,
        difficulty: 'medium'
      },
      {
        name: 'Beans and Plantains',
        ingredients: [
          { name: 'beans', quantity: 1, unit: 'cup' },
          { name: 'plantains', quantity: 2, unit: 'pieces' },
          { name: 'tomatoes', quantity: 2, unit: 'pieces' },
          { name: 'onions', quantity: 0.5, unit: 'piece' }
        ],
        prepTime: 30,
        difficulty: 'medium'
      }
    ],
    dinner: [
      {
        name: 'Fish with Sweet Potato',
        ingredients: [
          { name: 'fish_tilapia', quantity: 200, unit: 'g' },
          { name: 'sweet_potato', quantity: 2, unit: 'pieces' },
          { name: 'spinach', quantity: 1, unit: 'cup' },
          { name: 'olive_oil', quantity: 1, unit: 'tbsp' }
        ],
        prepTime: 20,
        difficulty: 'easy'
      }
    ],
    snack: [
      {
        name: 'Nut and Fruit Mix',
        ingredients: [
          { name: 'nuts_mixed', quantity: 30, unit: 'g' },
          { name: 'bananas', quantity: 1, unit: 'piece' },
          { name: 'mangoes', quantity: 0.5, unit: 'piece' }
        ],
        prepTime: 5,
        difficulty: 'easy'
      }
    ]
  };
  
  const recipes = mealRecipes[mealType] || mealRecipes.breakfast;
  const selectedRecipe = recipes[Math.floor(Math.random() * recipes.length)];
  
  // Calculate nutrition and cost
  let calories = 0;
  let protein = 0;
  let carbs = 0;
  let fat = 0;
  let fiber = 0;
  let cost = 0;
  
  selectedRecipe.ingredients.forEach(ingredient => {
    const food = findFoodById(ingredient.name);
    if (food) {
      const multiplier = ingredient.quantity / 100; // Convert to 100g portions
      calories += food.calories * multiplier;
      protein += food.protein * multiplier;
      carbs += food.carbs * multiplier;
      fat += food.fat * multiplier;
      fiber += food.fiber * multiplier;
      cost += (food.pricePerKg || food.pricePerL || 0) * (ingredient.quantity / 1000);
    }
  });
  
  return {
    name: selectedRecipe.name,
    ingredients: selectedRecipe.ingredients,
    calories: Math.round(calories),
    protein: Math.round(protein * 10) / 10,
    carbs: Math.round(carbs * 10) / 10,
    fat: Math.round(fat * 10) / 10,
    fiber: Math.round(fiber * 10) / 10,
    cost: Math.round(cost),
    prepTime: selectedRecipe.prepTime,
    difficulty: selectedRecipe.difficulty
  };
}

// Find food by ID
function findFoodById(id) {
  for (const category of Object.values(foodDatabase)) {
    const food = category.find(item => item.id === id);
    if (food) return food;
  }
  return null;
}

// Add to shopping list
function addToShoppingList(meal, shoppingList) {
  meal.ingredients.forEach(ingredient => {
    const key = ingredient.name;
    if (shoppingList[key]) {
      shoppingList[key].quantity += ingredient.quantity;
    } else {
      const food = findFoodById(ingredient.name);
      if (food) {
        shoppingList[key] = {
          id: key,
          name: food.name,
          quantity: ingredient.quantity,
          unit: ingredient.unit,
          unitPrice: food.pricePerKg || food.pricePerL || 0,
          totalPrice: 0,
          category: food.category
        };
      }
    }
  });
}

// Email functionality
async function sendEmailNotification(email, mealPlan) {
  try {
    const transporter = nodemailer.createTransporter({
      service: 'gmail',
      auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_APP_PASSWORD
      }
    });

    const htmlContent = createEmailHTML(mealPlan);
    
    const mailOptions = {
      from: process.env.GMAIL_USER,
      to: email,
      subject: `🍽️ Your Personalized Meal Plan - ${mealPlan.planId}`,
      text: createEmailText(mealPlan),
      html: htmlContent
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email sent successfully:', info.messageId);
    
    return { 
      success: true, 
      message: 'Meal plan sent to your email successfully!' 
    };
    
  } catch (error) {
    console.error('❌ Email failed:', error.message);
    return { 
      success: false, 
      message: 'Email sending failed: ' + error.message 
    };
  }
}

// Create email HTML
function createEmailHTML(mealPlan) {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Your Personalized Meal Plan</title>
      <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f8f9fa; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: white; padding: 30px; border-radius: 0 0 10px 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
        .goal-card { background: #e8f5e8; padding: 20px; border-radius: 8px; margin: 20px 0; }
        .meal-card { background: #f8f9fa; border: 1px solid #dee2e6; border-radius: 8px; padding: 20px; margin: 15px 0; }
        .nutrition-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 15px; margin: 20px 0; }
        .nutrition-item { background: #f8f9fa; padding: 15px; border-radius: 8px; text-align: center; }
        .nutrition-value { font-size: 24px; font-weight: bold; color: #667eea; }
        .nutrition-label { font-size: 12px; color: #666; text-transform: uppercase; }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>🍽️ Your Personalized Meal Plan</h1>
        <p>Plan ID: ${mealPlan.planId} | Weekly Cost: ${mealPlan.weeklyCost.toLocaleString()} RWF</p>
        <p>Goal: ${mealPlan.userProfile.goalType} | Daily Calories: ${mealPlan.dailyCalories}</p>
      </div>
      
      <div class="content">
        <div class="goal-card">
          <h2>🎯 Your Goals</h2>
          <p><strong>Goal:</strong> ${mealPlan.userProfile.goalType}</p>
          <p><strong>Daily Calories:</strong> ${mealPlan.dailyCalories}</p>
          <p><strong>Protein Target:</strong> ${mealPlan.macroTargets.protein}g</p>
          <p><strong>Carbs Target:</strong> ${mealPlan.macroTargets.carbs}g</p>
          <p><strong>Fat Target:</strong> ${mealPlan.macroTargets.fat}g</p>
        </div>
        
        <h2>📅 Weekly Meal Plan</h2>
        ${Object.entries(mealPlan.weeklyPlan).map(([day, dayData]) => `
          <div class="meal-card">
            <h3>${day.charAt(0).toUpperCase() + day.slice(1)}</h3>
            <div class="nutrition-grid">
              <div class="nutrition-item">
                <div class="nutrition-value">${dayData.nutrition.calories}</div>
                <div class="nutrition-label">Calories</div>
              </div>
              <div class="nutrition-item">
                <div class="nutrition-value">${dayData.nutrition.protein}g</div>
                <div class="nutrition-label">Protein</div>
              </div>
              <div class="nutrition-item">
                <div class="nutrition-value">${dayData.nutrition.carbs}g</div>
                <div class="nutrition-label">Carbs</div>
              </div>
              <div class="nutrition-item">
                <div class="nutrition-value">${dayData.nutrition.fat}g</div>
                <div class="nutrition-label">Fat</div>
              </div>
            </div>
            ${Object.entries(dayData.meals).map(([mealType, meal]) => `
              <div style="margin: 10px 0; padding: 10px; background: white; border-radius: 4px;">
                <strong>${mealType.charAt(0).toUpperCase() + mealType.slice(1)}:</strong> ${meal.name}
                <br><small>${meal.calories} cal | ${meal.protein}g protein | ${meal.cost} RWF</small>
              </div>
            `).join('')}
          </div>
        `).join('')}
        
        <h2>🛒 Shopping List</h2>
        <div style="background: #e8f5e8; padding: 20px; border-radius: 8px;">
          ${mealPlan.shoppingList.map(item => `
            <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #ddd;">
              <span><strong>${item.name}</strong> - ${item.quantity} ${item.unit}</span>
              <span style="color: #28a745; font-weight: bold;">${item.totalPrice.toLocaleString()} RWF</span>
            </div>
          `).join('')}
        </div>
      </div>
    </body>
    </html>
  `;
}

// Create email text
function createEmailText(mealPlan) {
  return `
🍽️ YOUR PERSONALIZED MEAL PLAN

Plan ID: ${mealPlan.planId}
Weekly Cost: ${mealPlan.weeklyCost.toLocaleString()} RWF
Goal: ${mealPlan.userProfile.goalType}
Daily Calories: ${mealPlan.dailyCalories}

🎯 YOUR GOALS:
- Protein Target: ${mealPlan.macroTargets.protein}g
- Carbs Target: ${mealPlan.macroTargets.carbs}g  
- Fat Target: ${mealPlan.macroTargets.fat}g

📅 WEEKLY MEAL PLAN:
${Object.entries(mealPlan.weeklyPlan).map(([day, dayData]) => `
${day.charAt(0).toUpperCase() + day.slice(1)}:
  Calories: ${dayData.nutrition.calories} | Protein: ${dayData.nutrition.protein}g
  ${Object.entries(dayData.meals).map(([mealType, meal]) => 
    `${mealType}: ${meal.name} (${meal.calories} cal, ${meal.protein}g protein)`
  ).join('\n  ')}
`).join('\n')}

🛒 SHOPPING LIST:
${mealPlan.shoppingList.map(item => 
  `• ${item.name} - ${item.quantity} ${item.unit} - ${item.totalPrice.toLocaleString()} RWF`
).join('\n')}

Total Cost: ${mealPlan.weeklyCost.toLocaleString()} RWF

---
Rwanda Meal Planner - Your Personal Nutrition Coach
  `;
}

// API Routes

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: '2.0.0'
  });
});

// Get goal types
app.get('/api/goals', (req, res) => {
  res.json({
    success: true,
    goals: goalTypes
  });
});

// Get food database
app.get('/api/foods', (req, res) => {
  res.json({
    success: true,
    foods: foodDatabase
  });
});

// Generate personalized meal plan
app.post('/api/generate-plan', async (req, res) => {
  try {
    const { userProfile } = req.body;
    
    if (!userProfile) {
      return res.status(400).json({
        success: false,
        error: 'User profile is required'
      });
    }
    
    const mealPlan = await generatePersonalizedMealPlan(userProfile);
    res.json(mealPlan);
    
  } catch (error) {
    console.error('❌ Error generating meal plan:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to generate meal plan'
    });
  }
});

// Send email
app.post('/api/send-plan', async (req, res) => {
  try {
    const { email, mealPlan } = req.body;
    
    if (!email || !mealPlan) {
      return res.status(400).json({
        success: false,
        error: 'Email and meal plan are required'
      });
    }
    
    const result = await sendEmailNotification(email, mealPlan);
    res.json(result);
    
  } catch (error) {
    console.error('❌ Error sending email:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to send email'
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Rwanda Meal Planner API v2.0 running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
  console.log(`🎯 Generate plan: POST http://localhost:${PORT}/api/generate-plan`);
  console.log(`📧 Send email: POST http://localhost:${PORT}/api/send-plan`);
  console.log(`🍎 Food database: GET http://localhost:${PORT}/api/foods`);
  console.log(`🎯 Goals: GET http://localhost:${PORT}/api/goals`);
});