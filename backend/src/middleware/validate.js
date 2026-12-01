import { AppError } from '../utils/errors.js';

export function validate(schema) {
  return (req, _res, next) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      const issues = parsed.error.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message,
      }));
      return next(new AppError(400, 'Validation failed', issues));
    }
    req.body = parsed.data;
    return next();
  };
}
