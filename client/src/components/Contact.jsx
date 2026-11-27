import { useRef, useState } from 'react';
import { ArrowUpRight, EnvelopeSimple, CheckCircle } from '@phosphor-icons/react';
import { gsap, useGSAP, reduceMotion } from '../lib/motion.js';
import Matrix from './Matrix.jsx';

const SERVICES = ['Advertisement Strategy', 'Media Advertising', 'Digital Marketing', 'Creative Marketing', 'Content Marketing', 'Social Media Marketing'];

function Field({ id, label, error, optional, children }) {
  return (
    <div className={`field${error ? ' has-error' : ''}`}>
      <label htmlFor={id}>{label}{optional && <span> (optional)</span>}</label>
      {children}
      <p className="field__error" id={`${id}-err`} role={error ? 'alert' : undefined}>{error || ''}</p>
    </div>
  );
}

export default function Contact() {
  const root = useRef(null);
  const [status, setStatus] = useState('idle'); // idle | sending | done | error
  const [errors, setErrors] = useState({});
  const [msg, setMsg] = useState('');

  useGSAP(() => {
    if (reduceMotion) return;
    gsap.from('.contact__head > *, .form .field, .form .btn', {
      y: 40, autoAlpha: 0, duration: 1.1, stagger: 0.07, ease: 'expo.out',
      scrollTrigger: { trigger: root.current, start: 'top 70%' },
    });
  }, { scope: root });

  async function onSubmit(e) {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.currentTarget));
    setStatus('sending'); setErrors({}); setMsg('');
    try {
      const res = await fetch('/api/leads', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const json = await res.json().catch(() => ({}));
      if (res.ok) { setStatus('done'); e.target.reset(); return; }
      setErrors(json.errors || {});
      setMsg(json.error || 'Please check the highlighted fields.');
      setStatus('error');
    } catch {
      setMsg('Network error. Please try again or email support@oshads.com.');
      setStatus('error');
    }
  }

  const aria = (k) => ({ 'aria-invalid': !!errors[k], 'aria-describedby': `${k}-err` });

  return (
    <section id="contact" className="contact section" ref={root}>
      <Matrix />
      <div className="contact__head">
        <p className="eyebrow">Start a project</p>
        <h2 className="h2 contact__title">Let's build your next campaign.</h2>
        <p className="lead">Tell us where you want to grow. A strategist replies within one business day.</p>
        <a className="contact__mail" href="mailto:support@oshads.com"><EnvelopeSimple size={22} weight="light" aria-hidden="true" />support@oshads.com</a>
      </div>

      {status === 'done' ? (
        <div className="form form--done" role="status">
          <CheckCircle size={48} weight="light" aria-hidden="true" />
          <h3>Message received.</h3>
          <p>Thanks for reaching out. We will be in touch within one business day.</p>
          <button className="btn btn--ghost" onClick={() => setStatus('idle')}>Send another</button>
        </div>
      ) : (
        <form className="form" onSubmit={onSubmit} noValidate>
          <div className="form__row">
            <Field id="name" label="Name" error={errors.name}>
              <input id="name" name="name" autoComplete="name" required {...aria('name')} />
            </Field>
            <Field id="email" label="Email" error={errors.email}>
              <input id="email" name="email" type="email" autoComplete="email" required {...aria('email')} />
            </Field>
          </div>
          <div className="form__row">
            <Field id="phone" label="Phone" optional error={errors.phone}>
              <input id="phone" name="phone" type="tel" autoComplete="tel" {...aria('phone')} />
            </Field>
            <Field id="service" label="Service" error={errors.service}>
              <select id="service" name="service" defaultValue="" required {...aria('service')}>
                <option value="" disabled>Select a service</option>
                {SERVICES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </Field>
          </div>
          <Field id="message" label="Your message" optional error={errors.message}>
            <textarea id="message" name="message" rows={5} maxLength={2000} {...aria('message')} />
          </Field>
          <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
          {msg && <p className="form__msg" role="alert">{msg}</p>}
          <button className="btn btn--solid form__submit" disabled={status === 'sending'}>
            {status === 'sending' ? 'Sending...' : 'Send message'}
            <span className="btn__icon"><ArrowUpRight size={18} weight="light" /></span>
          </button>
        </form>
      )}
    </section>
  );
}
