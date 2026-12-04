import ApiError from '../utils/ApiError.js';

/**
 * Validate req[source] against a zod schema and replace it with the parsed value.
 * Errors are returned as { field: message } so forms can show them inline.
 */
export const validate =
  (schema, source = 'body') =>
  (req, _res, next) => {
    const result = schema.safeParse(req[source] ?? {});
    if (!result.success) {
      const fields = {};
      for (const issue of result.error.issues) {
        const key = issue.path.join('.') || '_';
        if (!fields[key]) fields[key] = issue.message;
      }
      throw ApiError.badRequest(Object.values(fields)[0] || 'Invalid input', fields);
    }
    if (source === 'query') req.validatedQuery = result.data;
    else req[source] = result.data;
    next();
  };
