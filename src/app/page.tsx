"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Loader2, Globe, Sparkles, Languages, CheckCircle2, AlertCircle } from 'lucide-react';
import { LocalizationResults } from '@/components/LocalizationResults';

const LANGUAGES = [
  { key: 'french', name: 'French', flag: '🇫🇷' },
  { key: 'spanish', name: 'Spanish', flag: '🇪🇸' },
  { key: 'german', name: 'German', flag: '🇩🇪' },
  { key: 'chinese', name: 'Chinese (Simplified)', flag: '🇨🇳' },
  { key: 'japanese', name: 'Japanese', flag: '🇯🇵' },
  { key: 'arabic', name: 'Arabic', flag: '🇸🇦' },
  { key: 'portuguese', name: 'Portuguese', flag: '🇧🇷' },
  { key: 'russian', name: 'Russian', flag: '🇷🇺' },
  { key: 'hindi', name: 'Hindi', flag: '🇮🇳' },
  { key: 'italian', name: 'Italian', flag: '🇮🇹' },
];

const CONTENT_TYPES = [
  'General Marketing',
  'Product Description',
  'Social Media Post',
  'Email Campaign',
  'Website Copy',
  'Press Release',
  'Advertisement',
];

interface LocalizationResult {
  language: string;
  languageName: string;
  localizedContent: string;
  culturalNotes?: string;
  model: string;
  provider: string;
  processingTime: number;
}

export default function Home() {
  const [content, setContent] = useState('');
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>(['french', 'chinese', 'arabic']);
  const [contentType, setContentType] = useState('General Marketing');
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<LocalizationResult[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleLanguageToggle = (languageKey: string) => {
    setSelectedLanguages((prev) =>
      prev.includes(languageKey)
        ? prev.filter((l) => l !== languageKey)
        : [...prev, languageKey]
    );
  };

  const handleSelectAll = () => {
    if (selectedLanguages.length === LANGUAGES.length) {
      setSelectedLanguages([]);
    } else {
      setSelectedLanguages(LANGUAGES.map((l) => l.key));
    }
  };

  const handleLocalize = async () => {
    if (!content.trim()) {
      setError('Please enter content to localize');
      return;
    }

    if (selectedLanguages.length === 0) {
      setError('Please select at least one language');
      return;
    }

    setIsLoading(true);
    setError(null);
    setResults(null);

    try {
      const response = await fetch('/api/localize', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          content,
          languages: selectedLanguages,
          contentType,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to localize content');
      }

      const data = await response.json();
      setResults(data.results);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const exampleContent = `Introducing our revolutionary new smartwatch that keeps you connected, healthy, and stylish.

Break a leg with your fitness goals! Our advanced health tracking monitors your heart rate, sleep patterns, and activity levels 24/7. With a battery that lasts longer than a New York minute, you'll never miss a beat.

Join thousands of happy customers who've already jumped on the bandwagon. Limited time offer: Get 20% off your first purchase!`;

  const handleLoadExample = () => {
    setContent(exampleContent);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl shadow-lg">
              <Globe className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Localized Content Creator
            </h1>
          </div>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Transform your content into culturally adapted versions across multiple languages with AI-powered localization
          </p>
          <div className="flex items-center justify-center gap-2 mt-4">
            <Badge variant="secondary" className="gap-1">
              <Sparkles className="w-3 h-3" />
              Powered by Gatewayz AI
            </Badge>
            <Badge variant="secondary" className="gap-1">
              <Languages className="w-3 h-3" />
              10 Languages
            </Badge>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          {/* Input Section */}
          <Card className="shadow-xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span>Original Content</span>
              </CardTitle>
              <CardDescription>
                Enter your English content (marketing copy, product description, etc.)
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="content-type" className="mb-2 block">Content Type</Label>
                <select
                  id="content-type"
                  value={contentType}
                  onChange={(e) => setContentType(e.target.value)}
                  className="w-full px-3 py-2 border rounded-md bg-background"
                >
                  {CONTENT_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <Label htmlFor="content">Your Content</Label>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleLoadExample}
                    className="text-xs"
                  >
                    Load Example
                  </Button>
                </div>
                <Textarea
                  id="content"
                  placeholder="Enter your content here... Try including idioms or cultural references to see how they're adapted!"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="min-h-[300px] resize-none"
                />
                <p className="text-xs text-gray-500 mt-1">
                  {content.length} characters
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Language Selection */}
          <Card className="shadow-xl">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Target Languages</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleSelectAll}
                >
                  {selectedLanguages.length === LANGUAGES.length ? 'Deselect All' : 'Select All'}
                </Button>
              </CardTitle>
              <CardDescription>
                Choose languages for localization (AI models optimized per language)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid sm:grid-cols-2 gap-3">
                {LANGUAGES.map((language) => (
                  <div
                    key={language.key}
                    className={`flex items-center space-x-3 p-3 rounded-lg border-2 transition-all cursor-pointer hover:bg-accent ${
                      selectedLanguages.includes(language.key)
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-950'
                        : 'border-gray-200'
                    }`}
                    onClick={() => handleLanguageToggle(language.key)}
                  >
                    <Checkbox
                      id={language.key}
                      checked={selectedLanguages.includes(language.key)}
                      onCheckedChange={() => handleLanguageToggle(language.key)}
                      onClick={(e) => e.stopPropagation()}
                    />
                    <Label
                      htmlFor={language.key}
                      className="flex items-center gap-2 cursor-pointer flex-1"
                    >
                      <span className="text-2xl">{language.flag}</span>
                      <span className="font-medium">{language.name}</span>
                    </Label>
                    {selectedLanguages.includes(language.key) && (
                      <CheckCircle2 className="w-4 h-4 text-blue-500" />
                    )}
                  </div>
                ))}
              </div>

              <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950 dark:to-purple-950 rounded-lg">
                <p className="text-sm font-medium mb-2">Selected: {selectedLanguages.length} languages</p>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Each language uses AI models optimized for cultural context and linguistic accuracy
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Action Button */}
        <div className="flex justify-center mb-8">
          <Button
            onClick={handleLocalize}
            disabled={isLoading || !content.trim() || selectedLanguages.length === 0}
            size="lg"
            className="px-8 py-6 text-lg shadow-lg bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Localizing Content...
              </>
            ) : (
              <>
                <Globe className="w-5 h-5 mr-2" />
                Localize to {selectedLanguages.length} {selectedLanguages.length === 1 ? 'Language' : 'Languages'}
              </>
            )}
          </Button>
        </div>

        {/* Error Display */}
        {error && (
          <Card className="mb-8 border-red-300 bg-red-50 dark:bg-red-950">
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
                <AlertCircle className="w-5 h-5" />
                <p className="font-medium">{error}</p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Results Section */}
        {results && results.length > 0 && (
          <LocalizationResults results={results} originalContent={content} />
        )}
      </div>
    </div>
  );
}
