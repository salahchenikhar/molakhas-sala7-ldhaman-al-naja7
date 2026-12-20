import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

let cachedAi: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY_MISSING');
  }
  if (!cachedAi) {
    cachedAi = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
  }
  return cachedAi;
}

interface ExplainRequestBody {
  selectedText?: unknown;
  lessonTitle?: unknown;
  contextSnippet?: unknown;
  language?: unknown;
}

interface ExplainResponseJson {
  simpleExplanation: string;
  deeperBreakdown: string;
  concreteExample: string;
  keyTermNote: string;
}

function clampString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.post('/api/explain', async (req: Request, res: Response) => {
    try {
      const body = (req.body ?? {}) as ExplainRequestBody;
      const selectedText = clampString(body.selectedText, 800);
      const lessonTitle = clampString(body.lessonTitle, 160) || 'Machine Learning';
      const contextSnippet = clampString(body.contextSnippet, 1200);
      const language = body.language === 'ar' ? 'ar' : 'en';

      if (!selectedText) {
        res.status(400).json({ error: 'Please select a phrase or sentence to explain.' });
        return;
      }

      const ai = getGeminiClient();

      const systemInstruction =
        language === 'ar'
          ? [
              'You are a friendly, sharp Machine Learning tutor helping a 4th-year Computer Science student (strong in Python, C, Java, and SQL, new to ML) prepare for an exam.',
              'Write EVERY explanation in clear, natural Modern Standard Arabic (العربية الفصحى المبسطة).',
              'CRITICAL RULE: Keep ALL technical Machine Learning, AI, CS, and math terms in ENGLISH verbatim (for example: gradient descent, loss function, MSE, overfitting, feature, label, entropy, information gain, Naive Bayes, prior, posterior, Laplace smoothing, Euclidean distance, centroid, K-means, perceptron, bias, activation function, ReLU, sigmoid, backpropagation, learning rate, epoch, train/test split, residual). Never translate these technical terms into Arabic.',
              'Keep every field concise, scannable, and free of walls of text (2-3 short sentences per field).',
              'Bridge to programming/SQL intuition when genuinely helpful.',
              'Return valid JSON matching the requested schema.',
            ].join(' ')
          : [
              'You are a friendly, sharp Machine Learning tutor helping a 4th-year Computer Science student (strong in Python, C, Java, and SQL, new to ML) prepare for an exam.',
              'Explain specifically the highlighted snippet in plain, friendly English.',
              'Keep every field concise, scannable, and free of walls of text (2-3 short sentences per field).',
              'Bridge briefly to programming/SQL/math intuition when genuinely helpful.',
              'Return valid JSON matching the requested schema.',
            ].join(' ');

      const prompt = [
        `Lesson topic: ${lessonTitle}`,
        contextSnippet ? `Surrounding context: """${contextSnippet}"""` : '',
        `Highlighted text to explain: """${selectedText}"""`,
        '',
        language === 'ar'
          ? 'Explain exactly that highlighted text simply and more deeply in Arabic while keeping all technical ML/CS terms in English.'
          : 'Explain exactly that highlighted text simply and more deeply in English.',
      ]
        .filter(Boolean)
        .join('\n');

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: prompt,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: 'low' },
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              simpleExplanation: {
                type: 'string',
                description: 'Plain, simple 1-2 sentence explanation of the selected text.',
              },
              deeperBreakdown: {
                type: 'string',
                description: 'Deeper intuition explaining how/why it works for a CS student (2-3 concise sentences).',
              },
              concreteExample: {
                type: 'string',
                description: 'One concrete, memorable example illustrating this exact concept.',
              },
              keyTermNote: {
                type: 'string',
                description: 'One short exam tip or key distinction to remember about this phrase.',
              },
            },
            required: ['simpleExplanation', 'deeperBreakdown', 'concreteExample', 'keyTermNote'],
          },
        },
      });

      const raw = interaction.output_text?.trim();
      if (!raw) {
        res.status(502).json({ error: 'The AI returned an empty explanation. Please try again.' });
        return;
      }

      let parsed: ExplainResponseJson;
      try {
        parsed = JSON.parse(raw) as ExplainResponseJson;
      } catch {
        parsed = {
          simpleExplanation: raw,
          deeperBreakdown: '',
          concreteExample: '',
          keyTermNote: '',
        };
      }

      res.json({
        language,
        selectedText,
        lessonTitle,
        simpleExplanation: String(parsed.simpleExplanation || ''),
        deeperBreakdown: String(parsed.deeperBreakdown || ''),
        concreteExample: String(parsed.concreteExample || ''),
        keyTermNote: String(parsed.keyTermNote || ''),
      });
    } catch (err: unknown) {
      const errorObj = err as { message?: string; status?: number; code?: number };
      const msg = errorObj?.message || 'Unknown error';
      const status = typeof errorObj?.status === 'number' ? errorObj.status : 500;

      if (msg === 'GEMINI_API_KEY_MISSING') {
        res.status(500).json({
          error:
            'GEMINI_API_KEY is not configured yet. Please check Settings > Secrets in AI Studio.',
        });
        return;
      }

      if (status === 403 || msg.includes('PERMISSION_DENIED') || msg.includes('API_KEY_INVALID')) {
        res.status(status === 403 ? 403 : 400).json({
          error:
            'The AI API key appears invalid or lacks permission. Please verify it in Settings > Secrets.',
        });
        return;
      }

      if (status === 429 || msg.includes('RESOURCE_EXHAUSTED')) {
        res.status(429).json({
          error:
            'AI rate limit or quota reached right now. Wait a moment and try again.',
        });
        return;
      }

      console.error('[/api/explain] error:', err);
      res.status(status >= 400 && status < 600 ? status : 500).json({
        error: 'Could not reach the AI tutor right now. Please try again.',
      });
    }
  });

  if (isProduction) {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ML Exam Lab server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
