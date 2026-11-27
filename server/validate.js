export const SERVICES = [
  'Advertisement Strategy',
  'Media Advertising',
  'Digital Marketing',
  'Creative Marketing',
  'Content Marketing',
  'Social Media Marketing',
];

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Returns { data, errors }. errors is keyed by field name; empty object means valid.
export function validateLead(body = {}) {
  const s = (v) => (typeof v === 'string' ? v.trim() : '');
  const data = {
    name: s(body.name),
    email: s(body.email).toLowerCase(),
    phone: s(body.phone),
    service: s(body.service),
    message: s(body.message),
  };
  const errors = {};
  if (data.name.length < 2 || data.name.length > 100) errors.name = 'Please enter your name.';
  if (!EMAIL.test(data.email) || data.email.length > 200) errors.email = 'Please enter a valid email address.';
  if (data.phone && !/^[+()\d\s-]{6,30}$/.test(data.phone)) errors.phone = 'Please enter a valid phone number.';
  if (!SERVICES.includes(data.service)) errors.service = 'Please choose a service.';
  if (data.message.length > 2000) errors.message = 'Please keep your message under 2000 characters.';
  return { data, errors };
}
