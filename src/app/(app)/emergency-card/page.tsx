'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/useAuth';
import Link from 'next/link';
import QRCode from 'qrcode';
import {
  Printer,
  ShieldAlert,
  Droplet,
  AlertTriangle,
  ClipboardList,
  Pill,
  Phone,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';

export default function EmergencyCardPage() {
  const { profile } = useAuth();
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  const p = profile as unknown as Record<string, string> | null;
  const knownConditions: string[] = (() => {
    try {
      return JSON.parse(p?.knownConditions || '[]');
    } catch {
      return [];
    }
  })();
  const allergies: string[] = (() => {
    try {
      return JSON.parse(p?.allergies || '[]');
    } catch {
      return [];
    }
  })();
  const currentMedicines: string[] = (() => {
    try {
      return JSON.parse(p?.currentMedicines || '[]');
    } catch {
      return [];
    }
  })();
  const emergencyContact: { name: string; relation: string; phone: string } | null = (() => {
    try {
      return p?.emergencyContact ? JSON.parse(p.emergencyContact) : null;
    } catch {
      return null;
    }
  })();

  useEffect(() => {
    if (!profile) return;
    const data = JSON.stringify({
      name: profile.name,
      bloodGroup: p?.bloodGroup || 'Unknown',
      allergies,
      conditions: knownConditions,
      medicines: currentMedicines,
      emergency: emergencyContact,
    });
    QRCode.toDataURL(data, { width: 140, margin: 1 }, (err, url) => {
      if (!err) setQrDataUrl(url);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile]);

  if (!profile) return null;

  const bloodGroup = p?.bloodGroup;

  return (
    <div style={{ maxWidth: 720, margin: '0 auto', padding: '20px 24px 36px' }}>
      <div className="tc-glass px-6 py-5 mb-6 flex flex-wrap items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="tc-page-title">Emergency card</h1>
          <p className="tc-caption mt-1">Keep this summary accessible or print it for your wallet.</p>
        </div>
        <button type="button" onClick={() => window.print()} className="tc-btn-navy">
          <Printer size={16} strokeWidth={1.7} />
          Print card
        </button>
      </div>

      {/* High-contrast emergency card */}
      <div
        className="mx-auto max-w-md rounded-3xl p-7 print:shadow-none"
        style={{
          background: '#FFFFFF',
          border: '2px solid rgba(220, 38, 38, 0.32)',
          boxShadow: 'var(--shadow-glass)',
        }}
      >
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <p
              className="text-xs font-semibold flex items-center gap-1.5 mb-1"
              style={{ color: 'var(--status-attention)' }}
            >
              <ShieldAlert size={14} /> Emergency medical card
            </p>
            <h2 className="text-2xl font-semibold m-0" style={{ color: 'var(--text-primary)' }}>
              {profile.name}
            </h2>
            {profile.age && (
              <p className="text-sm m-0 mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                {profile.age} years{profile.sex ? `, ${profile.sex}` : ''}
              </p>
            )}
          </div>
          {qrDataUrl && (
            <div
              className="rounded-2xl p-1.5 shrink-0"
              style={{ border: '1px solid var(--border-subtle)', background: '#FFFFFF' }}
            >
              <img src={qrDataUrl} alt="Emergency information QR code" className="w-20 h-20 block" />
            </div>
          )}
        </div>

        {bloodGroup && (
          <div
            className="rounded-2xl px-4 py-3.5 mb-4 flex items-center gap-3"
            style={{
              background: 'var(--status-attention-bg)',
              border: '1px solid rgba(220, 38, 38, 0.22)',
            }}
          >
            <Droplet size={24} style={{ color: 'var(--status-attention)' }} />
            <div>
              <p className="text-xs font-medium m-0" style={{ color: 'var(--status-attention)' }}>
                Blood group
              </p>
              <p className="text-2xl font-semibold m-0" style={{ color: 'var(--text-primary)' }}>
                {bloodGroup}
              </p>
            </div>
          </div>
        )}

        {allergies.length > 0 && (
          <div className="mb-4">
            <p
              className="text-xs font-semibold flex items-center gap-1.5 mb-1.5"
              style={{ color: 'var(--status-attention)' }}
            >
              <AlertTriangle size={13} /> Allergies
            </p>
            <div className="flex flex-wrap gap-1.5">
              {allergies.map((a, i) => (
                <span
                  key={i}
                  className="px-3 py-1 rounded-full text-xs font-medium"
                  style={{
                    background: 'var(--status-attention-bg)',
                    color: 'var(--status-attention)',
                  }}
                >
                  {a}
                </span>
              ))}
            </div>
          </div>
        )}

        {knownConditions.length > 0 && (
          <div className="mb-4">
            <p
              className="text-xs font-semibold flex items-center gap-1.5 mb-1.5"
              style={{ color: 'var(--text-primary)' }}
            >
              <ClipboardList size={13} style={{ color: 'var(--accent)' }} /> Known conditions
            </p>
            <div className="flex flex-wrap gap-1.5">
              {knownConditions.map((c, i) => (
                <span
                  key={i}
                  className="px-3 py-1 rounded-full text-xs font-medium"
                  style={{
                    background: 'var(--status-mild-bg)',
                    color: 'var(--status-mild)',
                  }}
                >
                  {c}
                </span>
              ))}
            </div>
          </div>
        )}

        {currentMedicines.length > 0 && (
          <div className="mb-4">
            <p
              className="text-xs font-semibold flex items-center gap-1.5 mb-1.5"
              style={{ color: 'var(--text-primary)' }}
            >
              <Pill size={13} style={{ color: 'var(--accent)' }} /> Current medicines
            </p>
            <div className="flex flex-wrap gap-1.5">
              {currentMedicines.map((m, i) => (
                <span
                  key={i}
                  className="px-3 py-1 rounded-full text-xs font-medium"
                  style={{
                    background: 'var(--accent-subtle)',
                    color: 'var(--accent)',
                  }}
                >
                  {m}
                </span>
              ))}
            </div>
          </div>
        )}

        {emergencyContact && (
          <div
            className="rounded-2xl px-4 py-3.5 mt-4"
            style={{
              background: 'rgba(230, 234, 248, 0.55)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <p
              className="text-xs font-semibold flex items-center gap-1.5 mb-1"
              style={{ color: 'var(--text-secondary)' }}
            >
              <Phone size={13} /> Emergency contact
            </p>
            <p className="font-semibold text-sm m-0" style={{ color: 'var(--text-primary)' }}>
              {emergencyContact.name}
            </p>
            <p className="text-xs m-0" style={{ color: 'var(--text-secondary)' }}>
              {emergencyContact.relation}
            </p>
            <a
              href={`tel:${emergencyContact.phone}`}
              className="text-sm font-semibold mt-1 inline-block"
              style={{ color: 'var(--accent)', textDecoration: 'none' }}
            >
              {emergencyContact.phone}
            </a>
          </div>
        )}

        <div
          className="mt-5 pt-4 flex items-center justify-between text-sm"
          style={{ borderTop: '1px solid var(--border-subtle)' }}
        >
          <span className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
            India emergency numbers
          </span>
          <div className="flex gap-4 font-semibold" style={{ color: 'var(--status-attention)' }}>
            <span>
              112 <span className="font-normal text-xs text-[#4A5170]">National</span>
            </span>
            <span>
              108 <span className="font-normal text-xs text-[#4A5170]">Ambulance</span>
            </span>
          </div>
        </div>
      </div>

      <div className="mt-5 tc-glass-subtle px-5 py-4 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <p className="text-sm m-0 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
          {!bloodGroup || allergies.length === 0 ? (
            <>
              Complete your profile to fill in missing fields:{' '}
              {[!bloodGroup && 'blood group', allergies.length === 0 && 'allergies']
                .filter(Boolean)
                .join(', ')}
            </>
          ) : (
            <>
              <CheckCircle2 size={16} style={{ color: 'var(--status-normal-dot)' }} />
              Emergency card is fully populated.
            </>
          )}
        </p>
        <Link
          href="/settings"
          className="inline-flex items-center gap-1 text-sm font-medium"
          style={{ color: 'var(--accent)', textDecoration: 'none' }}
        >
          Edit profile <ArrowRight size={14} />
        </Link>
      </div>
    </div>
  );
}
