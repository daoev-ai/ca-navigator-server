import 'dotenv/config';
import { z } from 'zod';
import { randomUUID } from 'crypto';
import express, { type Request, type Response, type NextFunction } from 'express';
import helmet from 'helmet';
import cors from 'cors';

import { pool } from './db';
import { logger } from './lib/logger';
import { errorHandler } from './middleware/errorHandler';

// Routes
import authRoutes    from './routes/auth';
import profileRoutes from './routes/profiles';
import auditRoutes   from './routes/audit';
import logRoutes     from './routes/logs';
import codeRoutes    from './routes/codes';
import advisorRoutes from './routes/advisor';

// ── 1. Validate environment variables at startup ──────────────────────────────
const EnvSchema = z.object({
  NODE_ENV:             z.enum(['development', 'production', 'test']).default('development'),
  PORT:                 z.string().transform(Number).pipe(z.number().positive()).default('3001' as never),
  POSTGRES_HOST:        z.string().min(1),
  POSTGRES_PORT:        z.string().default('5432'),
  POSTGRES_DB:          z.string().min(1),
  POSTGRES_USER:        z.string().min(1),
  POSTGRES_PASSWORD:    z.string().min(1),
  JWT_SECRET:           z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
  JWT_REFRESH_SECRET:   z.string().min(32, 'JWT_REFRESH_SECRET must be at least 32 characters'),
  CLIENT_URL:           z.string().url('CLIENT_URL must be a valid URL'),
});

const envResult = EnvSchema.safeParse(process.env);
if (!envResult.success) {
  console.error('FATAL: Environment validation failed:');
  console.error(envResult.error.flatten().fieldErrors);
  process.exit(1);
}
const config = envResult.data;

// ── 2. Check DB connectivity before starting HTTP server ──────────────────────
async function checkDatabase() {
  try {
    await pool.query('SELECT 1');
    logger.info('server.startup', 'Database connection verified');
  } catch (err) {
    logger.error('server.startup', 'FATAL: Cannot connect to database', {
      error: err instanceof Error ? err : new Error(String(err)),
    });
    process.exit(1);
  }
}

// ── 3. Build Express app ──────────────────────────────────────────────────────
const app = express();

app.use(helmet());
app.use(cors({ origin: config.CLIENT_URL, credentials: true }));
app.use(express.json());

// Request ID middleware — attach unique ID to every request
app.use((req: Request & { requestId?: string }, _res: Response, next: NextFunction) => {
  req.requestId = (req.headers['x-request-id'] as string) || randomUUID();
  next();
});

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/api/auth',     authRoutes);
app.use('/api/profiles', profileRoutes);
app.use('/api/audit',    auditRoutes);
app.use('/api/logs',     logRoutes);
app.use('/api/codes',    codeRoutes);
app.use('/api/advisor',  advisorRoutes);

// ── Health check ──────────────────────────────────────────────────────────────
app.get('/api/health', async (_req: Request, res: Response) => {
  let dbStatus = 'connected';
  try {
    await pool.query('SELECT 1');
  } catch {
    dbStatus = 'disconnected';
  }
  const ok = dbStatus === 'connected';
  res.status(ok ? 200 : 503).json({
    status: ok ? 'ok' : 'degraded',
    timestamp: new Date().toISOString(),
    version: process.env.npm_package_version ?? '1.0.0',
    database: dbStatus,
  });
});

// ── Global error handler (must be last) ──────────────────────────────────────
app.use(errorHandler);

// ── Start ─────────────────────────────────────────────────────────────────────
async function start() {
  await checkDatabase();
  app.listen(config.PORT, () => {
    logger.info('server.startup', `Server running on port ${config.PORT}`, {
      metadata: { port: config.PORT, env: config.NODE_ENV },
    });
  });
}

start();

export default app;
