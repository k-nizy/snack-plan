const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const compression = require('compression');
const fetch = require('node-fetch');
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

// Data Storage (In production, use a proper database)
let priceCache = {};
let nutritionCache = {};
let lastPriceUpdate = null;

// Fallback price data (Rwandan market prices)
const fallbackPrices = {
  'rice_1kg': { id: 'rice_1kg', name: 'Rice (1kg)', category: 'grains', unit: 'kg', priceRwf: 1200, lastUpdated: new Date() },
  'beans_1kg': { id: 'beans_1kg', name: 'Beans (1kg)', category: 'protein', unit: 'kg', priceRwf: 1800, lastUpdated: new Date() },
  'plantains_1kg': { id: 'plantains_1kg', name: 'Plantains (1kg)', category: 'fruits', unit: 'kg', priceRwf: 800, lastUpdated: new Date() },
  'sweet_potatoes_1kg': { id: 'sweet_potatoes_1kg', name: 'Sweet Potatoes (1kg)', category: 'vegetables', unit: 'kg', priceRwf: 600, lastUpdated: new Date() },
  'eggs_dozen': { id: 'eggs_dozen', name: 'Eggs (dozen)', category: 'protein', unit: 'dozen', priceRwf: 2000, lastUpdated: new Date() },
  'cabbage_1kg': { id: 'cabbage_1kg', name: 'Cabbage (1kg)', category: 'vegetables', unit: 'kg', priceRwf: 400, lastUpdated: new Date() },
  'carrots_1kg': { id: 'carrots_1kg', name: 'Carrots (1kg)', category: 'vegetables', unit: 'kg', priceRwf: 500, lastUpdated: new Date() },
  'onions_1kg': { id: 'onions_1kg', name: 'Onions (1kg)', category: 'vegetables', unit: 'kg', priceRwf: 700, lastUpdated: new Date() },
  'tomatoes_1kg': { id: 'tomatoes_1kg', name: 'Tomatoes (1kg)', category: 'vegetables', unit: 'kg', priceRwf: 900, lastUpdated: new Date() },
  'bananas_1kg': { id: 'bananas_1kg', name: 'Bananas (1kg)', category: 'fruits', unit: 'kg', priceRwf: 300, lastUpdated: new Date() },
  'avocados_1kg': { id: 'avocados_1kg', name: 'Avocados (1kg)', category: 'fruits', unit: 'kg', priceRwf: 1500, lastUpdated: new Date() },
  'sardines_can': { id: 'sardines_can', name: 'Sardines (can)', category: 'protein', unit: 'can', priceRwf: 1200, lastUpdated: new Date() },
  'milk_1l': { id: 'milk_1l', name: 'Milk (1L)', category: 'dairy', unit: 'L', priceRwf: 1000, lastUpdated: new Date() },
  'bread_loaf': { id: 'bread_loaf', name: 'Bread (loaf)', category: 'grains', unit: 'loaf', priceRwf: 500, lastUpdated: new Date() },
  'peanut_butter_jar': { id: 'peanut_butter_jar', name: 'Peanut Butter (jar)', category: 'protein', unit: 'jar', priceRwf: 2500, lastUpdated: new Date() }
};

// Fallback nutrition data
const fallbackNutrition = {
  'rice': { calories: 130, protein: 2.7, carbs: 28, fiber: 0.4, vitaminC: 0, iron: 0.8, sugar: 0.1 },
  'beans': { calories: 347, protein: 21.6, carbs: 63, fiber: 15.5, vitaminC: 1.2, iron: 6.7, sugar: 2.1 },
  'plantains': { calories: 122, protein: 1.3, carbs: 32, fiber: 2.3, vitaminC: 18.4, iron: 0.6, sugar: 15.0 },
  'sweet_potatoes': { calories: 86, protein: 1.6, carbs: 20, fiber: 3, vitaminC: 2.4, iron: 0.6, sugar: 4.2 },
  'eggs': { calories: 155, protein: 13, carbs: 1.1, fiber: 0, vitaminC: 0, iron: 1.2, sugar: 1.1 },
  'cabbage': { calories: 25, protein: 1.3, carbs: 6, fiber: 2.5, vitaminC: 36.6, iron: 0.5, sugar: 3.2 },
  'carrots': { calories: 41, protein: 0.9, carbs: 10, fiber: 2.8, vitaminC: 5.9, iron: 0.3, sugar: 4.7 },
  'onions': { calories: 40, protein: 1.1, carbs: 9, fiber: 1.7, vitaminC: 7.4, iron: 0.2, sugar: 4.2 },
  'tomatoes': { calories: 18, protein: 0.9, carbs: 3.9, fiber: 1.2, vitaminC: 13.7, iron: 0.3, sugar: 2.6 },
  'bananas': { calories: 89, protein: 1.1, carbs: 23, fiber: 2.6, vitaminC: 8.7, iron: 0.3, sugar: 12.2 },
  'avocados': { calories: 160, protein: 2, carbs: 9, fiber: 7, vitaminC: 10, iron: 0.6, sugar: 0.7 },
  'sardines': { calories: 208, protein: 25, carbs: 0, fiber: 0, vitaminC: 0, iron: 2.9, sugar: 0 },
  'milk': { calories: 42, protein: 3.4, carbs: 5, fiber: 0, vitaminC: 0, iron: 0.1, sugar: 5 },
  'bread': { calories: 265, protein: 9, carbs: 49, fiber: 2.7, vitaminC: 0, iron: 3.6, sugar: 5.7 },
  'peanut_butter': { calories: 588, protein: 25, carbs: 20, fiber: 6, vitaminC: 0, iron: 1.9, sugar: 9.2 }
};

// Recipe database
const recipes = {
  breakfast: [
    {
      id: 'scrambled_eggs_tomatoes',
      name: 'Scrambled Eggs with Tomatoes',
      ingredients: [
        { name: 'eggs', quantity: 2, unit: 'pieces' },
        { name: 'tomatoes', quantity: 1, unit: 'piece' },
        { name: 'onions', quantity: 0.5, unit: 'piece' }
      ],
      prepTime: 10,
      difficulty: 'easy'
    },
    {
      id: 'banana_smoothie',
      name: 'Banana Smoothie',
      ingredients: [
        { name: 'bananas', quantity: 2, unit: 'pieces' },
        { name: 'milk', quantity: 1, unit: 'cup' }
      ],
      prepTime: 5,
      difficulty: 'easy'
    },
    {
      id: 'avocado_toast',
      name: 'Avocado Toast',
      ingredients: [
        { name: 'avocados', quantity: 0.5, unit: 'piece' },
        { name: 'bread', quantity: 2, unit: 'slices' }
      ],
      prepTime: 5,
      difficulty: 'easy'
    },
    {
      id: 'boiled_eggs',
      name: 'Boiled Eggs',
      ingredients: [
        { name: 'eggs', quantity: 2, unit: 'pieces' }
      ],
      prepTime: 8,
      difficulty: 'easy'
    }
  ],
  lunch: [
    {
      id: 'rice_beans',
      name: 'Rice with Beans',
      ingredients: [
        { name: 'rice', quantity: 1, unit: 'cup' },
        { name: 'beans', quantity: 0.5, unit: 'cup' },
        { name: 'cabbage', quantity: 0.5, unit: 'cup' }
      ],
      prepTime: 30,
      difficulty: 'medium'
    },
    {
      id: 'sweet_potato_sardines',
      name: 'Sweet Potato with Sardines',
      ingredients: [
        { name: 'sweet_potatoes', quantity: 2, unit: 'pieces' },
        { name: 'sardines', quantity: 1, unit: 'can' },
        { name: 'carrots', quantity: 1, unit: 'piece' }
      ],
      prepTime: 25,
      difficulty: 'easy'
    },
    {
      id: 'beans_plantains',
      name: 'Beans with Plantains',
      ingredients: [
        { name: 'beans', quantity: 0.5, unit: 'cup' },
        { name: 'plantains', quantity: 2, unit: 'pieces' },
        { name: 'tomatoes', quantity: 1, unit: 'piece' }
      ],
      prepTime: 35,
      difficulty: 'medium'
    }
  ],
  dinner: [
    {
      id: 'plantain_stew',
      name: 'Plantain Stew',
      ingredients: [
        { name: 'plantains', quantity: 2, unit: 'pieces' },
        { name: 'tomatoes', quantity: 2, unit: 'pieces' },
        { name: 'onions', quantity: 1, unit: 'piece' }
      ],
      prepTime: 30,
      difficulty: 'medium'
    },
    {
      id: 'rice_cabbage',
      name: 'Rice with Cabbage',
      ingredients: [
        { name: 'rice', quantity: 1, unit: 'cup' },
        { name: 'cabbage', quantity: 1, unit: 'cup' },
        { name: 'onions', quantity: 0.5, unit: 'piece' }
      ],
      prepTime: 25,
      difficulty: 'easy'
    },
    {
      id: 'avocado_salad',
      name: 'Avocado Salad',
      ingredients: [
        { name: 'avocados', quantity: 1, unit: 'piece' },
        { name: 'tomatoes', quantity: 2, unit: 'pieces' },
        { name: 'onions', quantity: 0.5, unit: 'piece' }
      ],
      prepTime: 15,
      difficulty: 'easy'
    }
  ]
};

// Price scraping function (simplified for Node.js 12)
async function scrapeKimironkoPrices() {
  try {
    console.log('🔄 Attempting to scrape prices from Kimironko Market...');
    
    // For now, we'll use fallback data but log the attempt
    console.log('⚠️  Kimironko scraping not fully implemented - using fallback data');
    
    return {};
  } catch (error) {
    console.error('❌ Error scraping Kimironko prices:', error.message);
    return {};
  }
}

// Update price cache
async function updatePriceCache() {
  try {
    let newPrices = {};
    
    // Try Kimironko scraping first
    const kimironkoPrices = await scrapeKimironkoPrices();
    if (Object.keys(kimironkoPrices).length > 0) {
      newPrices = { ...kimironkoPrices };
    } else {
      // Use fallback data
      newPrices = { ...fallbackPrices };
      console.log('⚠️  Using fallback price data');
    }
    
    priceCache = newPrices;
    lastPriceUpdate = new Date();
    console.log('✅ Price cache updated successfully');
    
  } catch (error) {
    console.error('❌ Error updating price cache:', error.message);
    // Use fallback data as last resort
    priceCache = fallbackPrices;
    lastPriceUpdate = new Date();
  }
}

// Get nutrition data
async function getNutritionData(ingredient) {
  if (nutritionCache[ingredient]) {
    return nutritionCache[ingredient];
  }
  
  try {
    // Try OpenFoodFacts API
    const response = await fetch(`https://world.openfoodfacts.org/api/v2/product/${ingredient}.json`);
    
    if (response.ok) {
      const data = await response.json();
      if (data.status === 1 && data.product) {
        const nutrition = {
          calories: data.product.nutriments['energy-kcal_100g'] || 0,
          protein: data.product.nutriments['proteins_100g'] || 0,
          carbs: data.product.nutriments['carbohydrates_100g'] || 0,
          fiber: data.product.nutriments['fiber_100g'] || 0,
          vitaminC: data.product.nutriments['vitamin-c_100g'] || 0,
          iron: data.product.nutriments['iron_100g'] || 0,
          sugar: data.product.nutriments['sugars_100g'] || 0
        };
        
        nutritionCache[ingredient] = nutrition;
        return nutrition;
      }
    }
  } catch (error) {
    console.error(`❌ Error fetching nutrition for ${ingredient}:`, error.message);
  }
  
  // Use fallback nutrition data
  const fallback = fallbackNutrition[ingredient] || fallbackNutrition['rice'];
  nutritionCache[ingredient] = fallback;
  return fallback;
}

// Calculate meal cost
function calculateMealCost(meal) {
  let totalCost = 0;
  
  meal.ingredients.forEach(ingredient => {
    const priceKey = `${ingredient.name}_${ingredient.unit === 'pieces' ? '1kg' : ingredient.unit}`;
    const price = priceCache[priceKey] || fallbackPrices[priceKey];
    
    if (price) {
      // Convert quantity to match price unit
      let quantity = ingredient.quantity;
      if (ingredient.unit === 'pieces' && price.unit === 'kg') {
        // Rough conversion: 1 piece ≈ 0.2kg for most items
        quantity = quantity * 0.2;
      } else if (ingredient.unit === 'cup' && price.unit === 'kg') {
        // Rough conversion: 1 cup ≈ 0.2kg
        quantity = quantity * 0.2;
      }
      
      totalCost += quantity * price.priceRwf;
    }
  });
  
  return Math.round(totalCost);
}

// Generate meal plan algorithm
async function generateMealPlan(budget = 20000, preferences = {}) {
  try {
    console.log(`🎯 Generating meal plan for budget: ${budget} RWF`);
    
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
    const nutritionSummary = { dailyAverage: { calories: 0, protein: 0, fiber: 0, vitaminC: 0, iron: 0, sugar: 0 } };
    
    // Generate meals for each day
    for (const day of days) {
      const dayMeals = {};
      
      // Select one meal from each category
      for (const [mealType, mealRecipes] of Object.entries(recipes)) {
        const randomMeal = mealRecipes[Math.floor(Math.random() * mealRecipes.length)];
        const mealCost = calculateMealCost(randomMeal);
        
        dayMeals[mealType] = {
          name: randomMeal.name,
          ingredients: randomMeal.ingredients,
          estimatedCost: mealCost
        };
        
        totalCost += mealCost;
        
        // Add to shopping list
        randomMeal.ingredients.forEach(ingredient => {
          const key = ingredient.name;
          if (shoppingList[key]) {
            shoppingList[key].quantity += ingredient.quantity;
          } else {
            const priceKey = `${ingredient.name}_${ingredient.unit === 'pieces' ? '1kg' : ingredient.unit}`;
            const price = priceCache[priceKey] || fallbackPrices[priceKey];
            
            shoppingList[key] = {
              id: key,
              name: price ? price.name : ingredient.name,
              quantity: ingredient.quantity,
              unit: price ? price.unit : ingredient.unit,
              unitPrice: price ? price.priceRwf : 0,
              totalPrice: 0
            };
          }
        });
      }
      
      // Add healthy drink
      dayMeals.healthyDrink = 'Water with Lemon';
      totalCost += 50; // Estimated cost for lemon
      
      weeklyPlan[day].meals = dayMeals;
    }
    
    // Calculate shopping list totals
    Object.values(shoppingList).forEach(item => {
      item.totalPrice = item.quantity * item.unitPrice;
    });
    
    // Calculate nutrition summary (simplified)
    const totalNutrition = { calories: 0, protein: 0, fiber: 0, vitaminC: 0, iron: 0, sugar: 0 };
    
    for (const day of days) {
      for (const [mealType, meal] of Object.entries(weeklyPlan[day].meals)) {
        if (meal.ingredients) {
          for (const ingredient of meal.ingredients) {
            const nutrition = await getNutritionData(ingredient.name);
            const multiplier = ingredient.quantity * 0.1; // Rough conversion to 100g portions
            
            totalNutrition.calories += nutrition.calories * multiplier;
            totalNutrition.protein += nutrition.protein * multiplier;
            totalNutrition.fiber += nutrition.fiber * multiplier;
            totalNutrition.vitaminC += nutrition.vitaminC * multiplier;
            totalNutrition.iron += nutrition.iron * multiplier;
            totalNutrition.sugar += nutrition.sugar * multiplier;
          }
        }
      }
    }
    
    // Calculate daily averages
    nutritionSummary.dailyAverage = {
      calories: Math.round(totalNutrition.calories / 7),
      protein: Math.round(totalNutrition.protein / 7 * 10) / 10,
      fiber: Math.round(totalNutrition.fiber / 7 * 10) / 10,
      vitaminC: Math.round(totalNutrition.vitaminC / 7 * 10) / 10,
      iron: Math.round(totalNutrition.iron / 7 * 10) / 10,
      sugar: Math.round(totalNutrition.sugar / 7 * 10) / 10
    };
    
    const planId = `plan_${Date.now()}`;
    
    return {
      success: true,
      planId,
      weeklyCost: totalCost,
      nutritionSummary,
      shoppingList: Object.values(shoppingList),
      weeklyPlan
    };
    
  } catch (error) {
    console.error('❌ Error generating meal plan:', error.message);
    throw error;
  }
}

// Send email notification with SendGrid
async function sendEmailNotification(email, mealPlan) {
  try {
    console.log('📧 Email notification requested for:', email);
    console.log('📊 Meal plan summary:');
    console.log(`   - Weekly cost: ${mealPlan.weeklyCost} RWF`);
    console.log(`   - Plan ID: ${mealPlan.planId}`);
    console.log(`   - Shopping items: ${mealPlan.shoppingList.length}`);
    
    // Check if SendGrid is configured
    if (!process.env.SENDGRID_API_KEY) {
      console.log('⚠️  SendGrid API key not configured - using fallback email service');
      return await sendFallbackEmail(email, mealPlan);
    }
    
    // Create HTML email content
    const htmlContent = createEmailHTML(mealPlan);
    
    const msg = {
      to: email,
      from: process.env.SENDGRID_FROM_EMAIL || 'noreply@rwandamealplanner.com',
      subject: `🍽️ Your Weekly Meal Plan - ${mealPlan.planId}`,
      html: htmlContent
    };
    
    await sgMail.send(msg);
    console.log('✅ Email sent successfully to:', email);
    
    return { 
      success: true, 
      message: 'Meal plan sent to your email successfully!' 
    };
    
  } catch (error) {
    console.error('❌ Error sending email:', error.message);
    // Try fallback email service
    try {
      return await sendFallbackEmail(email, mealPlan);
    } catch (fallbackError) {
      console.error('❌ Fallback email also failed:', fallbackError.message);
      throw error;
    }
  }
}

// Fallback email service using nodemailer
async function sendFallbackEmail(email, mealPlan) {
  try {
    // Create a transporter using Gmail SMTP
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.GMAIL_USER || 'your-email@gmail.com',
        pass: process.env.GMAIL_APP_PASSWORD || 'your-app-password'
      }
    });

    // Create HTML email content
    const htmlContent = createEmailHTML(mealPlan);
    
    // Safely extract meal plan data with fallbacks
    const planId = mealPlan.planId || mealPlan.id || 'MEAL-PLAN-' + Date.now();
    const weeklyCost = mealPlan.weeklyCost || mealPlan.budget || mealPlan.totalCost || 0;
    const weeklyPlan = mealPlan.weeklyPlan || mealPlan.meals || mealPlan.weeklyMeals || {};
    const shoppingList = mealPlan.shoppingList || mealPlan.shopping || [];
    const nutritionSummary = mealPlan.nutritionSummary || mealPlan.nutrition || { dailyAverage: {} };
    
    // Create text version
    const textContent = `
🍽️ RWANDA MEAL PLANNER - YOUR WEEKLY MEAL PLAN

Plan ID: ${planId}
Weekly Cost: ${weeklyCost.toLocaleString()} RWF
Generated: ${new Date().toLocaleString()}

📅 WEEKLY MEAL PLAN:

${Object.entries(weeklyPlan).map(([day, dayData]) => {
  const dayName = day.charAt(0).toUpperCase() + day.slice(1);
  if (typeof dayData === 'object' && dayData.meals) {
    return `
${dayName}:
${Object.entries(dayData.meals).map(([mealType, meal]) => 
  `  ${mealType.charAt(0).toUpperCase() + mealType.slice(1)}: ${meal.name || meal} (${meal.estimatedCost || meal.cost || 0} RWF)`
).join('\n')}`;
  } else if (typeof dayData === 'object') {
    return `
${dayName}:
${Object.entries(dayData).map(([mealType, meal]) => 
  `  ${mealType.charAt(0).toUpperCase() + mealType.slice(1)}: ${meal.name || meal}`
).join('\n')}`;
  } else {
    return `${dayName}: ${dayData}`;
  }
}).join('\n')}

🛒 SHOPPING LIST:
${shoppingList.length > 0 ? shoppingList.map(item => 
  `• ${item.name || item} - ${item.quantity || 1} ${item.unit || 'piece'} - ${(item.totalPrice || item.price || 0).toLocaleString()} RWF`
).join('\n') : 'No shopping list available'}

Total Shopping Cost: ${shoppingList.reduce((sum, item) => sum + (item.totalPrice || item.price || 0), 0).toLocaleString()} RWF

📊 NUTRITION SUMMARY:
Daily Average:
• Calories: ${nutritionSummary.dailyAverage.calories || 'N/A'}
• Protein: ${nutritionSummary.dailyAverage.protein || 'N/A'}g
• Fiber: ${nutritionSummary.dailyAverage.fiber || 'N/A'}g
• Vitamin C: ${nutritionSummary.dailyAverage.vitaminC || 'N/A'}mg
• Iron: ${nutritionSummary.dailyAverage.iron || 'N/A'}mg

---
Rwanda Meal Planner
Healthy, affordable meals for students
    `.trim();

    // Email options
    const mailOptions = {
      from: process.env.GMAIL_USER || 'noreply@rwandamealplanner.com',
      to: email,
      subject: `🍽️ Your Weekly Meal Plan - ${mealPlan.planId}`,
      text: textContent,
      html: htmlContent
    };

    // Check if Gmail is configured
    if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD) {
      console.log('⚠️  Gmail not configured - showing email content in console');
      console.log('📧 Email content:');
      console.log(textContent);
      
      return { 
        success: true, 
        message: 'Email content prepared! Check console for details (Gmail not configured)' 
      };
    }

    // Send the email
    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email sent successfully:', info.messageId);
    
    return { 
      success: true, 
      message: 'Meal plan sent to your email successfully!' 
    };
    
  } catch (error) {
    console.error('❌ Fallback email failed:', error.message);
    
    // If email fails, at least show the content
    console.log('📧 Email content (sending failed):');
    console.log(createEmailHTML(mealPlan));
    
    return { 
      success: false, 
      message: 'Email sending failed, but content is available in console' 
    };
  }
}

// Create beautiful HTML email content
function createEmailHTML(mealPlan) {
  // Safely extract meal plan data with fallbacks
  const planId = mealPlan.planId || mealPlan.id || 'MEAL-PLAN-' + Date.now();
  const weeklyCost = mealPlan.weeklyCost || mealPlan.budget || mealPlan.totalCost || 0;
  const weeklyPlan = mealPlan.weeklyPlan || mealPlan.meals || mealPlan.weeklyMeals || {};
  const shoppingList = mealPlan.shoppingList || mealPlan.shopping || [];
  const nutritionSummary = mealPlan.nutritionSummary || mealPlan.nutrition || { dailyAverage: {} };
  
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Your Weekly Meal Plan</title>
      <style>
        body { 
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
          line-height: 1.6; 
          color: #333; 
          max-width: 600px; 
          margin: 0 auto; 
          padding: 20px;
          background-color: #f8f9fa;
        }
        .header { 
          background: linear-gradient(135deg, #60A5FA, #3B82F6); 
          color: white; 
          padding: 30px; 
          text-align: center; 
          border-radius: 10px 10px 0 0;
        }
        .content { 
          background: white; 
          padding: 30px; 
          border-radius: 0 0 10px 10px;
          box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        }
        .meal-card { 
          background: #f8f9fa; 
          border: 1px solid #dee2e6; 
          border-radius: 8px; 
          padding: 20px; 
          margin: 15px 0; 
        }
        .shopping-list { 
          background: #e8f5e8; 
          padding: 20px; 
          border-radius: 8px; 
          margin: 20px 0; 
        }
        .total { 
          font-weight: bold; 
          font-size: 18px; 
          color: #28a745; 
        }
        .day-header {
          color: #60A5FA;
          font-size: 18px;
          font-weight: bold;
          margin: 20px 0 10px 0;
          border-bottom: 2px solid #60A5FA;
          padding-bottom: 5px;
        }
        .meal-item {
          margin: 8px 0;
          padding: 8px;
          background: white;
          border-radius: 4px;
          border-left: 4px solid #60A5FA;
        }
        .cost {
          color: #28a745;
          font-weight: bold;
        }
        .nutrition-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
          gap: 15px;
          margin: 20px 0;
        }
        .nutrition-item {
          background: #f8f9fa;
          padding: 15px;
          border-radius: 8px;
          text-align: center;
        }
        .nutrition-value {
          font-size: 24px;
          font-weight: bold;
          color: #60A5FA;
        }
        .nutrition-label {
          font-size: 12px;
          color: #666;
          text-transform: uppercase;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>🍽️ Your Weekly Meal Plan</h1>
        <p>Plan ID: ${planId} | Weekly Cost: ${weeklyCost.toLocaleString()} RWF</p>
        <p>Generated on ${new Date().toLocaleDateString()}</p>
      </div>
      
      <div class="content">
        <h2>📅 This Week's Meals</h2>
        ${Object.entries(weeklyPlan).map(([day, dayData]) => `
          <div class="day-header">${day.charAt(0).toUpperCase() + day.slice(1)}</div>
          <div class="meal-card">
            ${typeof dayData === 'object' && dayData.meals ? 
              Object.entries(dayData.meals).map(([mealType, meal]) => `
                <div class="meal-item">
                  <strong>${mealType.charAt(0).toUpperCase() + mealType.slice(1)}:</strong> 
                  ${meal.name || meal} 
                  <span class="cost">(${meal.estimatedCost || meal.cost || 0} RWF)</span>
                </div>
              `).join('') :
              typeof dayData === 'object' ?
                Object.entries(dayData).map(([mealType, meal]) => `
                  <div class="meal-item">
                    <strong>${mealType.charAt(0).toUpperCase() + mealType.slice(1)}:</strong> 
                    ${meal.name || meal}
                  </div>
                `).join('') :
                `<div class="meal-item">${dayData}</div>`
            }
          </div>
        `).join('')}
        
        <h2>🛒 Shopping List</h2>
        <div class="shopping-list">
          ${shoppingList.length > 0 ? shoppingList.map(item => `
            <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #ddd;">
              <span><strong>${item.name || item}</strong> - ${item.quantity || 1} ${item.unit || 'piece'}</span>
              <span class="cost">${(item.totalPrice || item.price || 0).toLocaleString()} RWF</span>
            </div>
          `).join('') : '<div style="text-align: center; color: #666; padding: 20px;">No shopping list available</div>'}
          ${shoppingList.length > 0 ? `
            <div style="margin-top: 15px; padding-top: 15px; border-top: 2px solid #28a745;">
              <div class="total">Total Shopping Cost: ${shoppingList.reduce((sum, item) => sum + (item.totalPrice || item.price || 0), 0).toLocaleString()} RWF</div>
            </div>
          ` : ''}
        </div>
        
        <h2>📊 Daily Nutrition Summary</h2>
        <div class="nutrition-grid">
          <div class="nutrition-item">
            <div class="nutrition-value">${nutritionSummary.dailyAverage.calories || 'N/A'}</div>
            <div class="nutrition-label">Calories</div>
          </div>
          <div class="nutrition-item">
            <div class="nutrition-value">${nutritionSummary.dailyAverage.protein || 'N/A'}g</div>
            <div class="nutrition-label">Protein</div>
          </div>
          <div class="nutrition-item">
            <div class="nutrition-value">${nutritionSummary.dailyAverage.fiber || 'N/A'}g</div>
            <div class="nutrition-label">Fiber</div>
          </div>
          <div class="nutrition-item">
            <div class="nutrition-value">${nutritionSummary.dailyAverage.vitaminC || 'N/A'}mg</div>
            <div class="nutrition-label">Vitamin C</div>
          </div>
          <div class="nutrition-item">
            <div class="nutrition-value">${nutritionSummary.dailyAverage.iron || 'N/A'}mg</div>
            <div class="nutrition-label">Iron</div>
          </div>
        </div>
        
        <div style="margin-top: 30px; padding: 20px; background: #e3f2fd; border-radius: 8px; text-align: center;">
          <p><strong>Rwanda Meal Planner</strong></p>
          <p>Healthy, affordable meals for students</p>
          <p style="font-size: 12px; color: #666;">Generated on ${new Date().toLocaleString()}</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

// API Routes

// GET /api/prices
app.get('/api/prices', (req, res) => {
  try {
    res.json({
      success: true,
      data: priceCache,
      lastUpdated: lastPriceUpdate,
      source: Object.keys(priceCache).length > 0 ? 'kimironko' : 'fallback'
    });
  } catch (error) {
    console.error('❌ Error fetching prices:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch price data'
    });
  }
});

// POST /api/generate-plan
app.post('/api/generate-plan', async (req, res) => {
  try {
    const { budget = 20000, preferences = {} } = req.body;
    
    if (budget < 10000) {
      return res.status(400).json({
        success: false,
        error: 'Budget too low. Minimum 10,000 RWF required.'
      });
    }
    
    const mealPlan = await generateMealPlan(budget, preferences);
    
    res.json(mealPlan);
    
  } catch (error) {
    console.error('❌ Error generating meal plan:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to generate meal plan'
    });
  }
});

// POST /api/send-plan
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
      error: 'Failed to send email notification'
    });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    status: 'healthy',
    timestamp: new Date().toISOString(),
    priceCacheSize: Object.keys(priceCache).length,
    lastPriceUpdate: lastPriceUpdate
  });
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('❌ Unhandled error:', error.message);
  res.status(500).json({
    success: false,
    error: 'Internal server error'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found'
  });
});

// Initialize price cache on startup
updatePriceCache();

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Rwanda Meal Planner API running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
  console.log(`💰 Prices endpoint: http://localhost:${PORT}/api/prices`);
  console.log(`🎯 Generate plan: POST http://localhost:${PORT}/api/generate-plan`);
  console.log(`📧 Send email: POST http://localhost:${PORT}/api/send-plan`);
});

module.exports = app;