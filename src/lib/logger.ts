/**
 * Structured JSON logger for CA Navigator.
 * OpenClaw parses these logs — format must stay consistent.
 * Never use console.log() anywhere else in the codebase.
 */

type LogLevel = 'error' | 'warn' | 'info' | 'debug';

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  product: string;
  service: string;
  action: string;
  message: string;
  user_id?: string;
  request_id?: string;
  duration_ms?: number;
  error?: { name: string; message: string; stack?: string };
  metadata?: Record<string, unknown>;
}

interface LogContext {
  user_id?: string;
  request_id?: string;
  duration_ms?: number;
  error?: Error | { name: string; message: string };
  metadata?: Record<string, unknown>;
}

function write(level: LogLevel, service: string, action: string, message: string, ctx: LogContext = {}) {
  if (level === 'debug' && process.env.LOG_LEVEL !== 'debug') return;

  const entry: LogEntry = {
    timestamp: new Date().toISOString(),
    level,
    product: 'ca_navigator',
    service,
    action,
    message,
  };

  if (ctx.user_id)     entry.user_id     = ctx.user_id;
  if (ctx.request_id)  entry.request_id  = ctx.request_id;
  if (ctx.duration_ms !== undefined) entry.duration_ms = ctx.duration_ms;
  if (ctx.metadata)    entry.metadata    = ctx.metadata;

  if (ctx.error) {
    const e = ctx.error instanceof Error ? ctx.error : ctx.error;
    entry.error = {
      name:    e.name,
      message: e.message,
      ...(process.env.NODE_ENV !== 'production' && (e as Error).stack ? { stack: (e as Error).stack } : {}),
    };
  }

  // In production: write structured JSON; in dev: readable format
  if (process.env.NODE_ENV === 'production') {
    process.stdout.write(JSON.stringify(entry) + '\n');
  } else {
    const color = { error: '\x1b[31m', warn: '\x1b[33m', info: '\x1b[36m', debug: '\x1b[90m' }[level];
    console.log(`${color}[${level.toUpperCase()}]\x1b[0m ${action} — ${message}`, ctx.metadata ?? '');
  }
}

function createLogger(service: string) {
  return {
    info:  (action: string, message: string, ctx?: LogContext) => write('info',  service, action, message, ctx),
    warn:  (action: string, message: string, ctx?: LogContext) => write('warn',  service, action, message, ctx),
    error: (action: string, message: string, ctx?: LogContext) => write('error', service, action, message, ctx),
    debug: (action: string, message: string, ctx?: LogContext) => write('debug', service, action, message, ctx),
  };
}

export const logger = createLogger('api');
export { createLogger };
