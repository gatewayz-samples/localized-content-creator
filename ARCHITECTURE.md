# 🏗️ Architecture Overview

## System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         User Interface                           │
│                      (Next.js Frontend)                          │
│                                                                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │   Content    │  │  Language    │  │   Results    │         │
│  │    Input     │  │  Selection   │  │   Display    │         │
│  └──────────────┘  └──────────────┘  └──────────────┘         │
│                                                                  │
│  Components:                                                     │
│  - page.tsx (Main UI)                                           │
│  - LocalizationResults.tsx (Results)                            │
│  - shadcn/ui components                                         │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             │ HTTP Request
                             │ POST /api/localize
                             │
┌────────────────────────────▼────────────────────────────────────┐
│                      API Layer (Next.js)                         │
│                                                                  │
│  ┌──────────────────────────────────────────────────────┐      │
│  │              /api/localize/route.ts                   │      │
│  │                                                        │      │
│  │  1. Receive: { content, languages, contentType }      │      │
│  │  2. Validate input                                    │      │
│  │  3. Create parallel promises                          │      │
│  │  4. Execute Promise.allSettled()                      │      │
│  │  5. Handle mixed success/failure                      │      │
│  │  6. Return results                                    │      │
│  └──────────────────────────────────────────────────────┘      │
│                                                                  │
│  ┌──────────────────────────────────────────────────────┐      │
│  │              /api/models/route.ts                     │      │
│  │                                                        │      │
│  │  - Fetch available models                             │      │
│  │  - Filter by provider/gateway                         │      │
│  │  - Return model list                                  │      │
│  └──────────────────────────────────────────────────────┘      │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             │ Multiple Parallel Requests
                             │
         ┌───────────────────┼───────────────────┐
         │                   │                   │
         ▼                   ▼                   ▼
┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐
│   Gatewayz AI   │ │   Gatewayz AI   │ │   Gatewayz AI   │
│                 │ │                 │ │                 │
│   Language 1    │ │   Language 2    │ │   Language N    │
│   (French)      │ │   (Chinese)     │ │   (Arabic)      │
└────────┬────────┘ └────────┬────────┘ └────────┬────────┘
         │                   │                   │
         ▼                   ▼                   ▼
┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐
│  DeepInfra      │ │  DeepInfra      │ │  DeepInfra      │
│                 │ │                 │ │                 │
│  Llama 3.3 70B  │ │  DeepSeek Chat  │ │  Llama 3.3 70B  │
└─────────────────┘ └─────────────────┘ └─────────────────┘
```

## Data Flow

### 1. User Input Flow
```
User Input
    │
    ├─► Content: "Break a leg with your fitness goals!"
    ├─► Content Type: "General Marketing"
    └─► Languages: ["french", "chinese", "arabic"]
    │
    ▼
Frontend Validation
    │
    ▼
API Request
```

### 2. API Processing Flow
```
API Request
    │
    ├─► Validate Input
    │   ├─ Content not empty? ✓
    │   ├─ Languages selected? ✓
    │   └─ API key configured? ✓
    │
    ├─► Create Parallel Tasks
    │   ├─ Task 1: Localize to French
    │   ├─ Task 2: Localize to Chinese
    │   └─ Task 3: Localize to Arabic
    │
    ├─► Execute in Parallel (Promise.allSettled)
    │   ├─ All start simultaneously
    │   ├─ Independent execution
    │   └─ No blocking between tasks
    │
    ├─► Collect Results
    │   ├─ Success: French localization
    │   ├─ Success: Chinese localization
    │   └─ Success: Arabic localization
    │
    └─► Return Response
        ├─ results: [...]
        ├─ totalProcessed: 3
        └─ totalRequested: 3
```

### 3. Gatewayz API Flow
```
Each Language Task:
    │
    ├─► Select Model Config
    │   ├─ Model: meta-llama/llama-3.3-70b-instruct
    │   ├─ Provider: deepinfra
    │   └─ Context: France & Francophone regions
    │
    ├─► Build Prompt
    │   ├─ System: "Expert localization specialist..."
    │   └─ User: "Localize: [content]"
    │
    ├─► Make API Request
    │   POST https://api.gatewayz.ai/v1/chat/completions
    │   Headers: { Authorization: Bearer xxx }
    │   Body: { model, messages, temperature, ... }
    │
    ├─► Receive Response
    │   ├─ AI generated content
    │   ├─ Token usage stats
    │   └─ Processing metadata
    │
    ├─► Parse Response
    │   ├─ Extract JSON if present
    │   ├─ Parse localized content
    │   └─ Extract cultural notes
    │
    └─► Return Result
        ├─ localizedContent: "..."
        ├─ culturalNotes: "..."
        ├─ model: "..."
        ├─ provider: "..."
        └─ processingTime: 2350ms
```

## Component Architecture

### Frontend Components
```
src/app/page.tsx (Client Component)
│
├─► State Management
│   ├─ content: string
│   ├─ selectedLanguages: string[]
│   ├─ contentType: string
│   ├─ isLoading: boolean
│   ├─ results: LocalizationResult[] | null
│   └─ error: string | null
│
├─► UI Sections
│   ├─ Header (title, badges)
│   ├─ Input Section (content, type selector)
│   ├─ Language Selection (checkboxes)
│   ├─ Action Button (localize button)
│   └─ Results Section (conditional render)
│
└─► Event Handlers
    ├─ handleLanguageToggle()
    ├─ handleSelectAll()
    ├─ handleLocalize()
    └─ handleLoadExample()
```

```
src/components/LocalizationResults.tsx (Client Component)
│
├─► Props
│   ├─ results: LocalizationResult[]
│   └─ originalContent: string
│
├─► State
│   └─ copiedIndex: number | null
│
├─► UI Sections
│   ├─ Summary Card (statistics)
│   ├─ Language Tabs (results per language)
│   ├─ Content Display (localized text)
│   ├─ Cultural Notes (adaptation explanation)
│   └─ Technical Details (model, provider, time)
│
└─► Actions
    ├─ handleCopy()
    └─ handleDownloadAll()
```

### Backend Routes
```
src/app/api/localize/route.ts
│
├─► POST Handler
│   ├─ Request validation
│   ├─ API key check
│   ├─ Parallel processing orchestration
│   └─ Response formatting
│
└─► Helper Functions
    └─ localizeContent(content, language, type)
        ├─ Model selection
        ├─ Prompt construction
        ├─ API request
        ├─ Response parsing
        └─ Error handling
```

```
src/app/api/models/route.ts
│
└─► GET Handler
    ├─ API key check
    ├─ Fetch models from Gatewayz
    └─ Return model list
```

## Technology Stack Details

### Frontend
```
React 18.3.1
    │
    ├─► Next.js 15.3.0
    │   ├─ App Router
    │   ├─ Server Components
    │   ├─ Client Components
    │   └─ API Routes
    │
    ├─► TypeScript 5.x
    │   ├─ Type safety
    │   ├─ Interface definitions
    │   └─ Compile-time checks
    │
    ├─► Tailwind CSS 3.4.1
    │   ├─ Utility-first styling
    │   ├─ Responsive design
    │   └─ Dark mode support
    │
    └─► Component Libraries
        ├─ Radix UI (primitives)
        ├─ shadcn/ui (components)
        ├─ Lucide React (icons)
        └─ Sonner (toasts)
```

### Backend
```
Next.js API Routes
    │
    ├─► Runtime: Node.js
    │
    ├─► HTTP Client: Axios 1.7.9
    │   ├─ Promise-based
    │   ├─ Request/response interceptors
    │   └─ Automatic JSON transformation
    │
    └─► External API: Gatewayz AI
        ├─ OpenAI-compatible format
        ├─ Multiple model support
        ├─ Multiple provider support
        └─ Unified authentication
```

## Parallel Processing Architecture

### Sequential Processing (Traditional)
```
Time: ────────────────────────────────────────────►

Lang 1: [████████] 3s
Lang 2:          [████████] 3s
Lang 3:                   [████████] 3s

Total: 9 seconds
```

### Parallel Processing (Gatewayz)
```
Time: ────────────────────►

Lang 1: [████████] 3s
Lang 2: [████████] 3s
Lang 3: [████████] 3s

Total: 3 seconds (3× faster)
```

### Implementation
```typescript
// Sequential (slow)
const results = [];
for (const lang of languages) {
    const result = await localize(lang);
    results.push(result);
}
// Total time: N × avg_time

// Parallel (fast)
const promises = languages.map(lang => localize(lang));
const results = await Promise.allSettled(promises);
// Total time: max(individual_times)
```

## Error Handling Architecture

### Strategy: Graceful Degradation
```
Request: 10 languages
    │
    ├─► Parallel Execution
    │   ├─ Lang 1: Success ✓
    │   ├─ Lang 2: Success ✓
    │   ├─ Lang 3: Failure ✗
    │   ├─ Lang 4: Success ✓
    │   └─ ...
    │
    ├─► Collection
    │   ├─ Successes: 9
    │   └─ Failures: 1
    │
    └─► Response
        ├─ Show 9 successful results
        ├─ Log 1 failure
        └─ User sees partial success
```

### Promise.allSettled Benefits
```typescript
// Promise.all (all-or-nothing)
try {
    const results = await Promise.all(promises);
    // If ANY fails, NONE are returned
} catch (error) {
    // User gets nothing
}

// Promise.allSettled (graceful)
const results = await Promise.allSettled(promises);
// User gets all successes
// Failures are logged separately
```

## Security Architecture

### API Key Protection
```
Environment Variable (.env)
    │
    ├─► Never committed to git (.gitignore)
    ├─► Loaded at runtime
    └─► Used only in server-side code
    │
    ▼
Server-Side API Routes
    │
    ├─► API key accessed via process.env
    ├─► Never sent to client
    └─► Used in Authorization header
    │
    ▼
Gatewayz API
```

### Request Flow Security
```
Client (Browser)
    │
    ├─► Can only call /api/* routes
    ├─► Cannot access API key
    └─► Cannot call Gatewayz directly
    │
    ▼
Next.js API Routes (Server)
    │
    ├─► Validates requests
    ├─► Adds API key
    └─► Calls Gatewayz API
    │
    ▼
Gatewayz API (HTTPS only)
```

## Performance Optimization

### Parallel Execution
- **Benefit**: 10× speedup for 10 languages
- **Implementation**: Promise.allSettled()
- **Trade-off**: More concurrent requests

### Model Selection
- **Benefit**: Best model for each language
- **Implementation**: LANGUAGE_CONFIGS mapping
- **Trade-off**: Complexity in configuration

### Error Handling
- **Benefit**: Partial results on failure
- **Implementation**: Graceful degradation
- **Trade-off**: More complex error handling

## Scalability Considerations

### Horizontal Scaling
```
Add more languages:
    ├─► Update LANGUAGE_CONFIGS
    ├─► Add to LANGUAGES array
    ├─► Add to LANGUAGE_FLAGS
    └─► No code changes needed
```

### Vertical Scaling
```
Add more features:
    ├─► Streaming responses
    ├─► Caching layer
    ├─► Rate limiting
    └─► Use existing architecture
```

## Monitoring & Observability

### Built-in Metrics
```
Per Request:
    ├─► Processing time (ms)
    ├─► Model used
    ├─► Provider used
    └─► Success/failure status

Aggregated:
    ├─► Total processing time
    ├─► Average processing time
    ├─► Success rate
    └─► Languages processed
```

### Logging Points
```
1. API Request received
2. Parallel execution started
3. Each language result (success/failure)
4. Response sent
5. Errors caught and logged
```

## Deployment Architecture

### Development
```
Local Machine
    ├─► bun dev
    ├─► Hot reload
    └─► Local env variables
```

### Production (Vercel)
```
Vercel Edge Network
    │
    ├─► Static Assets (CDN)
    ├─► Server Components (Edge)
    ├─► API Routes (Serverless)
    └─► Environment Variables (Secure)
```

### Alternative: Docker
```
Dockerfile
    ├─► FROM node:18
    ├─► COPY package*.json
    ├─► RUN npm install
    ├─► COPY . .
    ├─► RUN npm build
    └─► CMD npm start
```

## Future Architecture Enhancements

### Caching Layer
```
Request → Check Cache → Cache Hit? → Return
                  ↓
                  └─→ Cache Miss → API Call → Update Cache → Return
```

### Rate Limiting
```
Request → Check Rate Limit → Within Limit? → Process
                       ↓
                       └─→ Exceeded → Return 429 Error
```

### Streaming Support
```
Request → Start Stream → Chunk 1 → Send
                    ↓
                    └─→ Chunk N → Complete
```

---

**This architecture demonstrates production-ready AI orchestration at scale.**
