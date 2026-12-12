import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Loader2,
  Send,
  ArrowRight,
  AlertCircle,
  Mail,
  LifeBuoy,
  Briefcase,
} from 'lucide-react';
import {
  submitContactMessageToFirestore,
  isValidEmailAddress,
} from '../lib/firestoreService';

export function AboutPage() {
  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-8">
      <div>
        <p className="eyebrow text-green-ink">About DealFlow</p>
        <h1 className="font-heading mt-2 text-[34px] sm:text-[44px] lg:text-[48px] leading-[1.15] font-bold tracking-[-0.02em] text-heading">
          Built so Indian shopkeepers and factories find real partners—not dead phone lists.
        </h1>
      </div>

      <div className="rounded-[14px] bg-surface border border-hairline shadow-soft p-6 sm:p-8 space-y-4 text-base sm:text-lg text-body leading-[1.6]">
        <p>
          Traditional B2B directories sell the exact same buyer inquiry to ten competing factories.
          Small manufacturers waste hours calling mismatches, while shopkeepers and D2C brands get
          flooded with irrelevant quotes.
        </p>
        <p>
          DealFlow reverses that model: you write what you need and what you offer in plain English
          or Hindi. Hard rules (delivery region, certifications like FSSAI or ISO 9001, minimum
          order quantity, and monthly capacity) remove unfit companies first, then explain every
          match score transparently.
        </p>
        <p>
          One business can act as a buyer, a seller, and a manufacturing partner at the same time.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link
          to="/add-shop"
          className="font-heading inline-flex items-center gap-2 min-h-[48px] px-6 py-3 rounded-[10px] bg-brand text-surface text-[15px] sm:text-base font-semibold hover:bg-brand-hover active:bg-brand-pressed transition-[background-color,transform] duration-150 motion-safe:hover:-translate-y-0.5"
        >
          Add your shop
          <ArrowRight strokeWidth={1.75} className="w-5 h-5" />
        </Link>
        <Link
          to="/directory"
          className="font-heading inline-flex items-center gap-2 min-h-[48px] px-6 py-3 rounded-[10px] border border-brand bg-surface text-green-ink text-[15px] sm:text-base font-semibold hover:bg-brand-tint active:bg-brand-tint transition-[background-color,transform] duration-150 motion-safe:hover:-translate-y-0.5"
        >
          Browse directory
        </Link>
      </div>
    </main>
  );
}

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErr('');

    if (name.trim().length < 2) {
      setErr('Please enter your name.');
      return;
    }
    if (!isValidEmailAddress(email)) {
      setErr('Please enter a valid email address.');
      return;
    }
    if (message.trim().length < 5) {
      setErr('Please enter a message (at least 5 characters).');
      return;
    }

    setBusy(true);
    try {
      await submitContactMessageToFirestore({ name, email, company, message });
      setSent(true);
      setName('');
      setEmail('');
      setCompany('');
      setMessage('');
    } catch (error) {
      setErr(error?.message || 'Unable to send your message right now. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <p className="eyebrow text-green-ink">Contact DealFlow</p>
      <h1 className="font-heading mt-2 text-[34px] sm:text-[44px] lg:text-[48px] leading-[1.15] font-bold tracking-[-0.02em] text-heading">
        Questions, verification requests, or cluster partnerships
      </h1>
      <p className="mt-2 text-base sm:text-lg text-body leading-[1.6]">
        Send us a message directly—it saves straight to our support inbox.
      </p>

      <div className="mt-8 rounded-[14px] bg-surface border border-hairline shadow-soft p-6 sm:p-8">
        {sent ? (
          <div className="text-center space-y-4 py-4">
            <CheckCircle2 strokeWidth={1.75} className="w-12 h-12 text-status-pass mx-auto" aria-hidden="true" />
            <h2 className="font-heading text-[24px] sm:text-[28px] font-semibold leading-[1.3] text-heading">
              Message received!
            </h2>
            <p className="text-base text-body">
              Thank you for writing to DealFlow. Our team will get back to you soon.
            </p>
            <button
              type="button"
              onClick={() => setSent(false)}
              className="min-h-[48px] px-5 py-2.5 rounded-[10px] border border-brand bg-surface text-green-ink text-base font-semibold hover:bg-brand-tint active:bg-brand-tint cursor-pointer transition-[background-color,transform] duration-150 motion-safe:hover:-translate-y-0.5"
            >
              Send another message
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {err && (
              <div
                role="alert"
                className="rounded-[10px] bg-status-fail-tint border border-status-fail/25 px-4 py-3 flex items-start gap-2.5 text-base text-status-fail-ink"
              >
                <AlertCircle strokeWidth={1.75} className="w-5 h-5 text-status-fail shrink-0 mt-0.5" aria-hidden="true" />
                <span>{err}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="contact-name" className="block text-base font-semibold text-heading mb-1">
                  Your name *
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={`w-full min-h-[48px] rounded-[10px] border bg-surface px-4 py-2.5 text-base text-heading focus:outline-none focus:ring-3 ${
                    err && name.trim().length < 2
                      ? 'border-status-fail focus:border-status-fail focus:ring-status-fail/15'
                      : 'border-input focus:border-brand focus:ring-brand/15'
                  }`}
                />
              </div>
              <div>
                <label htmlFor="contact-email" className="block text-base font-semibold text-heading mb-1">
                  Email address *
                </label>
                <input
                  id="contact-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`w-full min-h-[48px] rounded-[10px] border bg-surface px-4 py-2.5 text-base text-heading focus:outline-none focus:ring-3 ${
                    err && !isValidEmailAddress(email)
                      ? 'border-status-fail focus:border-status-fail focus:ring-status-fail/15'
                      : 'border-input focus:border-brand focus:ring-brand/15'
                  }`}
                />
              </div>
            </div>

            <div>
              <label htmlFor="contact-company" className="block text-base font-semibold text-heading mb-1">
                Shop / Company name (optional)
              </label>
              <input
                id="contact-company"
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="w-full min-h-[48px] rounded-[10px] border border-input bg-surface px-4 py-2.5 text-base text-heading focus:border-brand focus:outline-none focus:ring-3 focus:ring-brand/15"
              />
            </div>

            <div>
              <label htmlFor="contact-msg" className="block text-base font-semibold text-heading mb-1">
                Message *
              </label>
              <textarea
                id="contact-msg"
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="How can we help your business?"
                className={`w-full rounded-[10px] border bg-surface px-4 py-3 text-base text-heading focus:outline-none focus:ring-3 ${
                  err && message.trim().length < 5
                    ? 'border-status-fail focus:border-status-fail focus:ring-status-fail/15'
                    : 'border-input focus:border-brand focus:ring-brand/15'
                }`}
              />
            </div>

            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-2 min-h-[48px] px-6 py-2.5 rounded-[10px] bg-brand text-surface text-base font-semibold hover:bg-brand-hover active:bg-brand-pressed cursor-pointer disabled:opacity-50 transition-[background-color,transform] duration-150 motion-safe:hover:-translate-y-0.5"
            >
              {busy ? (
                <>
                  <Loader2 strokeWidth={1.75} className="w-5 h-5 animate-spin" aria-hidden="true" />
                  Sending...
                </>
              ) : (
                <>
                  <Send strokeWidth={1.75} className="w-4 h-4" aria-hidden="true" />
                  Send message
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}

export function PrivacyPage() {
  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-6">
      <h1 className="font-heading text-[34px] sm:text-[44px] lg:text-[48px] leading-[1.15] font-bold tracking-[-0.02em] text-heading">
        Privacy Policy
      </h1>
      <div className="rounded-[14px] bg-surface border border-hairline shadow-soft p-6 sm:p-8 space-y-4 text-base text-body leading-[1.6]">
        <p>
          <strong className="text-heading">Private contact protection:</strong> Your phone number and email address are stored
          in a protected private record that public visitors and search engines cannot read. Contact
          details are only shared with another business after a connection request is accepted.
        </p>
        <p>
          <strong className="text-heading">What is public:</strong> Shop name, city, state, industry, capabilities, minimum
          order quantities, certifications, and buying needs are shown publicly in the Directory and
          live match results so genuine partners can discover you.
        </p>
        <p>
          <strong className="text-heading">Your control:</strong> You can edit or permanently delete your shop listing and
          private contact details anytime from your &quot;My shop&quot; page.
        </p>
      </div>
    </main>
  );
}

export function TermsPage() {
  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-6">
      <h1 className="font-heading text-[34px] sm:text-[44px] lg:text-[48px] leading-[1.15] font-bold tracking-[-0.02em] text-heading">
        Terms of Use
      </h1>
      <div className="rounded-[14px] bg-surface border border-hairline shadow-soft p-6 sm:p-8 space-y-4 text-base text-body leading-[1.6]">
        <p>
          <strong className="text-heading">Genuine business listings:</strong> Only list businesses you own or are authorized
          to represent. Clearly marked &quot;Demo company&quot; profiles exist solely to demonstrate
          matching and trust rules.
        </p>
        <p>
          <strong className="text-heading">Unverified vs. Verified status:</strong> Newly registered shops appear as
          &quot;Unverified&quot; until registration documents are confirmed. Do not share false GST,
          FSSAI, or ISO claims.
        </p>
        <p>
          <strong className="text-heading">Community reporting:</strong> Listings reported by 3 independent accounts are
          automatically placed into &quot;pending&quot; status while reviewed.
        </p>
      </div>
    </main>
  );
}

export function CareersPage() {
  const focusAreas = [
    {
      title: 'Full-Stack & Matching Systems',
      desc: 'Refine deterministic hard-constraint filters, Hindi/English brief parsing, and real-time Firestore workflows.',
    },
    {
      title: 'SME Cluster Operations',
      desc: 'Work with packaging, food-processing, CNC, and textile associations across Bhopal, Indore, Surat, and Pune to verify real factories.',
    },
    {
      title: 'Plain-Language Product Design',
      desc: 'Keep every screen readable for a first-time shopkeeper on a mobile phone as well as an operations manager.',
    },
  ];

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-8">
      <div>
        <p className="eyebrow inline-flex items-center gap-2 text-green-ink">
          <Briefcase strokeWidth={1.75} className="w-4 h-4 text-brand" aria-hidden="true" />
          Careers at DealFlow
        </p>
        <h1 className="font-heading mt-2 text-[34px] sm:text-[44px] lg:text-[48px] leading-[1.15] font-bold tracking-[-0.02em] text-heading">
          Help build trustworthy trade infrastructure for Indian SMEs
        </h1>
        <p className="mt-3 text-base sm:text-lg text-body leading-[1.6]">
          We are a small product team focused on transparent B2B matching—no spammy lead brokers, no
          hidden scoring black boxes.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {focusAreas.map((area) => (
          <div
            key={area.title}
            className="rounded-[14px] bg-surface border border-hairline shadow-soft hover:shadow-card-hover motion-safe:hover:-translate-y-1 transition-[box-shadow,transform] duration-200 p-6 space-y-2"
          >
            <h2 className="font-heading text-[18px] sm:text-[20px] font-semibold leading-[1.3] text-heading">
              {area.title}
            </h2>
            <p className="text-base text-body leading-[1.6]">{area.desc}</p>
          </div>
        ))}
      </div>

      <div className="rounded-[14px] bg-surface border border-hairline shadow-soft p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-heading text-[18px] sm:text-[20px] font-semibold leading-[1.3] text-heading">
            Interested in working with us?
          </h2>
          <p className="text-base text-body">
            Send a short note about what you have built or managed, and we will reach out directly.
          </p>
        </div>
        <Link
          to="/contact"
          className="font-heading inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-[10px] bg-brand text-surface text-[15px] sm:text-base font-semibold hover:bg-brand-hover active:bg-brand-pressed transition-[background-color,transform] duration-150 motion-safe:hover:-translate-y-0.5 whitespace-nowrap shrink-0"
        >
          Write to us
          <ArrowRight strokeWidth={1.75} className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>
    </main>
  );
}

export function HelpPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Broken page or bug');
  const [details, setDetails] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [sent, setSent] = useState(false);

  const handleReportProblem = async (e) => {
    e.preventDefault();
    setErr('');

    if (name.trim().length < 2) {
      setErr('Please enter your name.');
      return;
    }
    if (!isValidEmailAddress(email)) {
      setErr('Please enter a valid email address.');
      return;
    }
    if (details.trim().length < 5) {
      setErr('Please describe the problem (at least 5 characters).');
      return;
    }

    setBusy(true);
    try {
      await submitContactMessageToFirestore({
        name,
        email,
        company: `[Problem Report: ${topic}]`,
        message: details,
      });
      setSent(true);
      setName('');
      setEmail('');
      setDetails('');
    } catch (error) {
      setErr(error?.message || 'Unable to submit your report right now. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-8">
      <div>
        <p className="eyebrow inline-flex items-center gap-2 text-green-ink">
          <LifeBuoy strokeWidth={1.75} className="w-4 h-4 text-brand" aria-hidden="true" />
          Help & Support
        </p>
        <h1 className="font-heading mt-2 text-[34px] sm:text-[44px] lg:text-[48px] leading-[1.15] font-bold tracking-[-0.02em] text-heading">
          Need help or want to report a problem?
        </h1>
        <p className="mt-2 text-base sm:text-lg text-body leading-[1.6]">
          Email us anytime at{' '}
          <a
            href="mailto:support@dealflow.example"
            className="font-semibold text-green-ink underline underline-offset-4"
          >
            support@dealflow.example
          </a>{' '}
          or send an issue report below.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="rounded-[14px] bg-surface border border-hairline shadow-soft hover:shadow-card-hover motion-safe:hover:-translate-y-1 transition-[box-shadow,transform] duration-200 p-6 space-y-2">
          <h2 className="font-heading text-[18px] sm:text-[20px] font-semibold leading-[1.3] text-heading">Report a misleading shop listing</h2>
          <p className="text-base text-body">
            Open any shop profile in the{' '}
            <Link to="/directory" className="font-semibold text-green-ink hover:underline underline-offset-4">
              Directory
            </Link>{' '}
            and click &quot;Report shop&quot;. Three independent reports move a shop into review
            automatically.
          </p>
        </div>

        <div className="rounded-[14px] bg-surface border border-hairline shadow-soft hover:shadow-card-hover motion-safe:hover:-translate-y-1 transition-[box-shadow,transform] duration-200 p-6 space-y-2">
          <h2 className="font-heading text-[18px] sm:text-[20px] font-semibold leading-[1.3] text-heading">Direct support email</h2>
          <p className="text-base text-body">
            For verification questions or account recovery, reach us at:
          </p>
          <a
            href="mailto:support@dealflow.example"
            className="inline-flex items-center gap-2 text-base font-semibold text-green-ink hover:underline underline-offset-4"
          >
            <Mail strokeWidth={1.75} className="w-4 h-4 text-brand" aria-hidden="true" />
            support@dealflow.example
          </a>
        </div>
      </div>

      <div className="rounded-[14px] bg-surface border border-hairline shadow-soft p-6 sm:p-8">
        <h2 className="font-heading text-[24px] sm:text-[28px] font-semibold leading-[1.3] text-heading">
          Report a technical problem
        </h2>
        <p className="mt-1 text-base text-body">
          Your report is saved directly to our support queue.
        </p>

        {sent ? (
          <div className="mt-6 rounded-[10px] bg-status-pass-tint border border-brand/25 p-6 text-center space-y-3">
            <CheckCircle2 strokeWidth={1.75} className="w-10 h-10 text-status-pass mx-auto" aria-hidden="true" />
            <p className="font-heading text-lg font-semibold text-heading">Problem report received</p>
            <p className="text-base text-body">
              Thank you for letting us know. We will look into it promptly.
            </p>
            <button
              type="button"
              onClick={() => setSent(false)}
              className="min-h-[48px] px-5 py-2.5 rounded-[10px] border border-brand bg-surface text-green-ink text-base font-semibold hover:bg-brand-tint active:bg-brand-tint cursor-pointer transition-[background-color,transform] duration-150 motion-safe:hover:-translate-y-0.5"
            >
              Submit another report
            </button>
          </div>
        ) : (
          <form onSubmit={handleReportProblem} className="mt-5 space-y-4" noValidate>
            {err && (
              <div
                role="alert"
                className="rounded-[10px] bg-status-fail-tint border border-status-fail/25 px-4 py-3 flex items-start gap-2.5 text-base text-status-fail-ink"
              >
                <AlertCircle strokeWidth={1.75} className="w-5 h-5 text-status-fail shrink-0 mt-0.5" aria-hidden="true" />
                <span>{err}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="help-name" className="block text-base font-semibold text-heading mb-1">
                  Your name *
                </label>
                <input
                  id="help-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={`w-full min-h-[48px] rounded-[10px] border bg-surface px-4 py-2.5 text-base text-heading focus:outline-none focus:ring-3 ${
                    err && name.trim().length < 2
                      ? 'border-status-fail focus:border-status-fail focus:ring-status-fail/15'
                      : 'border-input focus:border-brand focus:ring-brand/15'
                  }`}
                />
              </div>
              <div>
                <label htmlFor="help-email" className="block text-base font-semibold text-heading mb-1">
                  Email address *
                </label>
                <input
                  id="help-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`w-full min-h-[48px] rounded-[10px] border bg-surface px-4 py-2.5 text-base text-heading focus:outline-none focus:ring-3 ${
                    err && !isValidEmailAddress(email)
                      ? 'border-status-fail focus:border-status-fail focus:ring-status-fail/15'
                      : 'border-input focus:border-brand focus:ring-brand/15'
                  }`}
                />
              </div>
            </div>

            <div>
              <label htmlFor="help-topic" className="block text-base font-semibold text-heading mb-1">
                Problem category
              </label>
              <select
                id="help-topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full min-h-[48px] rounded-[10px] border border-input bg-surface px-4 py-2.5 text-base text-heading focus:border-brand focus:outline-none focus:ring-3 focus:ring-brand/15"
              >
                <option value="Broken page or bug">Broken page or bug</option>
                <option value="Sign-in or shop edit issue">Sign-in or shop edit issue</option>
                <option value="Wrong match rule">Wrong match rule or score</option>
                <option value="Shop listing concern">Shop listing concern</option>
              </select>
            </div>

            <div>
              <label htmlFor="help-details" className="block text-base font-semibold text-heading mb-1">
                What happened? *
              </label>
              <textarea
                id="help-details"
                rows={4}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Tell us which page or button had an issue..."
                className={`w-full rounded-[10px] border bg-surface px-4 py-3 text-base text-heading focus:outline-none focus:ring-3 ${
                  err && details.trim().length < 5
                    ? 'border-status-fail focus:border-status-fail focus:ring-status-fail/15'
                    : 'border-input focus:border-brand focus:ring-brand/15'
                }`}
              />
            </div>

            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-2 min-h-[48px] px-6 py-2.5 rounded-[10px] bg-brand text-surface text-base font-semibold hover:bg-brand-hover active:bg-brand-pressed cursor-pointer disabled:opacity-50 transition-[background-color,transform] duration-150 motion-safe:hover:-translate-y-0.5"
            >
              {busy ? (
                <>
                  <Loader2 strokeWidth={1.75} className="w-5 h-5 animate-spin" aria-hidden="true" />
                  Submitting...
                </>
              ) : (
                <>
                  <Send strokeWidth={1.75} className="w-4 h-4" aria-hidden="true" />
                  Submit problem report
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}

export function NotFoundPage() {
  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 py-20 text-center space-y-5">
      <p className="eyebrow text-green-ink">404 · Page not found</p>
      <h1 className="font-heading text-[34px] sm:text-[44px] lg:text-[48px] leading-[1.15] font-bold tracking-[-0.02em] text-heading">
        We couldn&apos;t find that page
      </h1>
      <p className="text-base sm:text-lg text-body max-w-md mx-auto leading-[1.6]">
        The link may have moved or been mistyped. Jump back to live matching, browse shops, or add
        your own shop.
      </p>
      <div className="flex flex-wrap justify-center gap-3 pt-2">
        <Link
          to="/"
          className="font-heading inline-flex items-center min-h-[48px] px-6 py-3 rounded-[10px] bg-brand text-surface text-[15px] sm:text-base font-semibold hover:bg-brand-hover active:bg-brand-pressed transition-[background-color,transform] duration-150 motion-safe:hover:-translate-y-0.5"
        >
          Back to home
        </Link>
        <Link
          to="/directory"
          className="font-heading inline-flex items-center min-h-[48px] px-6 py-3 rounded-[10px] border border-brand bg-surface text-green-ink text-[15px] sm:text-base font-semibold hover:bg-brand-tint active:bg-brand-tint transition-[background-color,transform] duration-150 motion-safe:hover:-translate-y-0.5"
        >
          Browse directory
        </Link>
        <Link
          to="/add-shop"
          className="font-heading inline-flex items-center min-h-[48px] px-6 py-3 rounded-[10px] border border-brand bg-surface text-green-ink text-[15px] sm:text-base font-semibold hover:bg-brand-tint active:bg-brand-tint transition-[background-color,transform] duration-150 motion-safe:hover:-translate-y-0.5"
        >
          Add your shop
        </Link>
      </div>
    </main>
  );
}
