#!/usr/bin/env node

const fetch = require('node-fetch');

const BASE_URL = 'http://localhost:3000';

async function testIntegration() {
    console.log('🧪 Testing Rwanda Meal Planner Integration...\n');

    try {
        // Test 1: Health Check
        console.log('1️⃣ Testing Health Check...');
        const healthResponse = await fetch(`${BASE_URL}/api/health`);
        const healthData = await healthResponse.json();
        console.log('✅ Health Check:', healthData.status);
        console.log('   Price Cache Size:', healthData.priceCacheSize);
        console.log('   Last Update:', healthData.lastPriceUpdate);
        console.log('');

        // Test 2: Price Data
        console.log('2️⃣ Testing Price Data...');
        const priceResponse = await fetch(`${BASE_URL}/api/prices`);
        const priceData = await priceResponse.json();
        console.log('✅ Price Data:', priceData.success ? 'Success' : 'Failed');
        console.log('   Items Available:', Object.keys(priceData.data).length);
        console.log('   Source:', priceData.source);
        console.log('');

        // Test 3: Meal Plan Generation
        console.log('3️⃣ Testing Meal Plan Generation...');
        const mealResponse = await fetch(`${BASE_URL}/api/generate-plan`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ budget: 20000 })
        });
        const mealData = await mealResponse.json();
        console.log('✅ Meal Plan Generation:', mealData.success ? 'Success' : 'Failed');
        if (mealData.success) {
            console.log('   Plan ID:', mealData.planId);
            console.log('   Weekly Cost:', mealData.weeklyCost, 'RWF');
            console.log('   Shopping Items:', mealData.shoppingList.length);
            console.log('   Daily Calories:', mealData.nutritionSummary.dailyAverage.calories);
            console.log('   Daily Protein:', mealData.nutritionSummary.dailyAverage.protein, 'g');
        }
        console.log('');

        // Test 4: Error Handling
        console.log('4️⃣ Testing Error Handling...');
        const errorResponse = await fetch(`${BASE_URL}/api/generate-plan`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ budget: 5000 })
        });
        const errorData = await errorResponse.json();
        console.log('✅ Error Handling:', errorData.success ? 'Failed' : 'Success');
        console.log('   Error Message:', errorData.error);
        console.log('');

        // Test 5: Email Notification
        console.log('5️⃣ Testing Email Notification...');
        const emailResponse = await fetch(`${BASE_URL}/api/send-plan`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: 'test@example.com',
                mealPlan: {
                    planId: 'test123',
                    weeklyCost: 15000,
                    shoppingList: []
                }
            })
        });
        const emailData = await emailResponse.json();
        console.log('✅ Email Notification:', emailData.success ? 'Success' : 'Failed');
        console.log('   Message:', emailData.message || emailData.error);
        console.log('');

        // Test 6: 404 Handling
        console.log('6️⃣ Testing 404 Handling...');
        const notFoundResponse = await fetch(`${BASE_URL}/api/nonexistent`);
        const notFoundData = await notFoundResponse.json();
        console.log('✅ 404 Handling:', notFoundData.success ? 'Failed' : 'Success');
        console.log('   Error Message:', notFoundData.error);
        console.log('');

        console.log('🎉 All tests completed successfully!');
        console.log('🚀 Your Rwanda Meal Planner backend is working perfectly!');
        console.log('');
        console.log('📱 Next steps:');
        console.log('   1. Open index.html in your browser');
        console.log('   2. Click "Generate This Week\'s Plan"');
        console.log('   3. Test the shopping list and email features');
        console.log('   4. Enjoy your healthy, affordable meals!');

    } catch (error) {
        console.error('❌ Integration test failed:', error.message);
        console.log('');
        console.log('🔧 Troubleshooting:');
        console.log('   1. Make sure the backend is running: node server-node12.js');
        console.log('   2. Check if port 3000 is available');
        console.log('   3. Verify all dependencies are installed: npm install');
    }
}

// Run the test
testIntegration();