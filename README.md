# 🍽️ Rwanda Meal Planner v2.0

**Your Personal Nutrition Coach for Healthy Weight Gain**

A modern, intelligent meal planning application designed specifically for Rwandan students who want to gain weight healthily and boost their energy for studies.

## ✨ Features

### 🎯 **Goal-Oriented Planning**
- **Weight Gain**: Healthy weight gain for students
- **Muscle Building**: Build lean muscle mass
- **Energy Boost**: Increase energy for studies

### 🧠 **Smart Personalization**
- Personalized calorie calculations based on BMR and activity level
- Macro tracking (Protein, Carbs, Fats) with specific targets
- Body type and goal-specific meal recommendations
- Activity level consideration (sedentary to very active)

### 🍎 **Enhanced Food Database**
- **High-Calorie Healthy Foods**: Peanut butter, avocados, nuts, seeds
- **Protein-Rich Options**: Eggs, fish, chicken, dairy, legumes
- **Energy-Dense Snacks**: Trail mix, dried fruits, smoothies
- **Traditional Rwandan Foods**: Isombe, umutsima, akabenz
- **International Healthy Options**: Quinoa, oats, Greek yogurt

### 📊 **Advanced Analytics**
- Daily and weekly nutrition summaries
- Macro tracking with visual progress bars
- Cost analysis and budget optimization
- Shopping list generation with local pricing

### 📧 **Smart Email System**
- Beautiful HTML email templates
- Personalized meal plan delivery
- Nutrition summaries and shopping lists
- Mobile-friendly email design

## 🚀 Quick Start

### Prerequisites
- Node.js 16+
- npm or yarn

### Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Environment setup:**
   ```bash
   # The .env file is already configured with your Gmail credentials
   # GMAIL_USER=nizykevin98@gmail.com
   # GMAIL_APP_PASSWORD=nxkp owsl jyot gpjs
   ```

3. **Start the server:**
   ```bash
   # Development
   npm run dev
   
   # Production
   npm start
   ```

4. **Open the application:**
   ```
   http://localhost:3000
   ```

## 📡 API Endpoints

### Health Check
```
GET /api/health
```
Returns server status and version information.

### Goal Types
```
GET /api/goals
```
Returns available goal types and their configurations.

### Food Database
```
GET /api/foods
```
Returns the complete food database with nutrition information.

### Generate Meal Plan
```
POST /api/generate-plan
Content-Type: application/json

{
  "userProfile": {
    "weight": 70,
    "height": 175,
    "age": 22,
    "gender": "male",
    "activityLevel": "moderate",
    "goalType": "weight_gain",
    "budget": 20000,
    "preferences": {}
  }
}
```

### Send Email
```
POST /api/send-plan
Content-Type: application/json

{
  "email": "user@example.com",
  "mealPlan": { ... }
}
```

## 🎨 Design Features

### **Modern UI/UX**
- Beautiful gradient backgrounds and animations
- Responsive design for all devices
- Smooth transitions and hover effects
- Glass morphism effects
- Floating animations

### **Interactive Elements**
- Goal selection cards with hover effects
- Animated progress bars
- Loading spinners and success modals
- Card hover animations
- Smooth scrolling navigation

### **Color Scheme**
- Primary: Blue gradient (#667eea to #764ba2)
- Secondary: Light blue (#0ea5e9)
- Accent: Green for success states
- Neutral: Gray scale for text and backgrounds

## 🧮 Algorithm Features

### **Calorie Calculation**
- Uses Mifflin-St Jeor Equation for BMR
- Activity level multipliers
- Goal-specific calorie adjustments
- Gender and age considerations

### **Macro Distribution**
- Protein: 1.6-2.2g per kg body weight
- Carbs: 4-5g per kg body weight
- Fats: 1-1.2g per kg body weight
- Goal-specific adjustments

### **Meal Planning**
- 25% Breakfast calories
- 35% Lunch calories
- 30% Dinner calories
- 10% Snack calories
- Variety and balance optimization

## 🛒 Shopping Features

### **Smart Shopping Lists**
- Organized by food categories
- Real-time cost calculations
- Quantity optimization
- Local market pricing

### **Budget Optimization**
- Cost-effective food selection
- Bulk buying recommendations
- Seasonal price considerations
- Student-friendly pricing

## 📱 Mobile Responsive

- Optimized for mobile devices
- Touch-friendly interface
- Swipe gestures support
- Mobile-first design approach

## 🔧 Technical Stack

### **Frontend**
- HTML5 with semantic markup
- Tailwind CSS for styling
- Vanilla JavaScript (ES6+)
- CSS3 animations and transitions
- Responsive design principles

### **Backend**
- Node.js with Express.js
- Nodemailer for email functionality
- CORS for cross-origin requests
- Compression for performance
- Morgan for logging

### **Features**
- RESTful API design
- Error handling and validation
- Environment variable configuration
- Modular code structure
- Performance optimization

## 🎯 Target Audience

- **Rwandan Students**: University and high school students
- **Weight Gain Goals**: Healthy weight gain for underweight students
- **Budget-Conscious**: Students with limited budgets
- **Health-Focused**: Students wanting to improve their nutrition
- **Study-Focused**: Students needing energy for studies

## 📈 Future Enhancements

- [ ] User authentication and profiles
- [ ] Progress tracking and analytics
- [ ] Social features and sharing
- [ ] Mobile app development
- [ ] Integration with fitness trackers
- [ ] AI-powered meal recommendations
- [ ] Local market price integration
- [ ] Nutritionist consultation booking

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 👨‍💻 Author

**Kevin Nizigiyimana**
- Email: nizykevin98@gmail.com
- Focus: Student nutrition and health

## 🙏 Acknowledgments

- Rwandan nutrition guidelines
- Local food pricing data
- Student health research
- Modern web design principles

---

**Made with ❤️ for Rwandan students who want to gain weight healthily!**