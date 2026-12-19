const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const CONTACT_LIMITS = {
  nameMin: 2,
  nameMax: 100,
  emailMax: 160,
  subjectMin: 3,
  subjectMax: 160,
  messageMin: 10,
  messageMax: 2000,
};

export function validateContactField(field, rawValue) {
  const value = String(rawValue ?? '').trim();

  switch (field) {
    case 'name':
      if (!value) return 'Name is required.';
      if (value.length < CONTACT_LIMITS.nameMin) return `Name must be at least ${CONTACT_LIMITS.nameMin} characters.`;
      if (value.length > CONTACT_LIMITS.nameMax) return `Name cannot exceed ${CONTACT_LIMITS.nameMax} characters.`;
      return '';

    case 'email':
      if (!value) return 'Email address is required.';
      if (value.length > CONTACT_LIMITS.emailMax) return 'Email address is too long.';
      if (!EMAIL_RE.test(value)) return 'Please enter a valid email address.';
      return '';

    case 'subject':
      if (!value) return 'Subject is required.';
      if (value.length < CONTACT_LIMITS.subjectMin) return `Subject must be at least ${CONTACT_LIMITS.subjectMin} characters.`;
      if (value.length > CONTACT_LIMITS.subjectMax) return `Subject cannot exceed ${CONTACT_LIMITS.subjectMax} characters.`;
      return '';

    case 'message':
      if (!value) return 'Message is required.';
      if (value.length < CONTACT_LIMITS.messageMin) return `Message must be at least ${CONTACT_LIMITS.messageMin} characters.`;
      if (value.length > CONTACT_LIMITS.messageMax) return `Message cannot exceed ${CONTACT_LIMITS.messageMax} characters.`;
      return '';

    default:
      return '';
  }
}

export function validateContactForm(values) {
  const errors = {};
  for (const field of ['name', 'email', 'subject', 'message']) {
    const err = validateContactField(field, values[field]);
    if (err) errors[field] = err;
  }
  return errors;
}
