# 📧 Email Setup Guide

## **Current Status:**
The email feature is now ready! It will show you the email content in the console, and you can configure it to send real emails.

## **Option 1: Quick Test (No Setup Required)**
1. Open your meal planner
2. Click "Email Me This Plan"
3. Check the terminal/console where the server is running
4. You'll see the complete email content with HTML formatting

## **Option 2: Send Real Emails (Gmail Setup)**

### **Step 1: Enable 2-Factor Authentication**
1. Go to your Google Account settings
2. Enable 2-Factor Authentication
3. Generate an "App Password" for this application

### **Step 2: Create Environment File**
Create a `.env` file in your project folder:
```bash
# Email Configuration
GMAIL_USER=your-email@gmail.com
GMAIL_APP_PASSWORD=your-16-character-app-password

# Server Configuration
PORT=3000
NODE_ENV=development
```

### **Step 3: Restart Server**
```bash
node server-node12.js
```

### **Step 4: Test Email**
1. Open your meal planner
2. Generate a meal plan
3. Click "Email Me This Plan"
4. Check your email inbox!

## **Option 3: Use SendGrid (Professional)**

### **Step 1: Get SendGrid API Key**
1. Sign up at sendgrid.com
2. Create an API key
3. Add to your `.env` file:

```bash
SENDGRID_API_KEY=your-sendgrid-api-key
SENDGRID_FROM_EMAIL=noreply@yourdomain.com
```

## **📧 What You'll Receive:**

The email includes:
- ✅ Beautiful HTML formatting
- ✅ Complete weekly meal plan
- ✅ Shopping list with prices
- ✅ Nutrition summary
- ✅ Professional design

## **🔧 Troubleshooting:**

### **If emails don't send:**
1. Check the console for error messages
2. Verify your Gmail app password is correct
3. Make sure 2FA is enabled on your Google account
4. Check your spam folder

### **If you see "Gmail not configured":**
- The email content will be shown in the console
- This is normal if you haven't set up Gmail yet

## **🎯 Quick Start (Recommended):**

1. **For immediate testing:** Just use the app - emails will show in console
2. **For real emails:** Set up Gmail with app password
3. **For production:** Use SendGrid

---

**Your meal planner now has full email functionality!** 🎉