import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { X, Mail, Lock, User, Loader2, Sparkles, AlertCircle, Store } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function AuthModal() {
  const {
    authModalOpen,
    authModalReason,
    closeAuthModal,
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
    enterDemoSession,
    language,
  } = useApp();

  const navigate = useNavigate();
  const location = useLocation();
  const hi = language === 'hi';

  const [mode, setMode] = useState('signin'); // 'signin' | 'signup'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!authModalOpen) {
      setErrorMsg('');
      setBusy(false);
      return undefined;
    }
    const onKey = (e) => {
      if (e.key === 'Escape') closeAuthModal();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [authModalOpen, closeAuthModal]);

  if (!authModalOpen) return null;

  const mapAuthError = (err) => {
    const code = err?.code || '';
    const msg = err?.message || '';
    if (code === 'auth/operation-not-allowed' || msg.includes('operation-not-allowed')) {
      return hi
        ? 'ईमेल/पासवर्ड लॉगिन अभी Firebase Console में चालू नहीं है। कृपया "Google से साइन इन" चुनें या Firebase Console > Authentication > Sign-in method में Email/Password चालू करें।'
        : 'Email/Password sign-in is not yet enabled in the Firebase Console. Please use "Continue with Google" below, or enable Email/Password under Firebase Console → Authentication → Sign-in method.';
    }
    if (code === 'auth/popup-closed-by-user') {
      return hi ? 'साइन-इन विंडो बंद कर दी गई।' : 'Sign-in window was closed before finishing.';
    }
    if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
      return hi ? 'ईमेल या पासवर्ड सही नहीं है।' : 'Incorrect email or password. Please check and try again.';
    }
    if (code === 'auth/email-already-in-use') {
      return hi ? 'यह ईमेल पहले से पंजीकृत है। कृपया साइन इन करें।' : 'This email already has an account. Switch to Sign in.';
    }
    if (code === 'auth/weak-password') {
      return hi ? 'कम से कम 6 अक्षरों का पासवर्ड डालें।' : 'Please enter a password of at least 6 characters.';
    }
    return msg || 'Could not complete sign in. Please try again.';
  };

  const handleGoogle = async () => {
    setErrorMsg('');
    setBusy(true);
    try {
      await signInWithGoogle();
      closeAuthModal();
    } catch (err) {
      setErrorMsg(mapAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg(hi ? 'सही ईमेल पता डालें।' : 'Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg(hi ? 'कम से कम 6 अक्षरों का पासवर्ड डालें।' : 'Password must be at least 6 characters.');
      return;
    }
    if (mode === 'signup' && name.trim().length < 2) {
      setErrorMsg(hi ? 'अपना पूरा नाम लिखें।' : 'Please enter your name (at least 2 characters).');
      return;
    }

    setBusy(true);
    try {
      if (mode === 'signup') {
        await signUpWithEmail(name, email, password);
      } else {
        await signInWithEmail(email, password);
      }
      closeAuthModal();
    } catch (err) {
      setErrorMsg(mapAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleContinueDemo = async () => {
    setBusy(true);
    try {
      await enterDemoSession();
      closeAuthModal();
      if (location.pathname !== '/') {
        navigate('/#try-it');
      } else {
        const el = document.getElementById('try-it');
        el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="dealflow-auth-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-backdrop backdrop-blur-xs p-4 overflow-y-auto"
    >
      <div className="w-full max-w-md rounded-[14px] bg-surface border border-hairline shadow-float overflow-hidden my-auto">
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-hairline bg-subtle">
          <div>
            <p className="eyebrow text-green-ink">
              {hi ? 'DealFlow खाता' : 'DealFlow account'}
            </p>
            <h2
              id="dealflow-auth-title"
              className="font-heading mt-1 text-[22px] sm:text-[24px] font-semibold leading-[1.3] text-heading"
            >
              {mode === 'signin'
                ? hi
                  ? 'साइन इन करें'
                  : 'Sign in to DealFlow'
                : hi
                  ? 'मुफ़्त खाता बनाएँ'
                  : 'Create a free account'}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeAuthModal}
            aria-label="Close sign-in dialog"
            className="inline-flex items-center justify-center w-10 h-10 rounded-[10px] text-muted hover:bg-hairline/60 hover:text-heading cursor-pointer transition-colors"
          >
            <X strokeWidth={1.75} className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {authModalReason && (
            <div className="rounded-[10px] bg-brand-tint border border-brand/25 px-4 py-3 text-base text-heading">
              {authModalReason}
            </div>
          )}

          {/* Mode Tabs */}
          <div role="tablist" className="flex items-center gap-6 border-b border-hairline">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'signin'}
              onClick={() => {
                setMode('signin');
                setErrorMsg('');
              }}
              className={`font-heading min-h-[44px] pb-2.5 -mb-px border-b-[3px] text-[15px] sm:text-base font-semibold transition-colors cursor-pointer ${
                mode === 'signin'
                  ? 'border-brand text-green-ink'
                  : 'border-transparent text-muted hover:text-heading'
              }`}
            >
              {hi ? 'साइन इन' : 'Sign in'}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'signup'}
              onClick={() => {
                setMode('signup');
                setErrorMsg('');
              }}
              className={`font-heading min-h-[44px] pb-2.5 -mb-px border-b-[3px] text-[15px] sm:text-base font-semibold transition-colors cursor-pointer ${
                mode === 'signup'
                  ? 'border-brand text-green-ink'
                  : 'border-transparent text-muted hover:text-heading'
              }`}
            >
              {hi ? 'नया खाता' : 'Create account'}
            </button>
          </div>

          {/* Google Sign In */}
          <button
            type="button"
            disabled={busy}
            onClick={handleGoogle}
            className="font-heading w-full min-h-[48px] px-4 py-2.5 rounded-[10px] border border-input bg-surface hover:bg-subtle text-heading text-[15px] sm:text-base font-semibold flex items-center justify-center gap-3 transition-[background-color,transform] duration-150 motion-safe:hover:-translate-y-0.5 cursor-pointer disabled:opacity-50"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
            <span>{hi ? 'Google से जारी रखें' : 'Continue with Google'}</span>
          </button>

          <div className="relative flex items-center justify-center">
            <div className="w-full border-t border-hairline" />
            <span className="bg-surface px-3 text-base text-muted shrink-0">
              {hi ? 'या ईमेल से' : 'or with email'}
            </span>
            <div className="w-full border-t border-hairline" />
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="rounded-[10px] bg-status-fail-tint border border-status-fail/25 px-4 py-3 flex items-start gap-2.5 text-base text-status-fail-ink"
            >
              <AlertCircle strokeWidth={1.75} className="w-5 h-5 text-status-fail shrink-0 mt-0.5" aria-hidden="true" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Email/Password Form */}
          <form onSubmit={handleEmailSubmit} className="space-y-3.5" noValidate>
            {mode === 'signup' && (
              <div>
                <label htmlFor="auth-name" className="block text-base font-semibold text-heading mb-1">
                  {hi ? 'आपका नाम' : 'Your full name'}
                </label>
                <div className="relative">
                  <User
                    strokeWidth={1.75}
                    className="w-5 h-5 text-muted absolute left-3.5 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    id="auth-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Rajesh Verma"
                    className={`w-full min-h-[48px] pl-11 pr-4 rounded-[10px] border bg-surface text-base text-heading focus:outline-none focus:ring-3 ${
                      errorMsg && name.trim().length < 2
                        ? 'border-status-fail focus:border-status-fail focus:ring-status-fail/15'
                        : 'border-input focus:border-brand focus:ring-brand/15'
                    }`}
                  />
                </div>
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-base font-semibold text-heading mb-1">
                {hi ? 'ईमेल पता' : 'Email address'}
              </label>
              <div className="relative">
                <Mail
                  strokeWidth={1.75}
                  className="w-5 h-5 text-muted absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="owner@yourshop.in"
                  className={`w-full min-h-[48px] pl-11 pr-4 rounded-[10px] border bg-surface text-base text-heading focus:outline-none focus:ring-3 ${
                    errorMsg && (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
                      ? 'border-status-fail focus:border-status-fail focus:ring-status-fail/15'
                      : 'border-input focus:border-brand focus:ring-brand/15'
                  }`}
                />
              </div>
            </div>

            <div>
              <label htmlFor="auth-password" className="block text-base font-semibold text-heading mb-1">
                {hi ? 'पासवर्ड' : 'Password'}
              </label>
              <div className="relative">
                <Lock
                  strokeWidth={1.75}
                  className="w-5 h-5 text-muted absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  id="auth-password"
                  type="password"
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className={`w-full min-h-[48px] pl-11 pr-4 rounded-[10px] border bg-surface text-base text-heading focus:outline-none focus:ring-3 ${
                    errorMsg && password.length < 6
                      ? 'border-status-fail focus:border-status-fail focus:ring-status-fail/15'
                      : 'border-input focus:border-brand focus:ring-brand/15'
                  }`}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="font-heading w-full min-h-[48px] rounded-[10px] bg-brand text-surface text-[15px] sm:text-base font-semibold hover:bg-brand-hover active:bg-brand-pressed transition-[background-color,transform] duration-150 motion-safe:hover:-translate-y-0.5 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {busy ? (
                <>
                  <Loader2 strokeWidth={1.75} className="w-5 h-5 animate-spin" aria-hidden="true" />
                  <span>{hi ? 'प्रतीक्षा करें...' : 'Please wait...'}</span>
                </>
              ) : (
                <span>
                  {mode === 'signin'
                    ? hi
                      ? 'ईमेल से साइन इन करें'
                      : 'Sign in with email'
                    : hi
                      ? 'खाता बनाएँ'
                      : 'Create free account'}
                </span>
              )}
            </button>
          </form>

          {/* Instant Demo Session Option (no password needed) */}
          <div className="pt-4 border-t border-hairline">
            <button
              type="button"
              disabled={busy}
              onClick={handleContinueDemo}
              className="font-heading w-full min-h-[48px] px-4 py-2.5 rounded-[10px] bg-subtle border border-input hover:border-brand hover:bg-brand-tint text-green-ink text-[15px] sm:text-base font-semibold flex items-center justify-center gap-2 transition-[background-color,border-color,transform] duration-150 motion-safe:hover:-translate-y-0.5 cursor-pointer"
            >
              <Sparkles strokeWidth={1.75} className="w-4 h-4 text-brand shrink-0" aria-hidden="true" />
              <span>
                {hi
                  ? "Aarya's Food Store (डेमो) के रूप में जारी रखें"
                  : "Continue as Aarya's Food Store (demo)"}
              </span>
            </button>
            <p className="mt-2 text-center text-base text-muted">
              {hi
                ? 'बिना पासवर्ड के तुरंत मैचिंग आज़माएँ या अपनी दुकान जोड़ें।'
                : 'No password needed to explore matches—or sign in to list your own shop.'}
            </p>
            <div className="mt-3 text-center">
              <button
                type="button"
                onClick={() => {
                  closeAuthModal();
                  navigate('/add-shop');
                }}
                className="font-heading inline-flex items-center gap-1.5 text-[15px] sm:text-base font-semibold text-green-ink hover:underline underline-offset-4 cursor-pointer"
              >
                <Store strokeWidth={1.75} className="w-4 h-4 text-brand" aria-hidden="true" />
                {hi ? 'सीधे अपनी दुकान जोड़ें' : 'Go straight to Add your shop'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
