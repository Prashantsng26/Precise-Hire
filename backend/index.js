import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import uploadRouter from './routes/upload.js';
import screenRouter from './routes/screen.js';
import emailRouter from './routes/email.js';
import pipelineRouter from './routes/pipeline.js';
import authRouter from './routes/auth.js';
import jobsRouter from './routes/jobs.js';
import { requireAuth } from './middleware/auth.js';
import { getDashboardStats } from './services/dynamoService.js';
import { parseTrustProxy, parseCorsOrigins } from './utils/serverConfig.js';

const app = express();

// Configure 'trust proxy' when running behind reverse proxies (e.g. Render, AWS ALB, Nginx, Vercel) via TRUST_PROXY
const trustProxy = parseTrustProxy(process.env.TRUST_PROXY);
if (trustProxy !== false) {
  app.set('trust proxy', trustProxy);
}

const DEFAULT_CORS_ORIGINS = [
  'http://localhost:5173',
  'https://precise-hire-tau.vercel.app'
];

app.use(cors({
  origin: parseCorsOrigins(process.env.CORS_ORIGINS, DEFAULT_CORS_ORIGINS),
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true
}));

app.use(helmet());

// Health route is defined before rate limiters to remain exempt from rate limiting
app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'PreciseHire API' }));
app.get('/api/ai-info', (req, res) => {
  const models = [process.env.LLM_PRIMARY_MODEL, process.env.LLM_FALLBACK_MODEL]
    .filter((model, index, list) => model && list.indexOf(model) === index);
  res.setHeader('Cache-Control', 'public, max-age=300');
  return res.json({
    provider: process.env.AI_PROVIDER_NAME || 'Configured external AI provider',
    models
  });
});

// Global rate limiter: 100 requests per 15 minutes per IP
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({ success: false, error: 'Too many requests, please try again later' });
  }
});
app.use(globalLimiter);

// Strict rate limiter: 10 requests per 15 minutes per IP
const strictLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({ success: false, error: 'Too many requests, please try again later' });
  }
});

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

app.use('/api/auth', authRouter);

app.post('/api/upload', requireAuth, strictLimiter);
app.use('/api/upload', requireAuth, uploadRouter);

app.post('/api/screen', requireAuth, strictLimiter);
app.use('/api/screen', requireAuth, screenRouter);

app.use('/api/email', requireAuth, strictLimiter, emailRouter);
app.use('/api/pipeline', requireAuth, pipelineRouter);
app.use('/api/jobs', requireAuth, jobsRouter);

app.get('/api/dashboard/stats', requireAuth, async (req, res) => {
  try {
    const stats = await getDashboardStats(req.user.id);
    res.json({ success: true, ...stats });
  } catch (e) {
    res.status(500).json({ success: false, error: e.message });
  }
});

app.use((err, req, res, next) => {
  console.error('Error:', err.message);
  res.status(500).json({ success: false, error: err.message });
});

const PORT = process.env.PORT || 5000;
if (process.env.NODE_ENV !== 'test') {
  const server = app.listen(PORT, () => {
    console.log(`PreciseHire backend running on port ${PORT}`);
  });
  server.timeout = 600000;
}

export default app;
