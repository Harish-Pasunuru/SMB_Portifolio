import { useRef, useState } from 'react';
import { Send, CheckCircle2, AlertCircle, Info, Loader2 } from 'lucide-react';
import {
  CONTACT_LIMITS,
  validateContactField,
  validateContactForm,
} from '../utils/validators';
import { Magnetic } from '../animations/Magnetic';

const CONTACT_ENABLED = import.meta.env.VITE_CONTACT_ENABLED === 'true';
const CONTACT_ENDPOINT = (import.meta.env.VITE_CONTACT_ENDPOINT || '/api/contact').trim();

const INITIAL_VALUES = {
  name: '',
  email: '',
  subject: '',
  message: '',
  website: '', // honeypot spam field
};

export function ContactForm() {
  const [values, setValues] = useState(INITIAL_VALUES);
  const [touched, setTouched] = useState({});
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | loading | success | error
  const [feedback, setFeedback] = useState('');
  const mountedAtRef = useRef(Date.now());

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (touched[name] && name !== 'website') {
      const err = validateContactField(name, value);
      setErrors((prev) => ({ ...prev, [name]: err }));
    }
    if (status === 'error' || status === 'success') {
      setStatus('idle');
      setFeedback('');
    }
  };

  const handleBlur = (event) => {
    const { name, value } = event.target;
    if (name === 'website') return;
    setTouched((prev) => ({ ...prev, [name]: true }));
    const err = validateContactField(name, value);
    setErrors((prev) => ({ ...prev, [name]: err }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const allTouched = { name: true, email: true, subject: true, message: true };
    setTouched(allTouched);
    const nextErrors = validateContactForm(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      setStatus('error');
      setFeedback('Please fix the highlighted fields before sending.');
      return;
    }

    // Never simulate a fake success when no real contact destination is configured
    if (!CONTACT_ENABLED || !CONTACT_ENDPOINT) {
      setStatus('error');
      setFeedback(
        'Message submission is currently disabled until a real server-side email service is configured.'
      );
      return;
    }

    setStatus('loading');
    setFeedback('');

    try {
      const response = await fetch(CONTACT_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name: values.name.trim(),
          email: values.email.trim(),
          subject: values.subject.trim(),
          message: values.message.trim(),
          website: values.website,
          elapsedMs: Date.now() - mountedAtRef.current,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        if (data.fieldErrors && typeof data.fieldErrors === 'object') {
          setErrors((prev) => ({ ...prev, ...data.fieldErrors }));
        }
        setStatus('error');
        setFeedback(
          data.error ||
            'Unable to send your message right now. Please try again or reach out via email, GitHub, or LinkedIn.'
        );
        return;
      }

      setStatus('success');
      setFeedback(data.message || 'Thank you — your message has been delivered.');
      setValues(INITIAL_VALUES);
      setTouched({});
      setErrors({});
      mountedAtRef.current = Date.now();
    } catch {
      setStatus('error');
      setFeedback(
        'Network error while reaching the contact endpoint. Please check your connection or use email, GitHub, or LinkedIn.'
      );
    }
  };

  const isDisabled = !CONTACT_ENABLED || status === 'loading';

  return (
    <form className="contact-form" onSubmit={handleSubmit} noValidate>
      {!CONTACT_ENABLED && (
        <div className="contact-form__notice" role="status">
          <Info size={18} className="contact-form__notice-icon" aria-hidden="true" />
          <p>
            <strong>Form submission is paused until configured.</strong> To enable real delivery, set{' '}
            <code>RESEND_API_KEY</code>, <code>CONTACT_FROM_EMAIL</code>,{' '}
            <code>CONTACT_RECIPIENT_EMAIL</code>, and <code>VITE_CONTACT_ENABLED=true</code> in your
            Vercel / environment settings. Meanwhile, reach out directly using the Email, GitHub, or
            LinkedIn links above.
          </p>
        </div>
      )}

      {/* Honeypot anti-spam trap */}
      <div className="honeypot-field" aria-hidden="true">
        <label htmlFor="contact-website">Leave this field empty</label>
        <input
          id="contact-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={values.website}
          onChange={handleChange}
        />
      </div>

      <div className="contact-form__row">
        <div className={`form-field ${errors.name && touched.name ? 'has-error' : ''}`}>
          <label htmlFor="contact-name">Your Name</label>
          <input
            id="contact-name"
            name="name"
            type="text"
            required
            maxLength={CONTACT_LIMITS.nameMax}
            placeholder="Your Name"
            autoComplete="name"
            value={values.name}
            onChange={handleChange}
            onBlur={handleBlur}
            aria-invalid={Boolean(errors.name && touched.name)}
            aria-describedby={errors.name && touched.name ? 'contact-name-error' : undefined}
          />
          {errors.name && touched.name && (
            <span id="contact-name-error" className="form-field__error" role="alert">
              {errors.name}
            </span>
          )}
        </div>

        <div className={`form-field ${errors.email && touched.email ? 'has-error' : ''}`}>
          <label htmlFor="contact-email">Your Email</label>
          <input
            id="contact-email"
            name="email"
            type="email"
            required
            maxLength={CONTACT_LIMITS.emailMax}
            placeholder="your.email@example.com"
            autoComplete="email"
            value={values.email}
            onChange={handleChange}
            onBlur={handleBlur}
            aria-invalid={Boolean(errors.email && touched.email)}
            aria-describedby={errors.email && touched.email ? 'contact-email-error' : undefined}
          />
          {errors.email && touched.email && (
            <span id="contact-email-error" className="form-field__error" role="alert">
              {errors.email}
            </span>
          )}
        </div>
      </div>

      <div className={`form-field ${errors.subject && touched.subject ? 'has-error' : ''}`}>
        <label htmlFor="contact-subject">Subject</label>
        <input
          id="contact-subject"
          name="subject"
          type="text"
          required
          maxLength={CONTACT_LIMITS.subjectMax}
          placeholder="Internship opportunity, collaboration, or inquiry"
          value={values.subject}
          onChange={handleChange}
          onBlur={handleBlur}
          aria-invalid={Boolean(errors.subject && touched.subject)}
          aria-describedby={errors.subject && touched.subject ? 'contact-subject-error' : undefined}
        />
        {errors.subject && touched.subject && (
          <span id="contact-subject-error" className="form-field__error" role="alert">
            {errors.subject}
          </span>
        )}
      </div>

      <div className={`form-field ${errors.message && touched.message ? 'has-error' : ''}`}>
        <div className="form-field__label-row">
          <label htmlFor="contact-message">Message</label>
          <span className="form-field__counter" aria-live="polite">
            {values.message.length} / {CONTACT_LIMITS.messageMax}
          </span>
        </div>
        <textarea
          id="contact-message"
          name="message"
          rows={5}
          required
          maxLength={CONTACT_LIMITS.messageMax}
          placeholder="Tell me about your idea, role, or how we can collaborate..."
          value={values.message}
          onChange={handleChange}
          onBlur={handleBlur}
          aria-invalid={Boolean(errors.message && touched.message)}
          aria-describedby={errors.message && touched.message ? 'contact-message-error' : undefined}
        />
        {errors.message && touched.message && (
          <span id="contact-message-error" className="form-field__error" role="alert">
            {errors.message}
          </span>
        )}
      </div>

      {feedback && (
        <div
          className={`contact-form__feedback contact-form__feedback--${status}`}
          role={status === 'error' ? 'alert' : 'status'}
          aria-live="polite"
        >
          {status === 'success' ? (
            <CheckCircle2 size={18} aria-hidden="true" />
          ) : (
            <AlertCircle size={18} aria-hidden="true" />
          )}
          <span>{feedback}</span>
        </div>
      )}

      <div className="contact-form__submit-wrap">
        <Magnetic strength={isDisabled ? 0 : 0.2}>
          <button
            type="submit"
            className="btn btn--primary contact-form__submit"
            disabled={isDisabled}
            title={
              !CONTACT_ENABLED
                ? 'Configure server-side email settings in .env to enable sending'
                : 'Send message'
            }
          >
            {status === 'loading' ? (
              <>
                <Loader2 size={16} className="icon-spin" aria-hidden="true" />
                Sending…
              </>
            ) : (
              <>
                <Send size={15} aria-hidden="true" />
                {CONTACT_ENABLED ? 'Send Message' : 'Sending Not Configured'}
              </>
            )}
          </button>
        </Magnetic>
      </div>
    </form>
  );
}