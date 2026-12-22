export const ROLES = [
  ['backend', 'Backend Engineer'],
  ['frontend', 'Frontend Engineer'],
  ['fullstack', 'Fullstack Developer'],
];
export const EXPERIENCE = [
  ['any', 'Any experience'],
  ['0-1', '0 - 1 Years'],
  ['1-3', '1 - 3 Years'],
  ['3-5', '3 - 5 Years'],
  ['5+', '5+ Years'],
];
export const LOCATIONS = [
  ['all', 'All locations'],
  ['India', 'India'],
  ['US', 'United States'],
  ['Remote', 'Remote'],
];
export const DEFAULT_FILTERS = { role: 'backend', experience: 'any', location: 'all' };

const has = (options, value) => options.some(([v]) => v === value);
export const validFilters = (f) =>
  has(ROLES, f?.role) && has(EXPERIENCE, f?.experience) && has(LOCATIONS, f?.location);
