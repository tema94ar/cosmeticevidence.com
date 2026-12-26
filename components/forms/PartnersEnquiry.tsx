'use client';

import { createContext, useContext, useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { formValues, submitForm } from '@/components/forms/submit';
import { Turnstile } from '@/components/forms/Turnstile';
import type { Discipline, IconName } from '@/lib/types';
import { Icon } from '@/components/ui/Icon';
import { Heading } from '@/components/ui/Heading';

/**
 * FOR PARTNERS interaction (Button & Interaction System 1.0):
 *  - every advertising format is an Action Card (button) that sets "Area of interest" and moves to the enquiry;
 *  - "Topic Advertising" leads to a radio group of disciplines + "Continue to enquiry";
 *  - the "Editorial discipline" field appears (and is required) only for Topic Advertising.
 * Markup carries data-* attributes so the static preview can reproduce the behaviour.
 */

export const TOPIC_ADVERTISING = 'Topic Advertising';

type Ctx = {
  interest: string;
  setInterest: (v: string) => void;
  discipline: string;
  setDiscipline: (v: string) => void;
};

const EnquiryCtx = createContext<Ctx | null>(null);

function useEnquiry() {
  const c = useContext(EnquiryCtx);
  if (!c) throw new Error('useEnquiry must be used inside <EnquiryProvider>');
  return c;
}

export function EnquiryProvider({ children }: { children: ReactNode }) {
  const [interest, setInterest] = useState('');
  const [discipline, setDiscipline] = useState('');
  return (
    <EnquiryCtx.Provider value={{ interest, setInterest, discipline, setDiscipline }}>{children}</EnquiryCtx.Provider>
  );
}

function goTo(id: string, focusSelector?: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  const target = focusSelector ? el.querySelector<HTMLElement>(focusSelector) : el;
  window.setTimeout(() => target?.focus({ preventScroll: true }), reduce ? 0 : 450);
}

/* ---------- Advertising formats: Action Cards ---------- */

export type AdFormat = { icon: IconName; title: string; text: string; kicker?: string; featured?: boolean };

export function AdFormatCards({ items }: { items: AdFormat[] }) {
  const { setInterest } = useEnquiry();
  return (
    <ul className="ce-grid ce-partner-grid">
      {items.map((f) => (
        <li key={f.title} className={f.featured ? 'ce-partner-grid__featured' : undefined}>
          <button
            type="button"
            className={`ce-card ce-card--action ${f.featured ? 'ce-card--featured' : 'ce-card--commercial'}`}
            data-interest={f.title}
            data-target={f.title === TOPIC_ADVERTISING ? 'topic-advertising' : 'enquiry'}
            onClick={() => {
              setInterest(f.title);
              if (f.title === TOPIC_ADVERTISING) goTo('topic-advertising', 'input[type="radio"]');
              else goTo('enquiry', 'select[name="interest"]');
            }}
          >
            <span className="ce-card__top">
              <Icon name={f.icon} size={34} className="ce-card__icon" />
              <Icon name="arrow-right" size={18} className="ce-card__arrow" />
            </span>
            <span className="ce-card__copy">
              {f.kicker && <span className="ce-card__kicker">{f.kicker}</span>}
              <span className="ce-card__title">{f.title}</span>
              <span className="ce-card__text">{f.text}</span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

/* ---------- Topic Advertising: radio selection + Continue ---------- */

export function TopicSelector({ items }: { items: Discipline[] }) {
  const { discipline, setDiscipline, setInterest } = useEnquiry();
  const id = useId();
  return (
    <div className="topic-select" data-topic-select>
      <fieldset className="topic-select__set">
        <legend className="sr-only">Editorial discipline for topic advertising</legend>
        <ul className="ce-grid">
          {items.map((d) => (
            <li key={d.slug}>
              <label className="ce-selection">
                <input
                  type="radio"
                  name={`${id}-topic`}
                  value={d.title}
                  checked={discipline === d.title}
                  onChange={() => setDiscipline(d.title)}
                  data-topic-radio
                />
                <span className="ce-card ce-card--editorial ce-card--selection">
                  <span className="ce-card__top">
                    <Icon name={d.icon} size={38} className="ce-card__icon" />
                    <span className="ce-radio" aria-hidden="true">
                      <Icon name="check" size={14} className="ce-radio__check" />
                    </span>
                  </span>
                  <span className="ce-card__copy">
                    <span className="ce-card__title">{d.title}</span>
                  </span>
                </span>
              </label>
            </li>
          ))}
        </ul>
      </fieldset>
      <div className="topic-select__bar">
        <p className="topic-select__status" aria-live="polite" data-topic-status>
          {discipline ? `Selected: ${discipline}.` : 'Select a discipline to prepare your enquiry.'}
        </p>
        <button
          type="button"
          className="btn btn--primary"
          disabled={!discipline}
          data-topic-continue
          onClick={() => {
            setInterest(TOPIC_ADVERTISING);
            goTo('enquiry', 'input[name="name"]');
          }}
        >
          <span>Continue to enquiry</span>
          <Icon name="arrow-right" size={18} className="icon icon--down" />
        </button>
      </div>
    </div>
  );
}

/* ---------- Enquiry form ---------- */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
type Field = 'name' | 'email' | 'organisation' | 'interest' | 'discipline';

export function EnquiryForm({
  eyebrow,
  title,
  interests,
  disciplines,
  button,
  note,
}: {
  eyebrow: string;
  title: string;
  interests: string[];
  disciplines: string[];
  button: string;
  note: string;
}) {
  const id = useId();
  const { interest, setInterest, discipline, setDiscipline } = useEnquiry();
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [status, setStatus] = useState<'idle' | 'busy' | 'sent'>('idle');
  const [serverError, setServerError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const formRef = useRef<HTMLFormElement>(null);
  const isTopic = interest === TOPIC_ADVERTISING;

  useEffect(() => {
    if (!isTopic) setErrors((e) => ({ ...e, discipline: undefined }));
  }, [isTopic]);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === 'busy') return; // no double submit
    const f = new FormData(e.currentTarget);
    if (f.get('website')) return; // honeypot
    setServerError('');
    const next: Partial<Record<Field, string>> = {};
    if (!String(f.get('name') ?? '').trim()) next.name = 'Please enter your name.';
    if (!EMAIL_RE.test(String(f.get('email') ?? '').trim())) next.email = 'Please enter a valid business email.';
    if (!String(f.get('organisation') ?? '').trim()) next.organisation = 'Please enter your organisation.';
    if (!interest) next.interest = 'Please select an advertising format.';
    if (isTopic && !discipline) next.discipline = 'Please select an editorial discipline.';
    setErrors(next);
    const first = Object.keys(next)[0];
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setStatus('busy');
    const form: HTMLFormElement = e.currentTarget;
    submitForm('enquiry', { ...formValues(form), interest, discipline: isTopic ? discipline : '' }).then((r) => {
      if (r.ok) {
        setStatus('sent');
        form.reset();
        return;
      }
      setStatus('idle');
      setAttempt((n) => n + 1);
      if (r.errors && Object.keys(r.errors).length) {
        setErrors(r.errors as Partial<Record<Field, string>>);
        formRef.current?.querySelector<HTMLElement>(`[name="${Object.keys(r.errors)[0]}"]`)?.focus();
      } else {
        setServerError(r.message ?? 'Something went wrong. Please try again.');
      }
    });
  }

  const err = (name: Field) =>
    errors[name] ? (
      <p id={`${id}-${name}-err`} className="form-error">
        {errors[name]}
      </p>
    ) : null;

  const input = (name: 'name' | 'email' | 'organisation', label: string, type: string, placeholder: string, ac: string) => (
    <div className="field">
      <label htmlFor={`${id}-${name}`} className="field__label">
        {label} <span aria-hidden="true">*</span>
      </label>
      <input
        id={`${id}-${name}`}
        name={name}
        type={type}
        className="input"
        placeholder={placeholder}
        autoComplete={ac}
        required
        aria-invalid={errors[name] ? true : undefined}
        aria-describedby={errors[name] ? `${id}-${name}-err` : undefined}
      />
      {err(name)}
    </div>
  );

  return (
    <div className="enquiry" id="enquiry" tabIndex={-1}>
      <Heading label={eyebrow} title={title} layout="compact" />
      <form ref={formRef} className="enquiry__form" onSubmit={onSubmit} noValidate data-form data-enquiry>
        {input('name', 'Your name', 'text', 'Name and surname', 'name')}
        {input('email', 'Business email', 'email', 'name@company.com', 'email')}
        {input('organisation', 'Organisation', 'text', 'Company / institution', 'organization')}
        <div className="field">
          <label htmlFor={`${id}-interest`} className="field__label">
            Area of interest <span aria-hidden="true">*</span>
          </label>
          <select
            id={`${id}-interest`}
            name="interest"
            className="input select"
            value={interest}
            onChange={(e) => setInterest(e.target.value)}
            required
            data-selected={interest ? 'true' : undefined}
            aria-invalid={errors.interest ? true : undefined}
            aria-describedby={errors.interest ? `${id}-interest-err` : undefined}
          >
            <option value="">Select an advertising format</option>
            {interests.map((i) => (
              <option key={i}>{i}</option>
            ))}
          </select>
          {err('interest')}
        </div>
        <div className="field" hidden={!isTopic} data-discipline-field>
          <label htmlFor={`${id}-discipline`} className="field__label">
            Editorial discipline <span aria-hidden="true">*</span>
          </label>
          <select
            id={`${id}-discipline`}
            name="discipline"
            className="input select"
            value={discipline}
            onChange={(e) => setDiscipline(e.target.value)}
            required={isTopic}
            data-selected={discipline ? 'true' : undefined}
            aria-invalid={errors.discipline ? true : undefined}
            aria-describedby={errors.discipline ? `${id}-discipline-err` : undefined}
          >
            <option value="">Select a discipline</option>
            {disciplines.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
          {err('discipline')}
        </div>
        <div className="field">
          <label htmlFor={`${id}-message`} className="field__label">
            Message <span className="field__opt">(optional)</span>
          </label>
          <textarea
            id={`${id}-message`}
            name="message"
            className="input textarea"
            rows={4}
            placeholder="What would you like to discuss?"
          />
        </div>
        <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hp" aria-hidden="true" />
        <Turnstile resetKey={attempt} />
        {serverError && (
          <p className="form-error" role="alert">
            {serverError}
          </p>
        )}
        <button type="submit" className="btn btn--primary" disabled={status === 'busy'} aria-busy={status === 'busy' || undefined}>
          <span>{status === 'busy' ? 'Sending…' : button}</span>
          <Icon name="arrow-right" size={18} className="icon" />
        </button>
        <p className={`enquiry__note${status === 'sent' ? ' is-sent' : ''}`} aria-live="polite" data-form-status>
          {status === 'sent' && <Icon name="check" size={18} />}
          {status === 'sent' ? 'Thank you — we will be in touch within two working days.' : note}
        </p>
      </form>
    </div>
  );
}
