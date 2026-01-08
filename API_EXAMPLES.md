# 📚 API Usage Examples

This document shows how the Localized Content Creator uses the Gatewayz AI API.

## 🔑 Authentication

All requests require a Bearer token in the Authorization header:

```typescript
headers: {
  'Authorization': `Bearer ${process.env.NEXT_PUBLIC_GATEWAYZ_API_KEY}`,
  'Content-Type': 'application/json'
}
```

## 1. Get Available Models

### Endpoint
```
GET https://api.gatewayz.ai/v1/models
```

### Example Request

```typescript
const response = await axios.get('https://api.gatewayz.ai/v1/models', {
  headers: {
    'Authorization': `Bearer ${apiKey}`,
  },
  params: {
    limit: 100,
    gateway: 'all',
  },
});
```

### Query Parameters

| Parameter | Type | Description | Default |
|-----------|------|-------------|---------|
| `provider` | string | Filter by provider | null |
| `limit` | integer | Limit results | 50 |
| `offset` | integer | Offset for pagination | 0 |
| `include_huggingface` | boolean | Include HF metrics | false |
| `gateway` | string | Gateway to use | 'openrouter' |

### Example Response

```json
[
  {
    "id": "meta-llama/llama-3.3-70b-instruct",
    "name": "Llama 3.3 70B Instruct",
    "provider": "deepinfra",
    "pricing": { ... },
    "context_length": 8192
  },
  // ... more models
]
```

## 2. Chat Completions (Localization)

### Endpoint
```
POST https://api.gatewayz.ai/v1/chat/completions
```

### Single Language Example

```typescript
const response = await axios.post(
  'https://api.gatewayz.ai/v1/chat/completions',
  {
    model: 'meta-llama/llama-3.3-70b-instruct',
    messages: [
      {
        role: 'system',
content: 'You are an expert localization specialist for French...'
      },
      {
        role: 'user',
        content: 'Localize this content: "Break a leg with your fitness goals!"'
      }
    ],
    max_tokens: 2000,
    temperature: 0.7,
    provider: 'deepinfra',
  },
  {
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
  }
);
```

### Request Body Parameters

| Parameter | Type | Required | Description | Default |
|-----------|------|----------|-------------|---------|
| `model` | string | Yes | Model identifier | - |
| `messages` | array | Yes | Conversation messages | - |
| `max_tokens` | integer | No | Max tokens to generate | 950 |
| `temperature` | number | No | Sampling temperature | 1 |
| `top_p` | number | No | Nucleus sampling | 1 |
| `frequency_penalty` | number | No | Frequency penalty | 0 |
| `presence_penalty` | number | No | Presence penalty | 0 |
| `stream` | boolean | No | Enable streaming | false |
| `provider` | string | No | Specific provider | null |

### Example Response

```json
{
  "id": "chatcmpl-xxx",
  "object": "chat.completion",
  "created": 1234567890,
  "model": "meta-llama/llama-3.3-70b-instruct",
  "choices": [
    {
      "index": 0,
      "message": {
        "role": "assistant",
        "content": "{\"localizedContent\": \"Bonne chance avec vos objectifs de fitness!\", \"culturalNotes\": \"...\"}"
      },
      "finish_reason": "stop"
    }
  ],
  "usage": {
    "prompt_tokens": 150,
    "completion_tokens": 75,
    "total_tokens": 225
  }
}
```

## 3. Parallel Localization (Multiple Languages)

### Implementation Strategy

```typescript
// Define language configurations
const LANGUAGE_CONFIGS = {
  french: {
    model: 'meta-llama/llama-3.3-70b-instruct',
    provider: 'deepinfra',
  },
  chinese: {
    model: 'deepseek/deepseek-chat',
    provider: 'deepinfra',
  },
  // ... more languages
};

// Create parallel promises
const localizationPromises = languages.map((language) => {
  const config = LANGUAGE_CONFIGS[language];

  return axios.post(
    'https://api.gatewayz.ai/v1/chat/completions',
    {
      model: config.model,
      provider: config.provider,
      messages: [ /* ... */ ],
      // ... other parameters
    },
    { headers: { /* ... */ } }
  );
});

// Execute all in parallel
const results = await Promise.allSettled(localizationPromises);

// Handle mixed success/failure
results.forEach((result) => {
  if (result.status === 'fulfilled') {
    // Success - process result
    const data = result.value.data;
  } else {
    // Failure - handle error
    console.error(result.reason);
  }
});
```

### Why Promise.allSettled?

```typescript
// ❌ Promise.all - one failure stops everything
try {
  const results = await Promise.all(promises);
} catch (error) {
  // If ANY request fails, you get nothing
}

// ✅ Promise.allSettled - graceful degradation
const results = await Promise.allSettled(promises);
// You get both successes and failures
// Can show partial results to user
```

## 4. Error Handling

### Robust Error Handling Pattern

```typescript
async function localizeContent(
  content: string,
  language: string
): Promise<LocalizationResult> {
  try {
    const response = await axios.post(/* ... */);

    // Parse AI response
    const aiResponse = response.data.choices[0].message.content;

    // Try to extract JSON
    try {
      const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          localizedContent: parsed.localizedContent,
          culturalNotes: parsed.culturalNotes,
          // ... other fields
        };
      }
    } catch {
      // Fallback to raw response
      return {
        localizedContent: aiResponse,
        culturalNotes: '',
      };
    }

  } catch (error) {
    console.error(`Error localizing to ${language}:`, error);
    throw new Error(`Failed to localize to ${language}`);
  }
}
```

### API Error Response Format

```json
{
  "error": {
    "message": "Invalid API key",
    "type": "authentication_error",
    "code": "invalid_api_key"
  }
}
```

## 5. Rate Limiting and Optimization

### Batch Processing Strategy

```typescript
// Process in batches to respect rate limits
const BATCH_SIZE = 5;

for (let i = 0; i < languages.length; i += BATCH_SIZE) {
  const batch = languages.slice(i, i + BATCH_SIZE);
  const batchPromises = batch.map(lang => localizeContent(content, lang));
  const batchResults = await Promise.allSettled(batchPromises);

  // Process batch results
  results.push(...batchResults);

  // Optional: delay between batches
  if (i + BATCH_SIZE < languages.length) {
    await new Promise(resolve => setTimeout(resolve, 100));
  }
}
```

### Retry Logic

```typescript
async function withRetry<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3
): Promise<T> {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      if (i === maxRetries - 1) throw error;

      // Exponential backoff
      await new Promise(resolve =>
        setTimeout(resolve, Math.pow(2, i) * 1000)
      );
    }
  }
  throw new Error('Max retries exceeded');
}

// Usage
const result = await withRetry(() =>
  localizeContent(content, language)
);
```

## 6. Streaming Responses (Optional)

### Enable Streaming

```typescript
const response = await axios.post(
  'https://api.gatewayz.ai/v1/chat/completions',
  {
    model: 'meta-llama/llama-3.3-70b-instruct',
    messages: [ /* ... */ ],
    stream: true, // Enable streaming
    provider: 'deepinfra',
  },
  {
    headers: { /* ... */ },
    responseType: 'stream', // Important for Axios
  }
);

// Process stream
response.data.on('data', (chunk) => {
  const lines = chunk.toString().split('\n');
  for (const line of lines) {
    if (line.startsWith('data: ')) {
      const data = JSON.parse(line.slice(6));
      const content = data.choices[0]?.delta?.content;
      if (content) {
        // Update UI with streaming content
        console.log(content);
      }
    }
  }
});
```

## 7. Cost Optimization

### Monitor Token Usage

```typescript
const response = await axios.post(/* ... */);

// Track token usage
const usage = response.data.usage;
console.log(`Tokens used: ${usage.total_tokens}`);
console.log(`Prompt tokens: ${usage.prompt_tokens}`);
console.log(`Completion tokens: ${usage.completion_tokens}`);

// Calculate cost (example)
const costPerToken = 0.0001; // Example rate
const cost = usage.total_tokens * costPerToken;
console.log(`Request cost: $${cost.toFixed(4)}`);
```

### Optimize Prompt Length

```typescript
// ❌ Verbose system prompt
const verbosePrompt = `
  You are a highly skilled professional localization specialist...
  [500 words of instructions]
`;

// ✅ Concise system prompt
const concisePrompt = `
  Expert localization specialist for French. Adapt idioms culturally.
  Return JSON: {localizedContent: "...", culturalNotes: "..."}
`;
// Saves tokens = saves money
```

## 8. Testing

### Unit Test Example

```typescript
import { describe, it, expect, vi } from 'vitest';

describe('Localization API', () => {
  it('should localize content to French', async () => {
    const mockAxios = vi.spyOn(axios, 'post').mockResolvedValue({
      data: {
        choices: [{
          message: {
            content: JSON.stringify({
              localizedContent: 'Bonne chance!',
              culturalNotes: 'Adapted "break a leg"'
            })
          }
        }]
      }
    });

    const result = await localizeContent(
      'Break a leg!',
      'french',
      'General Marketing'
    );

    expect(result.localizedContent).toBe('Bonne chance!');
    expect(mockAxios).toHaveBeenCalledTimes(1);
  });
});
```

### Integration Test

```typescript
describe('API Integration', () => {
  it('should handle multiple languages in parallel', async () => {
    const languages = ['french', 'spanish', 'german'];
    const content = 'Test content';

    const results = await Promise.allSettled(
      languages.map(lang => localizeContent(content, lang, 'Test'))
    );

    // All should succeed
    expect(results.every(r => r.status === 'fulfilled')).toBe(true);

    // Should complete in reasonable time (parallel)
    // (This would be measured in the actual test)
  });
});
```

## 9. Environment Configuration

### Development

```env
# .env.development
NEXT_PUBLIC_GATEWAYZ_API_KEY=gw_dev_xxxxxxxxxxxxx
NEXT_PUBLIC_GATEWAYZ_API_URL=https://api.gatewayz.ai
NODE_ENV=development
```

### Production

```env
# .env.production
NEXT_PUBLIC_GATEWAYZ_API_KEY=gw_prod_xxxxxxxxxxxxx
NEXT_PUBLIC_GATEWAYZ_API_URL=https://api.gatewayz.ai
NODE_ENV=production
```

### Environment Variable Validation

```typescript
function validateEnv() {
  const required = [
    'NEXT_PUBLIC_GATEWAYZ_API_KEY',
    'NEXT_PUBLIC_GATEWAYZ_API_URL',
  ];

  for (const key of required) {
    if (!process.env[key]) {
      throw new Error(`Missing required environment variable: ${key}`);
    }
  }
}
```

## 10. Production Checklist

- [ ] API key is in environment variables (not hardcoded)
- [ ] Error handling for all API calls
- [ ] Graceful degradation (Promise.allSettled)
- [ ] Token usage monitoring
- [ ] Rate limit handling
- [ ] Timeout configuration
- [ ] Retry logic for transient failures
- [ ] Logging for debugging
- [ ] Cost tracking
- [ ] User feedback during processing

## 📚 Additional Resources

- [Gatewayz API Documentation](https://gatewayz.ai/docs)
- [OpenAI Chat Completions Spec](https://platform.openai.com/docs/api-reference/chat)
- [Axios Documentation](https://axios-http.com/docs/intro)
- [Promise.allSettled MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/allSettled)

---

**For more examples, check the source code in `/src/app/api/localize/route.ts`**
