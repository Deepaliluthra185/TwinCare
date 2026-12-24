'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/useAuth';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Activity,
  FileText,
  ClipboardCheck,
  Pill,
  MessageSquare,
  FlaskConical,
  Stethoscope,
  ShieldAlert,
  Settings,
  LogOut,
  ChevronDown,
  Plus,
  Menu,
  X,
} from 'lucide-react';

const NAV_GROUPS = [
  {
    label: 'Overview',
    items: [
      { href: '/dashboard', label: 'Body twin', Icon: Activity },
      { href: '/reports', label: 'Lab reports', Icon: FileText },
      { href: '/check-in', label: 'Check-in', Icon: ClipboardCheck },
      { href: '/medicines', label: 'Medicines', Icon: Pill },
    ],
  },
  {
    label: 'Tools',
    items: [
      { href: '/assistant', label: 'Assistant', Icon: MessageSquare },
      { href: '/what-if', label: 'What-if', Icon: FlaskConical },
      { href: '/doctor-summary', label: 'Doctor summary', Icon: Stethoscope },
    ],
  },
  {
    label: 'Account',
    items: [
      { href: '/emergency-card', label: 'Emergency card', Icon: ShieldAlert },
      { href: '/settings', label: 'Settings', Icon: Settings },
    ],
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { profile, profiles, switchProfile, logout } = useAuth();
  const [showProfiles, setShowProfiles] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const initials = (name: string) =>
    name
      .trim()
      .split(/\s+/)
      .map((w) => w[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);

  const renderNavContent = (isMobileDrawer = false) => (
    <div
      className="flex flex-col h-full tc-glass"
      style={{
        background: 'rgba(255, 255, 255, 0.62)',
        borderRadius: 24,
        border: '1px solid rgba(255, 255, 255, 0.80)',
        boxShadow: '0 10px 40px rgba(60, 80, 160, 0.12)',
        overflow: 'hidden',
      }}
    >
      {/* Logo */}
      <div
        className="flex items-center justify-between px-5 py-4"
        style={{ borderBottom: '1px solid var(--border-subtle)' }}
      >
        <Link
          href="/dashboard"
          className="flex items-center gap-2.5"
          style={{ textDecoration: 'none', color: 'var(--text-primary)' }}
          onClick={() => setMobileOpen(false)}
        >
          <span
            style={{
              width: 30,
              height: 30,
              borderRadius: '50%',
              background: 'var(--accent)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Activity size={16} color="#FFFFFF" strokeWidth={2} />
          </span>
          <span style={{ fontWeight: 600, fontSize: '1rem', letterSpacing: '-0.02em' }}>
            TwinCare
          </span>
        </Link>

        {isMobileDrawer && (
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setMobileOpen(false)}
            style={{
              background: 'rgba(255,255,255,0.75)',
              border: '1px solid rgba(255,255,255,0.9)',
              borderRadius: '50%',
              width: 30,
              height: 30,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: 'var(--text-primary)',
            }}
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* Profile switcher */}
      <div className="px-3 py-3" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
        <button
          type="button"
          onClick={() => setShowProfiles((s) => !s)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            width: '100%',
            padding: '8px 10px',
            borderRadius: 16,
            background: 'rgba(255, 255, 255, 0.78)',
            border: '1px solid rgba(255, 255, 255, 0.94)',
            cursor: 'pointer',
            transition: 'background 140ms ease',
          }}
        >
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: '50%',
              background: 'var(--navy-pill)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.72rem',
              fontWeight: 600,
              color: '#FFFFFF',
              flexShrink: 0,
            }}
          >
            {profile?.name ? initials(profile.name) : 'TC'}
          </div>
          <span
            style={{
              flex: 1,
              textAlign: 'left',
              fontSize: '0.875rem',
              fontWeight: 500,
              color: 'var(--text-primary)',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {profile?.name || 'Profile'}
          </span>
          <ChevronDown
            size={14}
            style={{
              color: 'var(--text-secondary)',
              transform: showProfiles ? 'rotate(180deg)' : 'none',
              transition: 'transform 150ms',
            }}
          />
        </button>

        <AnimatePresence initial={false}>
          {showProfiles && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16, ease: 'easeOut' }}
              style={{
                marginTop: 6,
                background: 'rgba(255, 255, 255, 0.94)',
                border: '1px solid rgba(255, 255, 255, 0.96)',
                borderRadius: 16,
                overflow: 'hidden',
                boxShadow: 'var(--shadow-soft)',
              }}
            >
              {profiles.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    switchProfile(p);
                    setShowProfiles(false);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    width: '100%',
                    padding: '8px 12px',
                    background: p.id === profile?.id ? 'var(--accent-subtle)' : 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    color: p.id === profile?.id ? 'var(--accent)' : 'var(--text-primary)',
                    fontSize: '0.875rem',
                    fontWeight: p.id === profile?.id ? 600 : 400,
                  }}
                >
                  <div
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: '50%',
                      background: 'rgba(20, 24, 43, 0.08)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.6875rem',
                      fontWeight: 600,
                      color: 'var(--text-primary)',
                      flexShrink: 0,
                    }}
                  >
                    {initials(p.name)}
                  </div>
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {p.name}
                  </span>
                  {p.isDefault && (
                    <span style={{ marginLeft: 'auto', fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                      Default
                    </span>
                  )}
                </button>
              ))}
              <div style={{ borderTop: '1px solid var(--border-subtle)' }}>
                <Link
                  href="/settings?tab=profiles"
                  onClick={() => {
                    setShowProfiles(false);
                    setMobileOpen(false);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '9px 12px',
                    fontSize: '0.85rem',
                    fontWeight: 500,
                    color: 'var(--accent)',
                    textDecoration: 'none',
                  }}
                >
                  <Plus size={14} /> Add profile
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Nav groups with shared layoutId sliding active pill */}
      <nav style={{ flex: 1, overflowY: 'auto', padding: '10px 12px' }} aria-label="App navigation">
        {NAV_GROUPS.map((group) => (
          <div key={group.label} style={{ marginBottom: 8 }}>
            <p
              style={{
                fontSize: '12px',
                fontWeight: 500,
                color: 'var(--text-secondary)',
                padding: '8px 10px 4px',
                margin: 0,
              }}
            >
              {group.label}
            </p>
            {group.items.map(({ href, label, Icon }) => {
              const active = pathname === href || pathname.startsWith(href + '/');
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setMobileOpen(false)}
                  style={{ textDecoration: 'none', display: 'block', marginBottom: 2 }}
                >
                  <motion.div
                    whileHover="hover"
                    whileTap={{ scale: 0.98 }}
                    className="relative flex items-center gap-2.5 px-3 py-2.5 rounded-full"
                    style={{
                      color: active ? '#FFFFFF' : 'var(--text-primary)',
                      cursor: 'pointer',
                    }}
                  >
                    {active && !isMobileDrawer && (
                      <motion.span
                        layoutId="tc-sidebar-active"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                        aria-hidden="true"
                        style={{
                          position: 'absolute',
                          inset: 0,
                          borderRadius: 9999,
                          background: 'var(--accent)',
                          boxShadow: '0 6px 16px rgba(47, 91, 234, 0.24)',
                          zIndex: 0,
                        }}
                      />
                    )}
                    {active && isMobileDrawer && (
                      <span
                        aria-hidden="true"
                        style={{
                          position: 'absolute',
                          inset: 0,
                          borderRadius: 9999,
                          background: 'var(--accent)',
                          boxShadow: '0 6px 16px rgba(47, 91, 234, 0.24)',
                          zIndex: 0,
                        }}
                      />
                    )}
                    {!active && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 rounded-full opacity-0 hover:opacity-100 transition-opacity"
                        style={{ background: 'rgba(255, 255, 255, 0.62)', zIndex: 0 }}
                      />
                    )}
                    <motion.span
                      className="relative z-10 flex items-center"
                      variants={{ hover: { x: 2 } }}
                      transition={{ duration: 0.16, ease: 'easeOut' }}
                    >
                      <Icon
                        size={17}
                        strokeWidth={1.7}
                        color={active ? '#FFFFFF' : 'var(--text-secondary)'}
                      />
                    </motion.span>
                    <span
                      className="relative z-10"
                      style={{
                        fontSize: '0.9rem',
                        fontWeight: active ? 600 : 500,
                        color: active ? '#FFFFFF' : 'var(--text-primary)',
                      }}
                    >
                      {label}
                    </span>
                  </motion.div>
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Sign out */}
      <div style={{ padding: '10px 12px 12px', borderTop: '1px solid var(--border-subtle)' }}>
        <motion.button
          type="button"
          whileTap={{ scale: 0.98 }}
          onClick={logout}
          className="tc-btn-ghost w-full justify-start gap-2.5 px-3 py-2.5"
        >
          <LogOut size={17} strokeWidth={1.7} />
          <span style={{ fontSize: '0.9rem' }}>Sign out</span>
        </motion.button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar — floating glass rail (hidden on mobile via class, NO inline display override) */}
      <aside
        className="hidden md:block print:hidden"
        style={{
          position: 'fixed',
          top: 12,
          left: 12,
          bottom: 12,
          width: 236,
          zIndex: 20,
        }}
      >
        {renderNavContent(false)}
      </aside>

      {/* Mobile glass top bar — hidden on desktop via class (no inline display override!) */}
      <div
        className="flex md:hidden print:hidden tc-glass items-center justify-between px-4 py-2.5"
        style={{
          position: 'fixed',
          top: 8,
          left: 8,
          right: 8,
          zIndex: 30,
          borderRadius: 9999,
        }}
      >
        <div className="flex items-center gap-2">
          <div
            style={{
              width: 26,
              height: 26,
              borderRadius: '50%',
              background: 'var(--accent)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Activity size={14} color="#FFFFFF" strokeWidth={2} />
          </div>
          <span style={{ fontWeight: 600, fontSize: '0.95rem', color: 'var(--text-primary)' }}>
            TwinCare
          </span>
        </div>
        <button
          type="button"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          onClick={() => setMobileOpen((o) => !o)}
          style={{
            background: 'rgba(255,255,255,0.72)',
            border: '1px solid rgba(255,255,255,0.9)',
            borderRadius: '50%',
            width: 34,
            height: 34,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            color: 'var(--text-primary)',
          }}
        >
          {mobileOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="fixed inset-0 md:hidden print:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            style={{
              zIndex: 40,
              background: 'rgba(20, 24, 43, 0.28)',
              backdropFilter: 'blur(4px)',
            }}
            onClick={() => setMobileOpen(false)}
          >
            <motion.aside
              initial={{ x: -268 }}
              animate={{ x: 0 }}
              exit={{ x: -268 }}
              transition={{ type: 'spring', stiffness: 360, damping: 34 }}
              style={{
                position: 'absolute',
                top: 10,
                left: 10,
                bottom: 10,
                width: 248,
                zIndex: 41,
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {renderNavContent(true)}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
