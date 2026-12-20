import { rateLimit } from 'express-rate-limit';

const limiter = (minutes, limit, message, extra = {}) =>
  rateLimit({
    windowMs: minutes * 60_000,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { message },
    ...extra,
  });

export const apiLimiter = limiter(15, 600, 'Too many requests. Try again in a few minutes.');

// Only failed sign-ins count towards the limit.
export const loginLimiter = limiter(15, 8, 'Too many failed sign-ins. Try again in 15 minutes.', {
  skipSuccessfulRequests: true,
});

export const messageLimiter = limiter(60, 8, 'Too many messages sent. Try again in an hour.');
