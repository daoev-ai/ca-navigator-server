import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { errorHandler } from './middleware/errorHandler';

// Routes
import authRoutes from './routes/auth';
import profileRoutes from './routes/profiles';
import auditRoutes from './routes/audit';
import logRoutes from './routes/logs';
import codeRoutes from './routes/codes';
import advisorRoutes from './routes/advisor';

const app = express();
const PORT = process.env.PORT ?? 3001;

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL ?? 'http://localhost:3000', credentials: true }));
app.use(express.json());

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/api/auth',     authRoutes);
app.use('/api/profiles', profileRoutes);
app.use('/api/audit',    auditRoutes);
app.use('/api/logs',     logRoutes);
app.use('/api/codes',    codeRoutes);
app.use('/api/advisor',  advisorRoutes);

app.get('/health', (_req, res) => res.json({ status: 'ok' }));

// ── Global error handler (must be last) ──────────────────────────────────────
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

export default app;
