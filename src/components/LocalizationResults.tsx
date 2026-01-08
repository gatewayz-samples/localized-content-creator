"use client";

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Copy, Check, Clock, Cpu, Info, Sparkles, Download } from 'lucide-react';
import { toast } from 'sonner';

interface LocalizationResult {
  language: string;
  languageName: string;
  localizedContent: string;
  culturalNotes?: string;
  model: string;
  provider: string;
  processingTime: number;
}

interface LocalizationResultsProps {
  results: LocalizationResult[];
  originalContent: string;
}

const LANGUAGE_FLAGS: Record<string, string> = {
  french: '🇫🇷',
  spanish: '🇪🇸',
  german: '🇩🇪',
  chinese: '🇨🇳',
  japanese: '🇯🇵',
  arabic: '🇸🇦',
  portuguese: '🇧🇷',
  russian: '🇷🇺',
  hindi: '🇮🇳',
  italian: '🇮🇹',
};

export function LocalizationResults({ results, originalContent }: LocalizationResultsProps) {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const handleCopy = (content: string, index: number) => {
    navigator.clipboard.writeText(content);
    setCopiedIndex(index);
    toast.success('Copied to clipboard!');
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleDownloadAll = () => {
    let content = `LOCALIZED CONTENT RESULTS\n`;
    content += `Generated: ${new Date().toLocaleString()}\n`;
    content += `Total Languages: ${results.length}\n\n`;
    content += `${'='.repeat(80)}\n\n`;
    content += `ORIGINAL CONTENT (English)\n`;
    content += `${'='.repeat(80)}\n\n`;
    content += `${originalContent}\n\n`;

    results.forEach((result, index) => {
      content += `${'='.repeat(80)}\n`;
      content += `${index + 1}. ${result.languageName.toUpperCase()}\n`;
      content += `${'='.repeat(80)}\n\n`;
      content += `Localized Content:\n`;
      content += `${'-'.repeat(40)}\n`;
      content += `${result.localizedContent}\n\n`;

      if (result.culturalNotes) {
        content += `Cultural Notes:\n`;
        content += `${'-'.repeat(40)}\n`;
        content += `${result.culturalNotes}\n\n`;
      }

      content += `Model: ${result.model}\n`;
      content += `Provider: ${result.provider}\n`;
      content += `Processing Time: ${result.processingTime}ms\n\n`;
    });

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `localized-content-${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('Downloaded all results!');
  };

  const totalProcessingTime = results.reduce((sum, r) => sum + r.processingTime, 0);
  const avgProcessingTime = Math.round(totalProcessingTime / results.length);

  return (
    <div className="space-y-6">
      {/* Summary Header */}
      <Card className="shadow-xl border-green-200 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950 dark:to-emerald-950">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2 text-green-700 dark:text-green-300">
                <Sparkles className="w-6 h-6" />
                Localization Complete!
              </CardTitle>
              <CardDescription className="mt-2">
                Successfully localized content into {results.length} {results.length === 1 ? 'language' : 'languages'}
              </CardDescription>
            </div>
            <Button
              onClick={handleDownloadAll}
              variant="outline"
              className="gap-2"
            >
              <Download className="w-4 h-4" />
              Download All
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-3 bg-white dark:bg-gray-800 rounded-lg">
              <p className="text-2xl font-bold text-blue-600">{results.length}</p>
              <p className="text-xs text-gray-600 dark:text-gray-400">Languages</p>
            </div>
            <div className="text-center p-3 bg-white dark:bg-gray-800 rounded-lg">
              <p className="text-2xl font-bold text-purple-600">{avgProcessingTime}ms</p>
              <p className="text-xs text-gray-600 dark:text-gray-400">Avg Time</p>
            </div>
            <div className="text-center p-3 bg-white dark:bg-gray-800 rounded-lg">
              <p className="text-2xl font-bold text-green-600">{totalProcessingTime}ms</p>
              <p className="text-xs text-gray-600 dark:text-gray-400">Total Time</p>
            </div>
            <div className="text-center p-3 bg-white dark:bg-gray-800 rounded-lg">
              <p className="text-2xl font-bold text-orange-600">Parallel</p>
              <p className="text-xs text-gray-600 dark:text-gray-400">Execution</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results Tabs */}
      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle>Localized Versions</CardTitle>
          <CardDescription>
            Click on each language tab to view the culturally adapted content
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue={results[0]?.language} className="w-full">
            <TabsList className="grid w-full grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2 h-auto p-2">
              {results.map((result) => (
                <TabsTrigger
                  key={result.language}
                  value={result.language}
                  className="flex items-center gap-2 data-[state=active]:bg-blue-100 dark:data-[state=active]:bg-blue-900"
                >
                  <span className="text-xl">{LANGUAGE_FLAGS[result.language]}</span>
                  <span className="hidden sm:inline">{result.languageName}</span>
                </TabsTrigger>
              ))}
            </TabsList>

            {results.map((result, index) => (
              <TabsContent key={result.language} value={result.language} className="mt-6 space-y-4">
                {/* Localized Content */}
                <div className="relative">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-3xl">{LANGUAGE_FLAGS[result.language]}</span>
                      <h3 className="text-xl font-semibold">{result.languageName} Version</h3>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleCopy(result.localizedContent, index)}
                      className="gap-2"
                    >
                      {copiedIndex === index ? (
                        <>
                          <Check className="w-4 h-4" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          Copy
                        </>
                      )}
                    </Button>
                  </div>

                  <div className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 rounded-lg border-2 border-blue-200 dark:border-blue-800">
                    <div className="prose prose-sm dark:prose-invert max-w-none">
                      <p className="whitespace-pre-wrap text-base leading-relaxed">
                        {result.localizedContent}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Cultural Notes */}
                {result.culturalNotes && (
                  <Card className="border-amber-200 bg-amber-50 dark:bg-amber-950">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm flex items-center gap-2 text-amber-700 dark:text-amber-300">
                        <Info className="w-4 h-4" />
                        Cultural Adaptation Notes
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                        {result.culturalNotes}
                      </p>
                    </CardContent>
                  </Card>
                )}

                {/* Technical Details */}
                <div className="grid md:grid-cols-3 gap-3">
                  <Card>
                    <CardContent className="pt-4">
                      <div className="flex items-center gap-2 mb-1">
                        <Cpu className="w-4 h-4 text-blue-500" />
                        <p className="text-xs font-medium text-gray-500">AI Model</p>
                      </div>
                      <p className="text-sm font-mono">{result.model.split('/').pop()}</p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="pt-4">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant="outline" className="text-xs">
                          {result.provider}
                        </Badge>
                        <p className="text-xs font-medium text-gray-500">Provider</p>
                      </div>
                      <p className="text-sm capitalize">{result.provider}</p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="pt-4">
                      <div className="flex items-center gap-2 mb-1">
                        <Clock className="w-4 h-4 text-green-500" />
                        <p className="text-xs font-medium text-gray-500">Processing Time</p>
                      </div>
                      <p className="text-sm font-semibold">{result.processingTime}ms</p>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>

      {/* How It Works */}
      <Card className="shadow-xl bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-950 dark:to-pink-950">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-600" />
            Gatewayz AI Orchestration
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-gray-700 dark:text-gray-300">
            This demonstration showcases Gatewayz's ability to orchestrate multiple AI models in parallel:
          </p>
          <ul className="list-disc list-inside space-y-2 text-sm text-gray-700 dark:text-gray-300">
            <li>Each language uses an AI model optimized for that specific linguistic and cultural context</li>
            <li>All localizations run in parallel, maximizing efficiency</li>
            <li>Cultural adaptation goes beyond literal translation - idioms, jokes, and references are adapted</li>
            <li>Different providers and models are seamlessly integrated through Gatewayz's unified API</li>
          </ul>
          <div className="flex flex-wrap gap-2 mt-4">
            <Badge variant="secondary">Parallel Execution</Badge>
            <Badge variant="secondary">Cultural Intelligence</Badge>
            <Badge variant="secondary">Multi-Model Orchestration</Badge>
            <Badge variant="secondary">Unified API</Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
