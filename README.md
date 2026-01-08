# 🌍 Localized Content Creator

An AI-powered localization platform that transforms English content into culturally adapted versions across 10 languages. Built with Next.js and powered by **Gatewayz AI** orchestration.

![Localized Content Creator](https://images.unsplash.com/photo-1526815823724-d0f0c6c2e7e8?w=1200&h=400&fit=crop)

## ✨ Features

### 🎯 Intelligent Localization
- **Cultural Adaptation**: Goes beyond literal translation to adapt idioms, jokes, and cultural references
- **10 Languages Supported**: French, Spanish, German, Chinese, Japanese, Arabic, Portuguese, Russian, Hindi, and Italian
- **Context-Aware**: Understands content type (marketing, product descriptions, social media, etc.)

### 🚀 Gatewayz AI Orchestration
- **Parallel Processing**: All languages are processed simultaneously for maximum efficiency
- **Multi-Model Strategy**: Each language uses AI models optimized for that specific linguistic and cultural context
- **Unified API**: Seamlessly integrates different providers and models through Gatewayz's unified interface

### 🎨 Modern UI/UX
- **Responsive Design**: Works beautifully on desktop, tablet, and mobile
- **Real-time Feedback**: Loading states, progress indicators, and instant notifications
- **Interactive Results**: Tabbed interface to view each localized version
- **Cultural Notes**: Explanations of significant adaptations made for each language
- **Export Functionality**: Download all localizations in a single text file

## 🏗️ Architecture

### Technology Stack
- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI + shadcn/ui
- **API Integration**: Axios
- **Notifications**: Sonner

### API Structure

#### `/api/models`
- Fetches available AI models from Gatewayz
- Supports filtering by provider and gateway
- Returns comprehensive model information

#### `/api/localize`
- Main localization endpoint
- Accepts content, target languages, and content type
- Orchestrates parallel requests to multiple AI models
- Returns localized content with cultural notes

### Language-Model Mapping

Each language is paired with AI models optimized for that region:

| Language | Model | Provider | Cultural Context |
|----------|-------|----------|------------------|
| French | Llama 3.3 70B | DeepInfra | France & Francophone regions |
| Spanish | Llama 3.3 70B | DeepInfra | Spain & Latin America |
| German | Llama 3.3 70B | DeepInfra | Germany, Austria, Switzerland |
| Chinese | DeepSeek Chat | DeepInfra | Mainland China |
| Japanese | Llama 3.3 70B | DeepInfra | Japan |
| Arabic | Llama 3.3 70B | DeepInfra | Middle East & North Africa |
| Portuguese | Llama 3.3 70B | DeepInfra | Brazil & Portugal |
| Russian | Llama 3.3 70B | DeepInfra | Russia & surrounding regions |
| Hindi | Llama 3.3 70B | DeepInfra | India |
| Italian | Llama 3.3 70B | DeepInfra | Italy |

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ or Bun
- Gatewayz API key

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd localized-content-creator
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   bun install
   ```

3. **Configure environment variables**

   Create a `.env` file in the root directory:
   ```env
   NEXT_PUBLIC_GATEWAYZ_API_KEY=your_gatewayz_api_key_here
   NEXT_PUBLIC_GATEWAYZ_API_URL=https://api.gatewayz.ai
   ```

4. **Run the development server**
   ```bash
   npm run dev
   # or
   bun dev
   ```

5. **Open your browser**

   Navigate to [http://localhost:3000](http://localhost:3000)

## 📖 Usage

### Basic Workflow

1. **Enter Content**: Paste or type your English content in the input area
2. **Select Content Type**: Choose the appropriate category (Marketing, Product Description, etc.)
3. **Choose Languages**: Select one or more target languages (up to 10)
4. **Click "Localize"**: The app will process all languages in parallel
5. **Review Results**: View each localized version with cultural notes
6. **Copy or Download**: Copy individual results or download all at once

### Example Content

Try the built-in example that includes idioms and cultural references:
- "Break a leg" → Adapted to culturally appropriate expressions
- "Jump on the bandwagon" → Localized to regional equivalents
- "Longer than a New York minute" → Adapted to local contexts

## 🎯 Use Cases

### Marketing Teams
- Quickly create multilingual campaigns
- Ensure cultural sensitivity across markets
- Maintain brand voice in different languages

### E-commerce
- Localize product descriptions
- Adapt promotional content
- Create region-specific messaging

### Content Creators
- Expand reach to international audiences
- Culturally adapt social media posts
- Create localized email campaigns

### Global Businesses
- Localize press releases
- Adapt corporate communications
- Create region-specific advertisements

## 🔧 Configuration

### Adding New Languages

1. Update the `LANGUAGE_CONFIGS` in `/src/app/api/localize/route.ts`:
   ```typescript
   korean: {
     name: 'Korean',
     code: 'ko',
     model: 'meta-llama/llama-3.3-70b-instruct',
     provider: 'deepinfra',
     culturalContext: 'South Korea',
   }
   ```

2. Add to the `LANGUAGES` array in `/src/app/page.tsx`:
   ```typescript
   { key: 'korean', name: 'Korean', flag: '🇰🇷' }
   ```

3. Add to `LANGUAGE_FLAGS` in `/src/components/LocalizationResults.tsx`:
   ```typescript
   korean: '🇰🇷'
   ```

### Customizing AI Models

Modify the model configuration in `/src/app/api/localize/route.ts` to use different AI models or providers available through Gatewayz.

## 🌟 Key Differentiators

### 1. Cultural Intelligence
Unlike simple translation services, this app provides:
- Idiom adaptation
- Cultural reference localization
- Tone and formality adjustments
- Regional sensitivity

### 2. Parallel Orchestration
- All languages processed simultaneously
- Optimized for speed and efficiency
- Demonstrates Gatewayz's multi-model capabilities

### 3. Transparency
- Shows which AI model was used for each language
- Displays processing time and provider information
- Provides cultural adaptation notes

### 4. Professional Output
- Clean, formatted results
- Export functionality
- Copy-to-clipboard for easy integration

## 📊 Performance

- **Parallel Processing**: All languages are processed concurrently
- **Average Processing Time**: ~2-4 seconds per language
- **Total Time**: Same as single language (thanks to parallel execution)
- **Scalability**: Can handle 1-10 languages with consistent performance

## 🛠️ Development

### Project Structure
```
src/
├── app/
│   ├── api/
│   │   ├── localize/
│   │   │   └── route.ts       # Main localization API
│   │   └── models/
│   │       └── route.ts       # Models listing API
│   ├── layout.tsx             # Root layout with metadata
│   ├── page.tsx               # Main application page
│   └── globals.css            # Global styles
├── components/
│   ├── LocalizationResults.tsx # Results display component
│   └── ui/                    # shadcn/ui components
└── lib/
    └── utils.ts               # Utility functions
```

### API Endpoints

**POST `/api/localize`**
```typescript
Request:
{
  content: string;
  languages: string[];
  contentType?: string;
}

Response:
{
  success: boolean;
  results: LocalizationResult[];
  errors?: { language: string; error: string }[];
  totalProcessed: number;
  totalRequested: number;
}
```

**GET `/api/models`**
```typescript
Response: Model[]
```

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📝 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- **Gatewayz AI**: For providing the unified AI model orchestration platform
- **shadcn/ui**: For the beautiful UI components
- **Radix UI**: For accessible component primitives
- **Vercel**: For Next.js and deployment platform

## 📧 Support

For issues, questions, or suggestions, please open an issue on GitHub.

---

**Built with ❤️ using Gatewayz AI**
# localized-content-creator
