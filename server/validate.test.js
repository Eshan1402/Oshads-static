import test from 'node:test';
import assert from 'node:assert/strict';
import { validateLead } from './validate.js';

const ok = { name: 'Riya Kapoor', email: 'Riya@Example.com', service: 'Media Advertising', message: 'Hi' };

test('accepts a valid lead and normalises email', () => {
  const { data, errors } = validateLead(ok);
  assert.deepEqual(errors, {});
  assert.equal(data.email, 'riya@example.com');
});

test('rejects bad email, unknown service and bad phone', () => {
  const { errors } = validateLead({ ...ok, email: 'nope', service: 'Hacking', phone: 'abc' });
  assert.deepEqual(Object.keys(errors).sort(), ['email', 'phone', 'service']);
});

test('rejects missing body and non-string values', () => {
  assert.ok(validateLead().errors.name);
  assert.ok(validateLead({ ...ok, name: { $gt: '' } }).errors.name);
});
