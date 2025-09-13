# Rwanda Meal Planner - Backend API

A comprehensive backend API for the Rwanda Meal Planner PWA, providing meal plan generation, price data, and email notifications.

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ 
- npm or yarn

### Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables:**
   ```bash
   cp env.example .env
   # Edit .env with your configuration
   ```

3. **Start the server:**
   ```bash
   # Development
   npm run dev
   
   # Production
   npm start
   ```

## 📡 API Endpoints

### Health Check
```
GET /api/health
```
Returns server status and cache information.

### Price Data
```
GET /api/prices
```
Returns current price data from Kimironko Market or fallback sources.

### Generate Meal Plan
```
POST /api/generate-plan
Content-Type: application/json

{
  "budget": 20000,
  "preferences": {}
}
```

### Send Email Notification
```
POST /api/send-plan
Content-Type: application/json

{
  "email": "user@example.com",
  "mealPlan": { ... }
}
```

## 🏗️ Architecture

### Data Sources
- **Primary**: Kimironko Market scraping
- **Fallback**: WFP HDX API
- **Backup**: Static fallback data

### Features
- ✅ Price scraping with fallback
- ✅ Meal plan generation algorithm
- ✅ Nutrition data integration
- ✅ Email notifications (SendGrid)
- ✅ Rate limiting and security
- ✅ Caching and performance optimization
- ✅ Error handling and logging

### Algorithm
The meal plan generation algorithm:
1. Fetches latest prices from cache
2. Selects recipes from predefined database
3. Optimizes for budget constraints (20,000 RWF/week)
4. Prioritizes ingredient sharing to minimize waste
5. Calculates nutrition and shopping list
6. Falls back to cheaper recipes if budget exceeded

## 🔧 Configuration

### Environment Variables
- `PORT`: Server port (default: 3000)
- `SENDGRID_API_KEY`: SendGrid API key for emails
- `FRONTEND_URL`: Frontend URL for CORS
- `NODE_ENV`: Environment (development/production)

### Price Updates
Prices are automatically updated every 6 hours via cron job.

## 📊 Data Models

### Price Object
```json
{
  "id": "rice_1kg",
  "name": "Rice (1kg)",
  "category": "grains",
  "unit": "kg",
  "priceRwf": 1200,
  "lastUpdated": "2025-01-15T10:30:00Z"
}
```

### Meal Plan Response
```json
{
  "success": true,
  "planId": "plan_1234567890",
  "weeklyCost": 18500,
  "nutritionSummary": {
    "dailyAverage": {
      "calories": 2200,
      "protein": 65.5,
      "fiber": 28.3,
      "vitaminC": 45.2,
      "iron": 12.8,
      "sugar": 35.1
    }
  },
  "shoppingList": [...],
  "weeklyPlan": {
    "monday": {
      "meals": {
        "breakfast": {...},
        "lunch": {...},
        "dinner": {...},
        "healthyDrink": "Water with Lemon"
      }
    }
  }
}
```

## 🛡️ Security & Performance

- **Rate Limiting**: 100 requests per 15 minutes per IP
- **CORS**: Configurable origin restrictions
- **Helmet**: Security headers
- **Compression**: Gzip compression
- **Error Handling**: Comprehensive error catching
- **Logging**: Morgan HTTP logging

## 🔄 Development

### Adding New Recipes
Edit the `recipes` object in `server.js` to add new meal options.

### Adding New Ingredients
Update `fallbackPrices` and `fallbackNutrition` objects.

### Testing
```bash
# Test health endpoint
curl http://localhost:3000/api/health

# Test meal plan generation
curl -X POST http://localhost:3000/api/generate-plan \
  -H "Content-Type: application/json" \
  -d '{"budget": 20000}'
```

## 📝 License

MIT License - see LICENSE file for details.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📞 Support

For issues and questions, please open an issue on GitHub.