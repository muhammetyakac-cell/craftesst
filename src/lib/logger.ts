import * as Sentry from '@sentry/nextjs';

type LogLevel = 'info' | 'warn' | 'error' | 'debug';

interface LoggerOptions {
  tags?: Record<string, string>;
  extra?: Record<string, any>;
  user?: { id: string; email?: string; [key: string]: any };
}

/**
 * Universal Logger Service
 * Routes logs to console in development, and to Sentry in production.
 */
class Logger {
  private log(level: LogLevel, message: string | Error, options?: LoggerOptions) {
    const isDev = process.env.NODE_ENV === 'development';
    const isError = message instanceof Error;
    const msgString = isError ? message.message : message;

    // 1. Console Logging (for development)
    if (isDev) {
      const prefix = `[${level.toUpperCase()}]`;
      switch (level) {
        case 'info':
          console.info(prefix, msgString, options?.extra || '');
          break;
        case 'warn':
          console.warn(prefix, msgString, options?.extra || '');
          break;
        case 'error':
          console.error(prefix, isError ? message : msgString, options?.extra || '');
          break;
        case 'debug':
          console.debug(prefix, msgString, options?.extra || '');
          break;
      }
      return;
    }

    // 2. Sentry Logging (for production)
    Sentry.withScope((scope) => {
      if (options?.tags) {
        scope.setTags(options.tags);
      }
      if (options?.extra) {
        scope.setExtras(options.extra);
      }
      if (options?.user) {
        scope.setUser(options.user);
      }

      if (level === 'error') {
        if (isError) {
          Sentry.captureException(message);
        } else {
          Sentry.captureException(new Error(msgString as string));
        }
      } else {
        const sentryLevel = level === 'warn' ? 'warning' : level as any;
        Sentry.captureMessage(msgString as string, sentryLevel);
      }
    });
  }

  info(message: string, options?: LoggerOptions) {
    this.log('info', message, options);
  }

  warn(message: string, options?: LoggerOptions) {
    this.log('warn', message, options);
  }

  error(error: Error | string, options?: LoggerOptions) {
    this.log('error', error, options);
  }

  debug(message: string, options?: LoggerOptions) {
    this.log('debug', message, options);
  }
}

export const logger = new Logger();
