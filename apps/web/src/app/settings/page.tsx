'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Sliders, Bell, Shield, CreditCard, KeyRound, AlertTriangle, Copy, LogOut } from 'lucide-react';
import DashboardShell from '@/components/DashboardShell';
import { useAuth } from '@/lib/auth-context';
import { useToast } from '@/lib/toast';

const TABS = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'prefs', label: 'Preferences', icon: Sliders },
  { id: 'notif', label: 'Notifications', icon: Bell },
  { id: 'security', label: 'Security', icon: Shield },
  { id: 'billing', label: 'Billing', icon: CreditCard },
  { id: 'api', label: 'API Keys', icon: KeyRound },
  { id: 'danger', label: 'Danger Zone', icon: AlertTriangle },
] as const;

const input = 'w-full rounded-xl border border-hairline bg-surface2/60 px-4 py-2.5 text-sm text-ink outline-none focus:border-active';

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const toast = useToast();
  const [tab, setTab] = useState<(typeof TABS)[number]['id']>('profile');
  const [apiKey, setApiKey] = useState<string | null>(null);

  function genKey() {
    const key = 'orbit_sk_' + Array.from(crypto.getRandomValues(new Uint8Array(18))).map((b) => b.toString(16).padStart(2, '0')).join('');
    setApiKey(key);
    toast.success('API key generated', 'Copy it now — it won’t be shown again.');
  }

  return (
    <DashboardShell>
      <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="font-display text-3xl text-ink">Settings</motion.h1>

      <div className="mt-8 grid gap-8 lg:grid-cols-[200px_1fr]">
        {/* tab rail */}
        <nav className="flex gap-2 overflow-x-auto lg:flex-col">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm transition-colors ${
                tab === t.id ? 'bg-orbit/15 text-ink shadow-[inset_0_0_0_1px_rgba(59,130,246,0.4)]' : 'text-muted hover:bg-white/5 hover:text-ink'
              } ${t.id === 'danger' ? 'lg:mt-auto' : ''}`}
            >
              <t.icon size={16} className={tab === t.id ? 'text-orbit' : t.id === 'danger' ? 'text-danger' : ''} />
              {t.label}
            </button>
          ))}
        </nav>

        {/* panel */}
        <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl space-y-6">
          {tab === 'profile' && (
            <Section title="Profile">
              <Field label="Username"><input className={input} defaultValue={user?.username ?? 'commander'} /></Field>
              <Field label="Display name"><input className={input} defaultValue="" placeholder="Your name" /></Field>
              <Field label="Email"><input className={input} defaultValue={user?.email ?? ''} /></Field>
              <Field label="Bio"><textarea className={`${input} min-h-20`} placeholder="Senior infra engineer. Container enthusiast." /></Field>
              <button onClick={() => toast.success('Profile saved')} className="cta-glow rounded-xl bg-orbit px-5 py-2.5 text-sm font-medium text-white">Save changes</button>
            </Section>
          )}

          {tab === 'prefs' && (
            <Section title="Preferences">
              <Field label="Default environment lifetime">
                <select className={input}><option>30 minutes</option><option>1 hour</option><option>2 hours</option></select>
              </Field>
              <Field label="Default image"><input className={input} defaultValue="ubuntu:22.04" /></Field>
              <Field label="Terminal theme">
                <select className={input}><option>Tomorrow Night</option><option>Dracula</option><option>Nord</option><option>Solarized Dark</option></select>
              </Field>
              <Toggle label="Sound effects (level-up, badge unlock)" defaultOn />
            </Section>
          )}

          {tab === 'notif' && (
            <Section title="Notifications">
              <p className="text-sm text-muted">Choose how you hear from ORBITENV.</p>
              <div className="mt-2 space-y-1">
                {['Environment expiring', 'Badge earned', 'Leaderboard changes', 'Team events', 'Weekly digest'].map((n) => (
                  <div key={n} className="flex items-center justify-between border-b border-hairline py-3 last:border-0">
                    <span className="text-sm text-ink">{n}</span>
                    <div className="flex gap-3 text-xs text-muted">
                      <Toggle label="In-app" small defaultOn />
                      <Toggle label="Email" small />
                    </div>
                  </div>
                ))}
              </div>
            </Section>
          )}

          {tab === 'security' && (
            <Section title="Security">
              <Field label="Change password"><input className={input} type="password" placeholder="New password" /></Field>
              <div>
                <p className="mb-2 text-sm text-muted">Active sessions</p>
                {[['MacBook Pro · Chrome', 'This device'], ['iPhone · Safari', '2h ago']].map(([d, t]) => (
                  <div key={d} className="flex items-center justify-between rounded-xl border border-hairline px-4 py-3">
                    <div><p className="text-sm text-ink">{d}</p><p className="text-xs text-muted">{t}</p></div>
                    <button className="text-xs text-danger hover:underline">Revoke</button>
                  </div>
                ))}
              </div>
              <Toggle label="Two-factor authentication (TOTP)" />
            </Section>
          )}

          {tab === 'billing' && (
            <Section title="Billing">
              <div className="rounded-2xl border border-active bg-orbit/10 p-5">
                <div className="flex items-center justify-between">
                  <div><p className="font-display text-ink">Free plan</p><p className="text-xs text-muted">2 environments · 1h lifetime · 5 AI hints/day</p></div>
                  <button className="cta-glow rounded-xl bg-orbit px-4 py-2 text-sm font-medium text-white">Upgrade to Pro</button>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-4">
                  <Meter label="Environments" used={1} total={2} />
                  <Meter label="AI hints today" used={2} total={5} />
                </div>
              </div>
            </Section>
          )}

          {tab === 'api' && (
            <Section title="API Keys">
              <p className="text-sm text-muted">Generate a personal key for the ORBITENV CLI.</p>
              {apiKey ? (
                <div className="flex items-center gap-2 rounded-xl border border-active bg-surface2/60 p-3">
                  <code className="flex-1 truncate font-mono text-sm text-orbit">{apiKey}</code>
                  <button onClick={() => { navigator.clipboard?.writeText(apiKey); toast.success('Copied'); }} className="text-muted hover:text-ink"><Copy size={15} /></button>
                </div>
              ) : (
                <button onClick={genKey} className="rounded-xl bg-orbit px-4 py-2 text-sm font-medium text-white">Generate API key</button>
              )}
            </Section>
          )}

          {tab === 'danger' && (
            <Section title="Danger Zone" danger>
              <Row text="Sign out of this device" sub="You can sign back in anytime.">
                <button onClick={logout} className="flex items-center gap-1.5 rounded-xl border border-hairline px-4 py-2 text-sm text-muted hover:text-ink"><LogOut size={15} /> Sign out</button>
              </Row>
              <Row text="Delete all environments" sub="Destroys every active sandbox immediately.">
                <button className="rounded-xl border border-danger/40 px-4 py-2 text-sm text-danger hover:bg-danger/10">Delete all</button>
              </Row>
              <Row text="Delete account" sub="Permanent after a 30-day grace period.">
                <button className="rounded-xl border border-danger/40 px-4 py-2 text-sm text-danger hover:bg-danger/10">Delete</button>
              </Row>
            </Section>
          )}
        </motion.div>
      </div>
    </DashboardShell>
  );
}

function Section({ title, children, danger }: { title: string; children: React.ReactNode; danger?: boolean }) {
  return (
    <div className={`glass rounded-2xl p-6 ${danger ? 'border-danger/30' : ''}`}>
      <h2 className={`mb-4 font-display text-lg ${danger ? 'text-danger' : 'text-ink'}`}>{title}</h2>
      <div className="space-y-4">{children}</div>
    </div>
  );
}
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><label className="mb-1.5 block text-sm text-muted">{label}</label>{children}</div>;
}
function Row({ text, sub, children }: { text: string; sub: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between">
      <div><p className="text-sm text-ink">{text}</p><p className="text-xs text-muted">{sub}</p></div>
      {children}
    </div>
  );
}
function Toggle({ label, defaultOn, small }: { label: string; defaultOn?: boolean; small?: boolean }) {
  const [on, setOn] = useState(!!defaultOn);
  return (
    <button onClick={() => setOn((o) => !o)} className={`flex items-center gap-2 ${small ? 'text-xs' : 'text-sm'} text-muted`}>
      <span className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${on ? 'bg-orbit' : 'bg-white/10'}`}>
        <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${on ? 'translate-x-4' : 'translate-x-0.5'}`} />
      </span>
      {label}
    </button>
  );
}
function Meter({ label, used, total }: { label: string; used: number; total: number }) {
  return (
    <div>
      <div className="flex justify-between text-xs text-muted"><span>{label}</span><span>{used}/{total}</span></div>
      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/5"><div className="h-full rounded-full bg-orbit" style={{ width: `${(used / total) * 100}%` }} /></div>
    </div>
  );
}
