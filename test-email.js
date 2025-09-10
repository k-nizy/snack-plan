const nodemailer = require('nodemailer');

// Test email functionality
async function testEmail() {
  console.log('🧪 Testing Email Functionality...\n');

  // Create a test meal plan
  const testMealPlan = {
    planId: 'test_' + Date.now(),
    weeklyCost: 15000,
    nutritionSummary: {
      dailyAverage: {
        calories: 2200,
        protein: 65,
        fiber: 28,
        vitaminC: 45,
        iron: 12
      }
    },
    shoppingList: [
      { name: 'Rice (1kg)', quantity: 2, unit: 'kg', totalPrice: 2400 },
      { name: 'Beans (1kg)', quantity: 1, unit: 'kg', totalPrice: 1800 },
      { name: 'Plantains (1kg)', quantity: 3, unit: 'kg', totalPrice: 2400 }
    ],
    weeklyPlan: {
      monday: {
        meals: {
          breakfast: { name: 'Scrambled Eggs with Tomatoes', estimatedCost: 500 },
          lunch: { name: 'Rice with Beans', estimatedCost: 800 },
          dinner: { name: 'Plantain Stew', estimatedCost: 600 },
          healthyDrink: 'Water with Lemon'
        }
      },
      tuesday: {
        meals: {
          breakfast: { name: 'Banana Smoothie', estimatedCost: 300 },
          lunch: { name: 'Sweet Potato with Sardines', estimatedCost: 900 },
          dinner: { name: 'Rice with Cabbage', estimatedCost: 700 },
          healthyDrink: 'Herbal Tea'
        }
      }
    }
  };

  // Create HTML email content
  function createEmailHTML(mealPlan) {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Your Weekly Meal Plan</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #60A5FA, #3B82F6); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: white; padding: 30px; border-radius: 0 0 10px 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
          .meal-card { background: #f8f9fa; border: 1px solid #dee2e6; border-radius: 8px; padding: 20px; margin: 15px 0; }
          .shopping-list { background: #e8f5e8; padding: 20px; border-radius: 8px; margin: 20px 0; }
          .total { font-weight: bold; font-size: 18px; color: #28a745; }
          .day-header { color: #60A5FA; font-size: 18px; font-weight: bold; margin: 20px 0 10px 0; border-bottom: 2px solid #60A5FA; padding-bottom: 5px; }
          .meal-item { margin: 8px 0; padding: 8px; background: white; border-radius: 4px; border-left: 4px solid #60A5FA; }
          .cost { color: #28a745; font-weight: bold; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>🍽️ Your Weekly Meal Plan</h1>
          <p>Plan ID: ${mealPlan.planId} | Weekly Cost: ${mealPlan.weeklyCost.toLocaleString()} RWF</p>
          <p>Generated on ${new Date().toLocaleDateString()}</p>
        </div>
        
        <div class="content">
          <h2>📅 This Week's Meals</h2>
          ${Object.entries(mealPlan.weeklyPlan).map(([day, dayData]) => `
            <div class="day-header">${day.charAt(0).toUpperCase() + day.slice(1)}</div>
            <div class="meal-card">
              ${Object.entries(dayData.meals).map(([mealType, meal]) => `
                <div class="meal-item">
                  <strong>${mealType.charAt(0).toUpperCase() + mealType.slice(1)}:</strong> 
                  ${meal.name} 
                  <span class="cost">(${meal.estimatedCost} RWF)</span>
                </div>
              `).join('')}
            </div>
          `).join('')}
          
          <h2>🛒 Shopping List</h2>
          <div class="shopping-list">
            ${mealPlan.shoppingList.map(item => `
              <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #ddd;">
                <span><strong>${item.name}</strong> - ${item.quantity} ${item.unit}</span>
                <span class="cost">${item.totalPrice.toLocaleString()} RWF</span>
              </div>
            `).join('')}
            <div style="margin-top: 15px; padding-top: 15px; border-top: 2px solid #28a745;">
              <div class="total">Total Shopping Cost: ${mealPlan.shoppingList.reduce((sum, item) => sum + item.totalPrice, 0).toLocaleString()} RWF</div>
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

  // Test 1: Show email content
  console.log('1️⃣ Email Content Preview:');
  console.log('=' .repeat(50));
  console.log(createEmailHTML(testMealPlan));
  console.log('=' .repeat(50));
  console.log('');

  // Test 2: Try to send email (if Gmail is configured)
  console.log('2️⃣ Testing Email Sending...');
  
  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.GMAIL_USER || 'your-email@gmail.com',
        pass: process.env.GMAIL_APP_PASSWORD || 'your-app-password'
      }
    });

    if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD) {
      console.log('⚠️  Gmail not configured - email content shown above');
      console.log('📧 To send real emails, set up Gmail credentials in .env file');
      console.log('');
      console.log('🔧 Setup Instructions:');
      console.log('1. Create .env file with:');
      console.log('   GMAIL_USER=nizykevin98@gmail.com');
      console.log('   GMAIL_APP_PASSWORD=your-16-character-app-password');
      console.log('2. Enable 2FA on your Google account');
      console.log('3. Generate an App Password');
      console.log('4. Restart the server');
      return;
    }

    const mailOptions = {
      from: process.env.GMAIL_USER,
      to: 'nizykevin98@gmail.com',
      subject: `🍽️ Your Weekly Meal Plan - ${testMealPlan.planId}`,
      html: createEmailHTML(testMealPlan)
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email sent successfully!');
    console.log('📧 Message ID:', info.messageId);
    console.log('📬 Check your inbox: nizykevin98@gmail.com');

  } catch (error) {
    console.error('❌ Email sending failed:', error.message);
    console.log('📧 Email content is shown above for reference');
  }
}

// Run the test
testEmail();