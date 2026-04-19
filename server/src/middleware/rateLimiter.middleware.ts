import rateLimit from 'express-rate-limit'

const jsonHandler = (
  _req: import('express').Request,
  res: import('express').Response,
) => {
  res.status(429).json({
    success: false,
    message: 'Too many requests. Please try again later.',
    errors: [],
  })
}

// globalLimiter limits all requests to 200 per 15 minutes per IP.

export const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  handler: jsonHandler,
})

// authLimiter restricts login and register routes to 5 requests per 15 minutes per IP to prevent brute-force attacks.

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  handler: jsonHandler,
})

// apiLimiter caps authenticated API routes at 100 requests per 15 minutes per IP.

export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  handler: jsonHandler,
})

// strictAuthLimiter enforces 3 requests per hour per IP for sensitive actions like password reset and email verification.
export const strictAuthLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 3,
  standardHeaders: true,
  legacyHeaders: false,
  handler: jsonHandler,
})
