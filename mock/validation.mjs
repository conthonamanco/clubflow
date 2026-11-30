import { isTime, isDateTime } from './scheduling.mjs';

export const idValid = (value) => typeof value === 'string' && /^[a-zA-Z0-9_-]{1,64}$/.test(value);
export const emailValid = (value) => typeof value === 'string' && value.length <= 254 &&
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
export const textValid = (value, max, required = true) => typeof value === 'string' &&
  value.length <= max && (!required || Boolean(value.trim()));
export const uniqueList = (value, limit, test) => Array.isArray(value) && value.length <= limit &&
  new Set(value).size === value.length && value.every(test);
export const durations = [15, 20, 30];

export function campaignErrors(draft, publish, now = '') {
  const errors = {};
  function field(key, value, max) {
    if (publish && value === '') errors[key] = 'Required.';
    else if (!textValid(value, max, publish)) errors[key] = 'Enter text up to ' + max + ' characters.';
  }
  for (const [key, max] of Object.entries({ name: 120, club: 120, description: 4000, instructions: 4000 })) {
    field(key, draft[key], max);
  }
  for (const key of ['opensAt', 'closesAt']) {
    if (!isDateTime(draft[key]) && (publish || draft[key] !== '')) errors[key] = 'Enter a valid date and time.';
  }
  if (publish && !errors.opensAt && !errors.closesAt && draft.closesAt <= draft.opensAt) {
    errors.closesAt = 'Closing must be after opening.';
  } else if (publish && !errors.closesAt && draft.closesAt <= now) {
    errors.closesAt = 'Closing must be later than the current time, ' + now.replace('T', ' ') + '.';
  }
  for (const [key, max] of [['departments', 30], ['positions', 50]]) {
    const items = draft[key];
    if (!Array.isArray(items) || items.length > max || (publish && !items.length)) {
      errors[key] = 'Enter ' + (publish ? '1' : '0') + ' to ' + max + ' rows.';
      continue;
    }
    const seen = new Set();
    items.forEach((item, i) => {
      const at = key + '.' + i + '.';
      if (!item || !idValid(item.id) || seen.has(item.id)) {
        errors[at + 'id'] = 'Use a unique row ID.';
        return;
      }
      seen.add(item.id);
      if (key === 'departments') field(at + 'name', item.name, 120);
      else {
        field(at + 'title', item.title, 120);
        field(at + 'description', item.description, 4000);
        field(at + 'requirements', item.requirements, 4000);
        if (!(item.quota === null && !publish) &&
          (!Number.isInteger(item.quota) || item.quota < 1 || item.quota > 1000)) {
          errors[at + 'quota'] = 'Enter a whole number from 1 to 1000.';
        }
        if (!(item.departmentId === '' && !publish) &&
          !draft.departments?.some?.((department) => department?.id === item.departmentId)) {
          errors[at + 'departmentId'] = 'Choose a department.';
        }
      }
    });
  }
  return errors;
}

export function setupErrors(body, setup, positions) {
  const errors = {};
  if (!durations.includes(body.duration)) errors.duration = 'Choose 15, 20 or 30 minutes.';
  if (!uniqueList(body.slots, 96, isTime) || !body.slots.length) errors.slots = 'Enter 1–96 distinct times in HH:mm format.';
  if (!uniqueList(body.roomIds, setup.rooms.length, (id) => setup.rooms.some((room) => room.id === id)) ||
    !body.roomIds.length) errors.roomIds = 'Select at least one room.';
  if (!Array.isArray(body.interviewers) || body.interviewers.length !== setup.interviewers.length ||
    new Set(body.interviewers.map((person) => person?.id)).size !== setup.interviewers.length) {
    errors.interviewers = 'Include each interviewer once.';
    return errors;
  }
  body.interviewers.forEach((person, i) => {
    const at = 'interviewers.' + i + '.';
    if (!setup.interviewers.some((candidate) => candidate.id === person?.id)) errors[at + 'id'] = 'Unknown interviewer.';
    if (!uniqueList(person?.positionIds, positions.length, (id) => positions.some((position) => position.id === id))) {
      errors[at + 'positionIds'] = 'Choose positions from the campaign.';
    }
    if (!uniqueList(person?.slots, 96, (time) => Array.isArray(body.slots) && body.slots.includes(time))) {
      errors[at + 'slots'] = 'Choose times from the club slots.';
    }
  });
  return errors;
}
