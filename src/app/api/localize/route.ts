import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';

interface LocalizationRequest {
  content: string;
  languages: string[];
  contentType?: string;
}

interface LocalizationResult {
  language: string;
  languageName: string;
  localizedContent: string;
  culturalNotes?: string;
  model: string;
  provider: string;
  processingTime: number;
}

// Language configurations with culturally appropriate models
const LANGUAGE_CONFIGS = {
  french: {
    name: 'French',
    code: 'fr',
    model: 'meta-llama/llama-3.3-70b-instruct',
    provider: 'deepinfra',
    culturalContext: 'France and francophone regions',
  },
  spanish: {
    name: 'Spanish',
    code: 'es',
    model: 'meta-llama/llama-3.3-70b-instruct',
    provider: 'deepinfra',
    culturalContext: 'Spain and Latin America',
  },
  german: {
    name: 'German',
    code: 'de',
    model: 'meta-llama/llama-3.3-70b-instruct',
    provider: 'deepinfra',
    culturalContext: 'Germany, Austria, and Switzerland',
  },
  chinese: {
    name: 'Chinese (Simplified)',
    code: 'zh',
    model: 'deepseek/deepseek-chat',
    provider: 'deepinfra',
    culturalContext: 'Mainland China',
  },
  japanese: {
    name: 'Japanese',
    code: 'ja',
    model: 'meta-llama/llama-3.3-70b-instruct',
    provider: 'deepinfra',
    culturalContext: 'Japan',
  },
  arabic: {
    name: 'Arabic',
    code: 'ar',
    model: 'meta-llama/llama-3.3-70b-instruct',
    provider: 'deepinfra',
    culturalContext: 'Middle East and North Africa',
  },
  portuguese: {
    name: 'Portuguese',
    code: 'pt',
    model: 'meta-llama/llama-3.3-70b-instruct',
provider: 'deepinfra',
    culturalContext: 'Brazil and Portugal',
  },
  russian: {
    name: 'Russian',
    code: 'ru',
    model: 'meta-llama/llama-3.3-70b-instruct',
    provider: 'deepinfra',
    culturalContext: 'Russia and surrounding regions',
  },
  hindi: {
    name: 'Hindi',
    code: 'hi',
    model: 'meta-llama/llama-3.3-70b-instruct',
    provider: 'deepinfra',
    culturalContext: 'India',
  },
  italian: {
    name: 'Italian',
    code: 'it',
    model: 'meta-llama/llama-3.3-70b-instruct',
    provider: 'deepinfra',
    culturalContext: 'Italy',
  },
};

async function localizeContent(
  content: string,
  languageKey: string,
  contentType: string,
  apiKey: string,
  apiUrl: string
): Promise<LocalizationResult> {
  const startTime = Date.now();
  const config = LANGUAGE_CONFIGS[languageKey as keyof typeof LANGUAGE_CONFIGS];

  if (!config) {
    throw new Error(`Unsupported language: ${languageKey}`);
  }

  const systemPrompt = `You are an expert localization specialist for ${config.name} language and culture (${config.culturalContext}).

Your task is to localize content from English to ${config.name}, ensuring cultural adaptation, not just literal translation.

Key responsibilities:
1. Translate the content accurately while maintaining its intent and tone
2. Adapt idioms, jokes, cultural references, and metaphors to be culturally appropriate for ${config.culturalContext}
3. Consider local customs, values, and sensitivities
4. Adjust formality levels based on cultural norms
5. Use natural phrasing that native speakers would use
6. Adapt examples, measurements, or references to be locally relevant

After the localized content, provide cultural notes in English explaining any significant adaptations you made and why.

Format your response as JSON:
{
  "localizedContent": "The fully localized text in ${config.name}",
  "culturalNotes": "Brief explanation of any cultural adaptations made (in English)"
}`;

  const userPrompt = `Content Type: ${contentType}

Original English Content:
${content}

Please localize this content for ${config.name}-speaking audiences in ${config.culturalContext}.`;

  try {
    const response = await axios.post(
      `${apiUrl}/v1/chat/completions`,
      {
        model: config.model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        max_tokens: 2000,
        temperature: 0.7,
        provider: config.provider,
      },
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
      }
    );

    const processingTime = Date.now() - startTime;
    const aiResponse = response.data.choices[0].message.content;

    // Try to parse JSON response
    let localizedContent = '';
    let culturalNotes = '';

    try {
      const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        localizedContent = parsed.localizedContent || aiResponse;
        culturalNotes = parsed.culturalNotes || '';
      } else {
        localizedContent = aiResponse;
      }
    } catch {
      localizedContent = aiResponse;
    }

    return {
      language: languageKey,
      languageName: config.name,
      localizedContent,
      culturalNotes,
      model: config.model,
      provider: config.provider,
      processingTime,
    };
  } catch (error) {
    // Enhanced error logging with detailed information
    console.error(`\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
    console.error(`❌ Error localizing to ${config.name}`);
    console.error(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);

    if (axios.isAxiosError(error)) {
      console.error(`🔴 HTTP Status: ${error.response?.status || 'N/A'}`);
      console.error(`🔴 Status Text: ${error.response?.statusText || 'N/A'}`);
      console.error(`🔴 Error Code: ${error.code || 'N/A'}`);
      console.error(`🔴 Error Message: ${error.message}`);

      if (error.response?.data) {
        console.error(`🔴 API Response Data:`, JSON.stringify(error.response.data, null, 2));
      }

      if (error.config) {
        console.error(`🔴 Request URL: ${error.config.url}`);
        console.error(`🔴 Request Method: ${error.config.method?.toUpperCase()}`);
        console.error(`🔴 Model: ${config.model}`);
        console.error(`🔴 Provider: ${config.provider}`);

        // Don't log the full API key, just confirm if it exists
        const authHeader = error.config.headers?.Authorization;
        console.error(`🔴 Auth Header Present: ${authHeader ? 'Yes (Bearer ***...)' : 'No'}`);
      }

      // Specific error messages based on status code
      if (error.response?.status === 403) {
        console.error(`\n⚠️  403 FORBIDDEN - Possible causes:`);
        console.error(`   • Invalid or expired API key`);
        console.error(`   • Insufficient permissions for the requested model`);
        console.error(`   • API key not authorized for provider: ${config.provider}`);
        console.error(`   • Rate limit or quota exceeded`);
      } else if (error.response?.status === 401) {
        console.error(`\n⚠️  401 UNAUTHORIZED - Possible causes:`);
        console.error(`   • Missing API key`);
        console.error(`   • Invalid API key format`);
      } else if (error.response?.status === 429) {
        console.error(`\n⚠️  429 TOO MANY REQUESTS - Possible causes:`);
        console.error(`   • Rate limit exceeded`);
        console.error(`   • Too many concurrent requests`);
      } else if (error.response?.status === 500) {
        console.error(`\n⚠️  500 INTERNAL SERVER ERROR - Possible causes:`);
        console.error(`   • Provider API is down`);
        console.error(`   • Model temporarily unavailable`);
      }
    } else {
      console.error(`🔴 Non-Axios Error:`, error);
    }

    console.error(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`);

    // Create detailed error message for the user
    let errorMessage = `Failed to localize to ${config.name}`;
    if (axios.isAxiosError(error)) {
      const status = error.response?.status;
      const statusText = error.response?.statusText;
      const apiError = error.response?.data?.error || error.response?.data?.message;

      if (status === 403) {
        errorMessage += ` - API request forbidden (403). Check API key permissions for model: ${config.model}`;
      } else if (status === 401) {
        errorMessage += ` - Unauthorized (401). Check API key validity`;
      } else if (status === 429) {
        errorMessage += ` - Rate limit exceeded (429). Please try again later`;
      } else if (status) {
        errorMessage += ` - HTTP ${status}${statusText ? ` ${statusText}` : ''}`;
      }

      if (apiError) {
        errorMessage += ` - ${apiError}`;
      }
    }

    throw new Error(errorMessage);
  }
}

export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.NEXT_PUBLIC_GATEWAYZ_API_KEY;
    const apiUrl = process.env.NEXT_PUBLIC_GATEWAYZ_API_URL || 'https://api.gatewayz.ai';

    if (!apiKey) {
      return NextResponse.json(
        { error: 'API key not configured' },
        { status: 500 }
      );
    }

    const body: LocalizationRequest = await request.json();
    const { content, languages, contentType = 'General Marketing' } = body;

    if (!content || !languages || languages.length === 0) {
      return NextResponse.json(
        { error: 'Content and at least one language are required' },
        { status: 400 }
      );
    }

    // Process all localizations in parallel - showcasing Gatewayz's orchestration
    const localizationPromises = languages.map((language) =>
      localizeContent(content, language, contentType, apiKey, apiUrl)
    );

    const results = await Promise.allSettled(localizationPromises);

    const successfulResults: LocalizationResult[] = [];
    const errors: { language: string; error: string }[] = [];

    results.forEach((result, index) => {
      if (result.status === 'fulfilled') {
        successfulResults.push(result.value);
      } else {
        const languageKey = languages[index];
        const config = LANGUAGE_CONFIGS[languageKey as keyof typeof LANGUAGE_CONFIGS];
        errors.push({
          language: languageKey,
          error: result.reason.message || 'Unknown error',
        });

        // Log summary of failed language
        console.error(`❌ Failed: ${config?.name || languageKey} - ${result.reason.message || 'Unknown error'}`);
      }
    });

    // Log final summary
    console.log(`\n📊 Localization Summary:`);
    console.log(`   ✅ Successful: ${successfulResults.length}/${languages.length}`);
    console.log(`   ❌ Failed: ${errors.length}/${languages.length}`);
    if (successfulResults.length > 0) {
      console.log(`   🌍 Languages completed: ${successfulResults.map(r => r.languageName).join(', ')}`);
    }
    if (errors.length > 0) {
      console.log(`   🚫 Languages failed: ${errors.map(e => {
        const config = LANGUAGE_CONFIGS[e.language as keyof typeof LANGUAGE_CONFIGS];
        return config?.name || e.language;
      }).join(', ')}`);
    }
    console.log('');

    return NextResponse.json({
      success: true,
      results: successfulResults,
      errors: errors.length > 0 ? errors : undefined,
      totalProcessed: successfulResults.length,
      totalRequested: languages.length,
    });
  } catch (error) {
    console.error('Error in localization API:', error);
    return NextResponse.json(
      { error: 'Failed to process localization request' },
      { status: 500 }
    );
  }
}
