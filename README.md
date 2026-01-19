# 🌴 AI Travel Planner

An intelligent travel planning application that generates personalized itineraries using AI.

## ✨ Features

- ✅ **Smart AI Itineraries**: Generate custom travel plans based on your preferences
- ✅ **Flexible Inputs**: Choose destination, budget, duration, travel type, and interests
- ✅ **Date Selection**: Pick your departure date for tailored planning
- ✅ **Comprehensive Plans**: Get day-by-day activities, flights, hotels, and budget breakdown
- ✅ **Budget Tracking**: Visual breakdown of expenses with category-wise spending
- ✅ **Responsive Design**: Beautiful UI that works on mobile, tablet, and desktop

## 🚀 Tech Stack

- **Framework**: Next.js 16 with App Router
- **Language**: TypeScript 5
- **Styling**: Tailwind CSS 4
- **UI Components**: shadcn/ui (Radix UI)
- **AI**: z-ai-web-dev-sdk (Large Language Model)
- **Icons**: Lucide React

## 📦 How to Use

1. **Enter Your Travel Details**:
   - Destination (e.g., Goa, Jaipur, Kerala)
   - Budget range: ₹5,000 - ₹2,00,000
   - Number of days: 1-15
   - Travel type: Solo, Couple, or Family
   - Interests: Beach, Adventure, Food, History, Culture, Nature, Nightlife, Shopping
   - Departure date: Pick when you want to travel

2. **Generate AI Itinerary**:
   - Click "Generate AI Itinerary" button
   - Wait for AI to create your personalized plan
   - Takes 30-60 seconds depending on complexity

3. **Explore Your Itinerary**:
   - **Day Plan**: See day-by-day activities with times, locations, and costs
   - **Flights**: View outbound and return flight details
   - **Hotels**: Check hotel recommendations with amenities and pricing
   - **Budget**: Analyze complete budget breakdown with visual progress bars

4. **Reset and Start Over**:
   - Click "New Trip" to plan another destination
   - All fields reset for fresh planning

## 🎨 Features

- **Gradient Design**: Beautiful amber/orange theme
- **Smooth Animations**: Loading spinners and transitions
- **Tab Navigation**: Easy switching between itinerary sections
- **Badge System**: Color-coded status indicators (within budget/over budget)
- **Date Badges**: Each day shows its planned date
- **Interactive Forms**: Intuitive inputs with validation
- **Responsive Layout**: Optimized for all screen sizes

## 🛠️ Error Handling

- **Graceful Degradation**: Shows appropriate messages when data is incomplete
- **Timeout Handling**: User-friendly alerts for long AI responses
- **Type Safety**: Comprehensive TypeScript type checking
- **Validation**: Input validation before API calls

## 📱 Responsive Breakpoints

- Mobile: < 768px
- Tablet: 768px - 1024px
- Desktop: > 1024px

## 🌐 Deployment

This project is designed to deploy on:
- Netlify
- Vercel
- Any Node.js hosting platform

## 📝 License

Built with ❤️ using Next.js and AI

---

**Note**: The AI-generated itineraries are suggestions. Always verify travel details with official sources before booking.
