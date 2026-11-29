'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { ROLE_SELECT_EVENT } from '@/components/careers/events';
import {
  PREFERRED_IMPRINT_OPTIONS,
  PRIMARY_ROLES,
  WEEKLY_CAPACITIES,
  validateApplication,
  type ApplicationErrors,
  type ApplicationField,
  type ImprintKey,
} from '@/lib/careers';

interface Props {
  /** The imprint the visitor came from (?imprint=), already checked on the server. */
  referringImprint: ImprintKey | null;
}

interface FormState {
  full_name: string;
  email: string;
  location_timezone: string;
  primary_role: string;
  preferred_imprint: string;
  portfolio_url: string;
  sequential_sample_url: string;
  page_rate: string;
  weekly_capacity: string;
  notes: string;
  human_art_wfh_agreed: boolean;
  website_url: string;
}

const inputClass =
  'mt-2 w-full border border-[#2A2A32] bg-[#0E0E10] px-4 py-3 text-[0.95rem] text-white placeholder:text-[#6B6D78] focus:border-[#F5B800] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#F5B800] aria-[invalid=true]:border-[#F87171]';

export default function ApplyForm({ referringImprint }: Props) {
  const [form, setForm] = useState<FormState>({
    full_name: '',
    email: '',
    location_timezone: '',
    primary_role: '',
    preferred_imprint: referringImprint ?? 'all',
    portfolio_url: '',
    sequential_sample_url: '',
    page_rate: '',
    weekly_capacity: '',
    notes: '',
    human_art_wfh_agreed: false,
    website_url: '',
  });
  const [errors, setErrors] = useState<ApplicationErrors>({});
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const confirmRef = useRef<HTMLHeadingElement>(null);

  // A role card above picks the role here.
  useEffect(() => {
    const onSelect = (event: Event) => {
      const role = (event as CustomEvent<string>).detail;
      if (typeof role === 'string') {
        setForm((f) => ({ ...f, primary_role: role }));
        setErrors((e) => ({ ...e, primary_role: undefined }));
      }
    };
    window.addEventListener(ROLE_SELECT_EVENT, onSelect);
    return () => window.removeEventListener(ROLE_SELECT_EVENT, onSelect);
  }, []);

  useEffect(() => {
    if (done) confirmRef.current?.focus();
  }, [done]);

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }));
    if (key in errors) setErrors((e) => ({ ...e, [key]: undefined }));
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    setFormError(null);

    const payload = { ...form, referring_imprint: referringImprint ?? 'direct' };
    const result = validateApplication(payload);
    if (!result.ok) {
      setErrors(result.errors);
      const first = Object.keys(result.errors)[0];
      if (first) document.getElementById(`field-${first}`)?.focus();
      return;
    }
    setErrors({});
    setBusy(true);
    try {
      const res = await fetch('/api/careers/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const body = (await res.json().catch(() => null)) as
        | { ok: boolean; errors?: ApplicationErrors; message?: string }
        | null;
      if (res.ok && body?.ok) {
        setDone(true);
        return;
      }
      if (body?.errors) {
        setErrors(body.errors);
        const first = Object.keys(body.errors)[0];
        if (first) document.getElementById(`field-${first}`)?.focus();
        return;
      }
      setFormError(body?.message ?? 'Something went wrong. Please try again in a moment.');
    } catch {
      setFormError('We could not reach the server. Check your connection and try again.');
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    const toKnightverge = referringImprint === 'knightverge';
    return (
      <div role="status" className="border border-[#2A2A32] border-t-4 border-t-[#F5B800] bg-[#1C1C21] p-8 text-center sm:p-12">
        <span
          aria-hidden="true"
          className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#F5B800] text-[#0E0E10]"
        >
          <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 13l4 4L19 7" />
          </svg>
        </span>
        <h3 ref={confirmRef} tabIndex={-1} className="mt-6 text-3xl font-black uppercase tracking-tight text-white outline-none sm:text-4xl">
          Application received
        </h3>
        <p className="mx-auto mt-4 max-w-xl text-[#B4B6C2]">
          Thank you. Your portfolio is with our production team. Here is what happens next.
        </p>
        <ol className="mx-auto mt-8 grid max-w-3xl gap-4 text-left sm:grid-cols-3">
          {[
            ['1', 'Portfolio review', 'We look at your portfolio and sequential pages. Pin-ups on their own are not reviewed.'],
            ['2', 'Paid test pages', 'Shortlisted artists are invited to complete a paid 1-to-2 page script test.'],
            ['3', 'Contract and roster', 'After a successful test, we agree rates and milestones and issue your production contract.'],
          ].map(([n, title, text]) => (
            <li key={n} className="border border-[#2A2A32] bg-[#141417] p-5">
              <span className="text-sm font-black text-[#F5B800]">{n}</span>
              <p className="mt-2 text-sm font-bold uppercase tracking-[0.1em] text-white">{title}</p>
              <p className="mt-2 text-sm leading-relaxed text-[#9A9CA8]">{text}</p>
            </li>
          ))}
        </ol>
        <p className="mt-8 text-sm text-[#9A9CA8]">We only contact shortlisted artists, so no reply is needed if you do not hear from us.</p>
        <div className="mt-8">
          {toKnightverge ? (
            <a
              href="https://knightverge.com"
              className="inline-block bg-[#F5B800] px-7 py-4 text-xs font-black uppercase tracking-[0.22em] text-[#0E0E10] transition hover:bg-[#EAB308]"
            >
              Back to Knightverge
            </a>
          ) : (
            <Link
              href="/"
              className="inline-block bg-[#F5B800] px-7 py-4 text-xs font-black uppercase tracking-[0.22em] text-[#0E0E10] transition hover:bg-[#EAB308]"
            >
              Back to Sparkthunder
            </Link>
          )}
        </div>
      </div>
    );
  }

  const field = (name: ApplicationField) => ({
    id: `field-${name}`,
    'aria-invalid': errors[name] ? (true as const) : undefined,
    'aria-describedby': errors[name] ? `error-${name}` : undefined,
  });
  const fieldError = (name: ApplicationField) =>
    errors[name] ? (
      <p id={`error-${name}`} className="mt-2 text-sm text-[#F87171]">
        {errors[name]}
      </p>
    ) : null;
  const labelClass = 'block text-xs font-bold uppercase tracking-[0.16em] text-white';
  const helpClass = 'mt-1 block text-xs normal-case tracking-normal text-[#9A9CA8] font-normal';

  return (
    <form onSubmit={submit} noValidate className="border border-[#2A2A32] border-t-4 border-t-[#F5B800] bg-[#1C1C21] p-6 sm:p-10">
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="field-full_name" className={labelClass}>
            Full Legal Name
            <span className={helpClass}>Used for formal contract issuance</span>
          </label>
          <input {...field('full_name')} type="text" autoComplete="name" maxLength={120} value={form.full_name} onChange={(e) => set('full_name', e.target.value)} className={inputClass} />
          {fieldError('full_name')}
        </div>

        <div>
          <label htmlFor="field-email" className={labelClass}>Email Address</label>
          <input {...field('email')} type="email" autoComplete="email" maxLength={254} value={form.email} onChange={(e) => set('email', e.target.value)} className={inputClass} />
          {fieldError('email')}
        </div>

        <div>
          <label htmlFor="field-location_timezone" className={labelClass}>Country &amp; Timezone</label>
          <input {...field('location_timezone')} type="text" maxLength={120} placeholder="e.g., United Kingdom (GMT) or Brazil (BRT)" value={form.location_timezone} onChange={(e) => set('location_timezone', e.target.value)} className={inputClass} />
          {fieldError('location_timezone')}
        </div>

        <div>
          <label htmlFor="field-primary_role" className={labelClass}>Primary Role</label>
          <select {...field('primary_role')} value={form.primary_role} onChange={(e) => set('primary_role', e.target.value)} className={inputClass}>
            <option value="">Choose a role</option>
            {PRIMARY_ROLES.map((role) => (
              <option key={role} value={role}>{role}</option>
            ))}
          </select>
          {fieldError('primary_role')}
        </div>

        <div>
          <label htmlFor="field-preferred_imprint" className={labelClass}>
            Preferred Imprint
            <span className={helpClass}>Optional</span>
          </label>
          <select {...field('preferred_imprint')} value={form.preferred_imprint} onChange={(e) => set('preferred_imprint', e.target.value)} className={inputClass}>
            {PREFERRED_IMPRINT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="field-weekly_capacity" className={labelClass}>Weekly Capacity</label>
          <select {...field('weekly_capacity')} value={form.weekly_capacity} onChange={(e) => set('weekly_capacity', e.target.value)} className={inputClass}>
            <option value="">Choose your capacity</option>
            {WEEKLY_CAPACITIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          {fieldError('weekly_capacity')}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="field-portfolio_url" className={labelClass}>Primary Portfolio URL</label>
          <input {...field('portfolio_url')} type="url" inputMode="url" maxLength={500} placeholder="ArtStation, Cara, Behance, or personal website" value={form.portfolio_url} onChange={(e) => set('portfolio_url', e.target.value)} className={inputClass} />
          {fieldError('portfolio_url')}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="field-sequential_sample_url" className={labelClass}>
            Sequential Sample URL
            <span className={helpClass}>Direct link to 3–5 consecutive sequential comic pages (pin-ups alone will not be reviewed)</span>
          </label>
          <input {...field('sequential_sample_url')} type="url" inputMode="url" maxLength={500} value={form.sequential_sample_url} onChange={(e) => set('sequential_sample_url', e.target.value)} className={inputClass} />
          {fieldError('sequential_sample_url')}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="field-page_rate" className={labelClass}>Standard Page Rate (USD or GBP)</label>
          <input {...field('page_rate')} type="text" maxLength={120} placeholder="e.g., $65/page Pencils & Inks or $40/page Colors" value={form.page_rate} onChange={(e) => set('page_rate', e.target.value)} className={inputClass} />
          {fieldError('page_rate')}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="field-notes" className={labelClass}>
            Relevant Credits or Notes
            <span className={helpClass}>Optional</span>
          </label>
          <textarea {...field('notes')} rows={5} maxLength={3000} value={form.notes} onChange={(e) => set('notes', e.target.value)} className={inputClass} />
          {fieldError('notes')}
        </div>

        {/* Hidden from people. Bots tend to fill every field, and anything entered here is quietly discarded. */}
        <div aria-hidden="true" style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, overflow: 'hidden' }}>
          <label htmlFor="website_url">Leave this field empty</label>
          <input id="website_url" name="website_url" type="text" tabIndex={-1} autoComplete="off" value={form.website_url} onChange={(e) => set('website_url', e.target.value)} />
        </div>

        <div className="sm:col-span-2">
          <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-[#D4D4DB]">
            <input
              {...field('human_art_wfh_agreed')}
              type="checkbox"
              checked={form.human_art_wfh_agreed}
              onChange={(e) => set('human_art_wfh_agreed', e.target.checked)}
              className="mt-1 h-5 w-5 shrink-0 accent-[#F5B800]"
            />
            <span>I confirm that all submitted portfolio work is 100% human-created without generative AI, and I am open to paid Work-for-Hire production contracts.</span>
          </label>
          {fieldError('human_art_wfh_agreed')}
        </div>
      </div>

      {formError && (
        <p role="alert" className="mt-6 border border-[#F87171]/50 bg-[#F87171]/10 px-4 py-3 text-sm text-[#FCA5A5]">
          {formError}
        </p>
      )}

      <button
        type="submit"
        disabled={busy}
        className="mt-8 w-full bg-[#F5B800] px-7 py-4 text-sm font-black uppercase tracking-[0.22em] text-[#0E0E10] transition hover:bg-[#EAB308] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5B800] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
      >
        {busy ? 'Sending…' : 'Submit application'}
      </button>
    </form>
  );
}
