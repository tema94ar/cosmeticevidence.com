'use client';

import { useId, useState, type FormEvent } from 'react';
import type { NewsletterBlock } from '@/lib/types';
import { IconArrow } from '@/components/ui';
import { Heading } from '@/components/ui/Heading';
import { Icon } from '@/components/ui/Icon';
import { formValues, submitForm } from '@/components/forms/submit';
import { Turnstile } from '@/components/forms/Turnstile';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Client-side validation + honeypot, then POST /api/forms/newsletter
 * (→ WordPress: server validation, Turnstile, stored in Submissions, email).
 */
export function Newsletter({ data }: { data: NewsletterBlock }) {
  const id = useId();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [status, setStatus] = useState<'idle' | 'busy' | 'done'>('idle');
  const [attempt, setAttempt] = useState(0);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    if ((form.elements.namedItem('company') as HTMLInputElement)?.value) return; // honeypot
    if (status === 'busy') return;
    if (!EMAIL_RE.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    setStatus('busy');
    submitForm('newsletter', { ...formValues(form), email: email.trim() }).then((r) => {
      if (r.ok) {
        setStatus('done');
        setEmail('');
        return;
      }
      setStatus('idle');
      setAttempt((n) => n + 1);
      setError(r.errors?.email ?? r.message ?? 'Something went wrong. Please try again.');
    });
  }

  return (
    <section id="newsletter" className="newsletter" aria-labelledby="newsletter-title">
      <div className="container newsletter__inner">
        <Heading id="newsletter-title" label={data.eyebrow} title={data.title} intro={data.text} layout="newsletter" />

        <form className="newsletter__form" onSubmit={onSubmit} noValidate>
          <div className="newsletter__row">
            <label htmlFor={`${id}-email`} className="sr-only">
              {data.placeholder}
            </label>
            <span className="input-icon">
              <Icon name="email" size={20} className="input-icon__icon" />
              <input
                id={`${id}-email`}
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder={data.placeholder}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={error ? true : undefined}
                aria-describedby={`${id}-note${error ? ` ${id}-err` : ''}`}
                className="input"
              />
            </span>
            <input type="text" name="company" tabIndex={-1} autoComplete="off" className="hp" aria-hidden="true" />
            <button type="submit" className="btn btn--primary" disabled={status === 'busy'} aria-busy={status === 'busy' || undefined}>
              <span>{status === 'busy' ? 'Sending…' : data.button}</span>
              <IconArrow type="arrow" />
            </button>
          </div>
          <Turnstile resetKey={attempt} />
          {error && (
            <p id={`${id}-err`} className="form-error" role="alert">
              {error}
            </p>
          )}
          <p id={`${id}-note`} className="newsletter__note" aria-live="polite">
            {status === 'done' ? 'Thank you — your subscription has been received.' : data.note}
          </p>
        </form>
      </div>
    </section>
  );
}
