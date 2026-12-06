// PostgreSQL text cannot hold a null character: a value holding one is refused on its own field
// before any route reads it, instead of reaching the database and failing there.
import { ApiError } from './errors.js';

const nullMessage = 'Remove the null character.';

// The fields holding a null character, named as the contract names them (positions.1.title).
function nullFields(value, name, found) {
  if (typeof value === 'string') {
    if (value.includes('\u0000')) found[name || 'body'] = nullMessage;
  } else if (value && typeof value === 'object') {
    for (const [key, inner] of Object.entries(value)) {
      if (key.includes('\u0000')) found[name || key] = nullMessage;
      else nullFields(inner, name ? name + '.' + key : key, found);
    }
  }
  return found;
}

export function checkText(value) {
  const fields = nullFields(value, '', {});
  if (Object.keys(fields).length) throw new ApiError(400, 'validation', 'Check the highlighted fields.', fields);
}

// For JSON bodies, after express.json().
export function rejectNullCharacters(req, res, next) {
  checkText(req.body);
  next();
}
