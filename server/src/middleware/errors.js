// The one error shape of docs/api/README.md, and the one handler that writes it.
import multer from 'multer';

export class ApiError extends Error {
  constructor(status, code, message, fields = {}, details = {}) {
    super(message);
    this.status = status;
    this.body = { error: { code, message, fields, details } };
  }
}

export const fail = (...args) => { throw new ApiError(...args); };
export const missing = () => fail(404, 'not_found', 'The requested record was not found.');
export const forbidden = (message = 'This account cannot access that resource.') => fail(403, 'forbidden', message);
export function validate(fields) {
  if (Object.keys(fields).length) fail(400, 'validation', 'Check the highlighted fields.', fields);
}

// A JSON body must be an object; no body at all counts as an empty one.
export function jsonBody(req) {
  const body = req.body;
  if (body === undefined) return {};
  if (!body || typeof body !== 'object' || Array.isArray(body)) fail(400, 'bad_body', 'Send a JSON object.');
  return body;
}

export function notFoundHandler(req, res, next) {
  next(new ApiError(404, 'not_found', 'The requested record was not found.'));
}

const cvTooLarge = 'Choose a PDF no larger than 5 MB.';

function toApiError(error) {
  if (error instanceof ApiError) return error;
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') return new ApiError(400, 'validation', 'Check the highlighted fields.', { cv: cvTooLarge });
    return new ApiError(400, 'validation', 'Check the highlighted fields.', { [error.field || 'cv']: 'Send one CV file in the field cv.' });
  }
  if (error?.type === 'entity.parse.failed') return new ApiError(400, 'bad_body', 'Send a JSON object.');
  if (error?.type === 'entity.too.large') return new ApiError(413, 'too_large', 'The request is too large.');
  if (error?.status === 400 || error?.statusCode === 400) return new ApiError(400, 'bad_body', 'The request body cannot be read.');
  return null;
}

// Express recognises an error handler by its four parameters.
// eslint-disable-next-line no-unused-vars
export function errorHandler(error, req, res, next) {
  let known = toApiError(error);
  if (!known) {
    console.error('Unexpected error on', req.method, req.path, '-', error?.message);
    known = new ApiError(500, 'server_error', 'Unexpected server error.');
  }
  if (res.headersSent) return res.end();
  res.status(known.status).json(known.body);
}
