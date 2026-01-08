# 🚀 Quick Setup Guide

## Step 1: Configure Your Gatewayz API Key

1. Open the `.env` file in the root directory
2. Replace `your_gatewayz_api_key_here` with your actual Gatewayz API key:

```env
NEXT_PUBLIC_GATEWAYZ_API_KEY=gw_xxxxxxxxxxxxxxxxxxxxx
NEXT_PUBLIC_GATEWAYZ_API_URL=https://api.gatewayz.ai
```

## Step 2: Install Dependencies (if not already done)

```bash
bun install
# or
npm install
```

## Step 3: Run the Development Server

```bash
bun dev
# or
npm run dev
```

## Step 4: Open Your Browser

Navigate to [http://localhost:3000](http://localhost:3000)

## Step 5: Test the Application

1. Click "Load Example" to populate the input with sample content
2. Select a few target languages (French, Chinese, Arabic are pre-selected)
3. Click "Localize to X Languages"
4. Watch as the app processes all languages in parallel!
5. View the results in the tabbed interface
6. Read the cultural notes for each language
7. Copy or download the results

## 🔑 Getting a Gatewayz API Key

If you don't have a Gatewayz API key yet:

1. Visit [Gatewayz AI](https://gatewayz.ai)
2. Sign up for an account
3. Navigate to your API settings
4. Generate a new API key
5. Copy the key and add it to your `.env` file

## ✅ Verification Checklist

- [ ] `.env` file exists with your API key
- [ ] Dependencies are installed (`node_modules` folder exists)
- [ ] Development server starts without errors
- [ ] App loads at http://localhost:3000
- [ ] You can see the Localized Content Creator interface
- [ ] Example content loads when clicking "Load Example"
- [ ] Language selection works
- [ ] Localization process completes successfully
- [ ] Results display in tabbed interface
- [ ] Copy and download functions work

## 🐛 Troubleshooting

### Issue: "API key not configured" error
**Solution**: Make sure your `.env` file contains a valid `NEXT_PUBLIC_GATEWAYZ_API_KEY`

### Issue: "Failed to fetch models" error
**Solution**: Check your internet connection and verify your API key is valid

### Issue: Localization takes too long
**Solution**: This is normal for the first request. Subsequent requests should be faster due to model warm-up

### Issue: Some languages fail to localize
**Solution**: Check the console for specific error messages. Some models may be temporarily unavailable

### Issue: Port 3000 already in use
**Solution**: Either stop the process using port 3000, or run on a different port:
```bash
PORT=3001 bun dev
```

## 📱 Testing Different Content Types

Try localizing different types of content to see how the AI adapts:

### Marketing Copy (with idioms)
```
Break a leg with your fitness goals! Join thousands who've jumped on the bandwagon.
Limited time offer: Get 20% off!
```

### Product Description
```
Introducing the UltraComfort Office Chair - designed for professionals who demand
the best. Features ergonomic support, breathable mesh, and adjustable everything.
```

### Social Media Post
```
🎉 Big news! We're launching in 5 new countries next month. Can't wait to serve
you better! Drop a 👋 if you're excited! #GlobalExpansion #NewMarkets
```

### Email Campaign
```
Hi there! We noticed you left something in your cart. Don't let this deal slip
away - complete your purchase in the next 24 hours and get free shipping!
```

## 🎯 Expected Behavior

### Parallel Processing
- When you select multiple languages, they all process simultaneously
- Total processing time should be roughly the same as processing one language
- You'll see a loading indicator during processing

### Cultural Adaptation Examples
- **"Break a leg"** (English idiom) → Culturally appropriate expression in each language
- **"Jump on the bandwagon"** → Localized idiom or clear equivalent
- **"New York minute"** → Adapted to local context or removed if not translatable

### Results Display
- Each language gets its own tab
- Localized content is shown with proper formatting
- Cultural notes explain any significant adaptations
- Technical details show the model, provider, and processing time
- Copy button for easy clipboard access
- Download button for all results

## 🌟 Tips for Best Results

1. **Include cultural references**: The AI is better at showing adaptation when there are idioms to adapt
2. **Test multiple languages**: Select 3-5 languages to see parallel processing in action
3. **Try different content types**: Marketing copy shows more cultural adaptation than technical content
4. **Read cultural notes**: They explain the thoughtful adaptations made
5. **Compare results**: Look at how the same idiom is adapted differently across languages

## 📊 Performance Expectations

- **Single Language**: ~2-4 seconds
- **3 Languages (parallel)**: ~2-4 seconds total
- **10 Languages (parallel)**: ~3-5 seconds total

The power of parallel processing means you can localize to 10 languages in roughly the same time as 1!

## 🆘 Need Help?

- Check the [README.md](./README.md) for detailed documentation
- Review the code comments in the source files
- Open an issue on GitHub
- Contact Gatewayz support for API-related issues

---

**Happy Localizing! 🌍**
