import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Store,
  Pencil,
  Trash2,
  ShieldCheck,
  AlertTriangle,
  ArrowRight,
  Inbox,
  CheckCircle2,
  Loader2,
  Lock,
  LayoutGrid,
  Settings,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { computeProfileCompleteness, deleteUserShop } from '../lib/firestoreService';

export default function MyShopPage() {
  const {
    user,
    ownedShop,
    myPrivateContact,
    connectionRequests,
    refreshOwnedShop,
    openAuthModal,
    showToast,
    triggerDemoBriefJump,
  } = useApp();

  const navigate = useNavigate();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [dashSection, setDashSection] = useState('overview'); // 'overview' | 'profile' | 'requests' | 'settings'

  const completenessInfo = useMemo(() => {
    if (!ownedShop) return { score: 0, tips: [] };
    const cap = ownedShop.capabilities?.[0];
    const need = ownedShop.needs?.[0];
    return computeProfileCompleteness({
      name: ownedShop.name,
      ownerName: myPrivateContact?.ownerName || ownedShop.ownerName,
      city: ownedShop.city,
      state: ownedShop.state,
      industry: ownedShop.industry,
      size: ownedShop.size,
      description: ownedShop.description,
      offerItem: cap?.item,
      minOrderQty: cap?.minOrderQty ?? ownedShop.minOrderQty,
      maxMonthlyCapacity: cap?.maxMonthlyCapacity,
      regionsServed: ownedShop.regionsServed,
      certifications: ownedShop.certifications,
      needItem: need?.item,
      needQty: need?.qtyPerMonth,
      needRegion: need?.regionRequired,
      contactPhone: myPrivateContact?.contactPhone,
      contactEmail: myPrivateContact?.contactEmail,
      registrationNumber: ownedShop.registrationNumber,
    });
  }, [ownedShop, myPrivateContact]);

  if (!user) {
    return (
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center">
        <div className="rounded-[14px] bg-surface border border-hairline shadow-soft p-8 sm:p-10">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-[12px] bg-surface border border-hairline shadow-soft text-brand mx-auto">
            <Store strokeWidth={1.75} className="w-7 h-7" aria-hidden="true" />
          </div>
          <h1 className="font-heading mt-4 text-[34px] sm:text-[40px] font-bold leading-[1.15] tracking-[-0.02em] text-heading">
            Sign in to manage your shop
          </h1>
          <p className="mt-2 text-base text-body max-w-md mx-auto">
            View incoming connection requests, edit your capabilities, or update your private contact
            details.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => openAuthModal('Sign in to open your My shop dashboard.')}
              className="font-heading min-h-[48px] px-6 py-2.5 rounded-[10px] bg-brand text-surface text-[15px] sm:text-base font-semibold hover:bg-brand-hover active:bg-brand-pressed cursor-pointer transition-[background-color,transform] duration-150 motion-safe:hover:-translate-y-0.5"
            >
              Sign in
            </button>
            <Link
              to="/add-shop"
              className="font-heading inline-flex items-center min-h-[48px] px-6 py-2.5 rounded-[10px] border border-brand bg-surface text-green-ink text-[15px] sm:text-base font-semibold hover:bg-brand-tint active:bg-brand-tint transition-[background-color,transform] duration-150 motion-safe:hover:-translate-y-0.5"
            >
              Add your shop
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (!ownedShop) {
    return (
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center">
        <div className="rounded-[14px] bg-surface border border-hairline shadow-soft p-8 sm:p-10">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-[12px] bg-surface border border-hairline shadow-soft text-brand mx-auto">
            <Store strokeWidth={1.75} className="w-7 h-7" aria-hidden="true" />
          </div>
          <h1 className="font-heading mt-4 text-[34px] sm:text-[40px] font-bold leading-[1.15] tracking-[-0.02em] text-heading">
            You haven&apos;t added a shop yet
          </h1>
          <p className="mt-2 text-base text-body max-w-md mx-auto">
            Add your business in 4 simple steps so buyers and suppliers across India can match with
            you.
          </p>
          <Link
            to="/add-shop"
            className="font-heading mt-6 inline-flex items-center gap-2 min-h-[48px] px-6 py-3 rounded-[10px] bg-brand text-surface text-[15px] sm:text-base font-semibold hover:bg-brand-hover active:bg-brand-pressed transition-[background-color,transform] duration-150 motion-safe:hover:-translate-y-0.5"
          >
            Add your shop now
            <ArrowRight strokeWidth={1.75} className="w-5 h-5" aria-hidden="true" />
          </Link>
        </div>
      </main>
    );
  }

  const incomingRequests = connectionRequests.filter((r) => r.toOwnerUid === user.uid);
  const outgoingRequests = connectionRequests.filter((r) => r.fromOwnerUid === user.uid);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteUserShop(user.uid);
      await refreshOwnedShop();
      showToast('Your shop has been removed from DealFlow.', 'info');
      navigate('/');
    } catch (err) {
      showToast(err?.message || 'Could not delete shop.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const cap = ownedShop.capabilities?.[0];
  const need = ownedShop.needs?.[0];
  const shopBrief = `We are ${ownedShop.name} in ${ownedShop.city}, ${ownedShop.state}. ${
    need ? `We need ${need.item}, ${need.qtyPerMonth} units/month in ${need.regionRequired}. ` : ''
  }${cap ? `We offer ${cap.item}.` : ''}`;

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutGrid },
    { id: 'profile', label: 'Profile & Trust', icon: ShieldCheck },
    { id: 'requests', label: 'Requests & Inbox', icon: Inbox },
    { id: 'settings', label: 'Manage shop', icon: Settings },
  ];

  const showProfile = dashSection === 'overview' || dashSection === 'profile';
  const showRequests = dashSection === 'overview' || dashSection === 'requests';
  const showDanger = dashSection === 'overview' || dashSection === 'settings';

  return (
    <main className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Charcoal Dashboard Sidebar Nav */}
        <aside className="lg:col-span-3 rounded-[14px] bg-charcoal text-on-dark p-3 sm:p-4 shadow-soft lg:sticky lg:top-24">
          <p className="eyebrow text-on-dark-muted px-3 pt-1 pb-2.5 hidden lg:block">
            My shop dashboard
          </p>
          <nav aria-label="Shop dashboard sections" className="flex flex-wrap lg:flex-col gap-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = dashSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setDashSection(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`font-heading flex items-center gap-2.5 min-h-[44px] px-3.5 py-2 rounded-[10px] text-[15px] font-semibold transition-colors cursor-pointer lg:w-full text-left ${
                    active
                      ? 'bg-brand text-surface shadow-soft'
                      : 'text-on-dark-muted hover:text-on-dark hover:bg-charcoal-deep'
                  }`}
                >
                  <Icon
                    strokeWidth={1.75}
                    className={`w-4 h-4 shrink-0 ${active ? 'text-surface' : 'text-on-dark'}`}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Workspace */}
        <div className="lg:col-span-9 space-y-6">
          {/* Header Card */}
          <div className="rounded-[14px] bg-surface border border-hairline shadow-soft p-6 sm:p-8 flex flex-col xl:flex-row xl:items-center justify-between gap-6">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="font-heading text-[32px] sm:text-[40px] font-bold leading-[1.15] tracking-[-0.02em] text-heading">
                  {ownedShop.name}
                </h1>
                <span
                  className={`badge inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-[12px] sm:text-[13px] font-semibold ${
                    ownedShop.verified
                      ? 'bg-brand text-surface'
                      : 'bg-status-partial-tint border border-status-partial/25 text-status-partial-ink'
                  }`}
                >
                  {ownedShop.verified ? (
                    <CheckCircle2 strokeWidth={1.75} className="w-4 h-4 text-surface" aria-hidden="true" />
                  ) : (
                    <AlertTriangle strokeWidth={1.75} className="w-4 h-4 text-status-partial-ink" aria-hidden="true" />
                  )}
                  {ownedShop.verified ? 'Verified' : 'Unverified'}
                </span>
                <span
                  className={`badge inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-[12px] sm:text-[13px] font-semibold border ${
                    ownedShop.status === 'active'
                      ? 'bg-status-pass-tint border-brand/25 text-status-pass-ink'
                      : 'bg-status-fail-tint border-status-fail/25 text-status-fail-ink'
                  }`}
                >
                  {ownedShop.status === 'active' ? (
                    <CheckCircle2 strokeWidth={1.75} className="w-4 h-4 text-status-pass" aria-hidden="true" />
                  ) : (
                    <AlertTriangle strokeWidth={1.75} className="w-4 h-4 text-status-fail" aria-hidden="true" />
                  )}
                  Status: {ownedShop.status}
                </span>
              </div>
              <p className="mt-1.5 text-base text-muted">
                {ownedShop.city}, {ownedShop.state} · {ownedShop.industry} · {ownedShop.yearsActive} yrs active
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  triggerDemoBriefJump(shopBrief);
                  navigate('/#try-it');
                }}
                className="font-heading inline-flex items-center gap-2 min-h-[48px] px-4 py-2 rounded-[10px] bg-brand text-surface text-[15px] font-semibold hover:bg-brand-hover active:bg-brand-pressed cursor-pointer transition-[background-color,transform] duration-150 motion-safe:hover:-translate-y-0.5"
              >
                Find matches
                <ArrowRight strokeWidth={1.75} className="w-4 h-4" />
              </button>
              <Link
                to="/add-shop?edit=1"
                className="font-heading inline-flex items-center gap-2 min-h-[48px] px-4 py-2 rounded-[10px] border border-brand bg-surface text-green-ink text-[15px] font-semibold hover:bg-brand-tint active:bg-brand-tint transition-[background-color,transform] duration-150 motion-safe:hover:-translate-y-0.5"
              >
                <Pencil strokeWidth={1.75} className="w-4 h-4" aria-hidden="true" />
                Edit shop
              </Link>
              <Link
                to={`/shop/${ownedShop.id}`}
                className="font-heading inline-flex items-center gap-2 min-h-[48px] px-4 py-2 rounded-[10px] border border-brand bg-surface text-green-ink text-[15px] font-semibold hover:bg-brand-tint active:bg-brand-tint transition-[background-color,transform] duration-150 motion-safe:hover:-translate-y-0.5"
              >
                Public view
              </Link>
            </div>
          </div>

          {ownedShop.status === 'pending' && (
            <div className="rounded-[10px] bg-status-partial-tint border border-status-partial/25 p-5 flex items-start gap-3">
              <AlertTriangle strokeWidth={1.75} className="w-6 h-6 text-status-partial-ink shrink-0 mt-0.5" aria-hidden="true" />
              <p className="text-base text-status-partial-ink">
                Your listing was flagged by community reports and is currently marked{' '}
                <strong>pending</strong> while reviewed. Review your details or contact support.
              </p>
            </div>
          )}

          {(showProfile || showRequests) && (
            <div className={`grid grid-cols-1 ${showProfile && showRequests ? 'lg:grid-cols-12' : ''} gap-6`}>
              {/* Profile Completeness & Tips */}
              {showProfile && (
                <section
                  className={`${showRequests ? 'lg:col-span-6' : ''} rounded-[14px] bg-surface border border-hairline shadow-soft hover:shadow-card-hover motion-safe:hover:-translate-y-1 transition-[box-shadow,transform] duration-200 p-6 space-y-4`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-heading text-[22px] sm:text-[24px] font-semibold leading-[1.3] text-heading">
                      Profile completeness
                    </h2>
                    <span className="font-body text-2xl font-semibold tabular-nums text-green-ink">
                      {completenessInfo.score}%
                    </span>
                  </div>

                  <div className="h-3 w-full rounded-full bg-brand-tint overflow-hidden">
                    <div
                      className="h-full rounded-full bg-brand"
                      style={{ width: `${completenessInfo.score}%` }}
                    />
                  </div>

                  {completenessInfo.tips.length === 0 ? (
                    <p className="inline-flex items-center gap-2 text-base text-heading font-medium">
                      <CheckCircle2 strokeWidth={1.75} className="w-5 h-5 text-status-pass" />
                      Great! Your profile has everything buyers and suppliers look for.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      <p className="text-base font-semibold text-muted">Ways to boost your ranking:</p>
                      <ul className="space-y-2">
                        {completenessInfo.tips.map((tip) => (
                          <li key={tip} className="text-base text-body flex items-start gap-2">
                            <ShieldCheck strokeWidth={1.75} className="w-4 h-4 text-status-pass shrink-0 mt-1" aria-hidden="true" />
                            <span>{tip}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Private contact summary */}
                  <div className="pt-4 border-t border-hairline">
                    <p className="text-base font-semibold text-heading flex items-center gap-1.5">
                      <Lock strokeWidth={1.75} className="w-4 h-4 text-brand" aria-hidden="true" />
                      Private contact details (only shared after acceptance)
                    </p>
                    <p className="mt-1 text-base text-muted">
                      Owner: {myPrivateContact?.ownerName || ownedShop.ownerName || 'Not set'} · Phone:{' '}
                      {myPrivateContact?.contactPhone || 'Not set'} · Email:{' '}
                      {myPrivateContact?.contactEmail || 'Not set'}
                    </p>
                  </div>
                </section>
              )}

              {/* Connection Requests Summary */}
              {showRequests && (
                <section
                  className={`${showProfile ? 'lg:col-span-6' : ''} rounded-[14px] bg-surface border border-hairline shadow-soft hover:shadow-card-hover motion-safe:hover:-translate-y-1 transition-[box-shadow,transform] duration-200 p-6 space-y-4`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-heading text-[22px] sm:text-[24px] font-semibold leading-[1.3] text-heading">
                      Connection requests
                    </h2>
                    <Link
                      to="/#inbox"
                      className="font-heading inline-flex items-center gap-1.5 text-[15px] font-semibold text-green-ink hover:underline underline-offset-4"
                    >
                      <Inbox strokeWidth={1.75} className="w-4 h-4" aria-hidden="true" />
                      Open full inbox
                    </Link>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-[10px] bg-subtle border border-hairline p-4">
                      <p className="font-heading text-[15px] font-medium text-muted">Incoming</p>
                      <p className="font-body text-3xl font-semibold tabular-nums text-heading">
                        {incomingRequests.length}
                      </p>
                    </div>
                    <div className="rounded-[10px] bg-subtle border border-hairline p-4">
                      <p className="font-heading text-[15px] font-medium text-muted">Outgoing</p>
                      <p className="font-body text-3xl font-semibold tabular-nums text-heading">
                        {outgoingRequests.length}
                      </p>
                    </div>
                  </div>

                  {connectionRequests.length === 0 ? (
                    <p className="text-base text-muted">
                      No requests yet. Run a live match to send your first introduction.
                    </p>
                  ) : (
                    <ul className="space-y-2.5">
                      {connectionRequests.slice(0, 4).map((req) => (
                        <li
                          key={req.id}
                          className="rounded-[10px] border border-hairline bg-subtle px-4 py-3 flex items-center justify-between gap-3"
                        >
                          <div>
                            <p className="font-heading text-base font-semibold text-heading">
                              {req.fromOwnerUid === user.uid ? `To: ${req.toCompanyName}` : `From: ${req.fromCompanyName}`}
                            </p>
                            <p className="font-body text-[15px] text-muted tabular-nums">
                              {req.score}% match · Status: {req.status.replace('_', ' ')}
                            </p>
                          </div>
                          <Link
                            to="/#inbox"
                            className="font-heading text-[15px] font-semibold text-green-ink hover:underline underline-offset-4 whitespace-nowrap"
                          >
                            Manage
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              )}
            </div>
          )}

          {/* Delete Shop Danger Zone (inline confirmation, never window.confirm) */}
          {showDanger && (
            <section className="rounded-[14px] bg-surface border border-status-fail/25 shadow-soft p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-heading text-[18px] sm:text-[20px] font-semibold text-heading">Delete your shop listing</h2>
                <p className="text-base text-muted">
                  Removes your shop and private contact details from DealFlow immediately.
                </p>
              </div>

              {!confirmDelete ? (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex items-center gap-2 min-h-[48px] px-4 py-2 rounded-[10px] border border-status-fail/35 bg-surface text-status-fail-ink text-base font-semibold hover:bg-status-fail-tint cursor-pointer shrink-0 transition-[background-color,transform] duration-150 motion-safe:hover:-translate-y-0.5"
                >
                  <Trash2 strokeWidth={1.75} className="w-4 h-4 text-status-fail" aria-hidden="true" />
                  Delete shop
                </button>
              ) : (
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    disabled={deleting}
                    onClick={handleDelete}
                    className="inline-flex items-center gap-2 min-h-[48px] px-4 py-2 rounded-[10px] bg-status-fail text-surface text-base font-semibold hover:bg-status-fail-ink cursor-pointer disabled:opacity-50 transition-[background-color,transform] duration-150 motion-safe:hover:-translate-y-0.5"
                  >
                    {deleting ? <Loader2 strokeWidth={1.75} className="w-4 h-4 animate-spin" /> : 'Confirm permanent delete'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="min-h-[48px] px-4 py-2 rounded-[10px] border border-brand bg-surface text-base font-semibold text-green-ink hover:bg-brand-tint active:bg-brand-tint cursor-pointer transition-[background-color,transform] duration-150 motion-safe:hover:-translate-y-0.5"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </section>
          )}
        </div>
      </div>
    </main>
  );
}
