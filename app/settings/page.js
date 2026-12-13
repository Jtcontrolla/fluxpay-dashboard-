"use client";

import { Suspense, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { User, Shield, SlidersHorizontal, Bell, CreditCard, Camera, Check, Smartphone, Monitor, KeyRound, LogOut, Download, RotateCcw, Trash2, Lock, Eye, EyeOff } from "lucide-react";
import { useApp, useSettings } from "@/components/providers/AppProvider";
import { useUI } from "@/components/providers/UIProvider";
import { PageHeader, Card, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Avatar } from "@/components/ui/Avatar";
import { Input, Select, Switch, Badge, Segmented } from "@/components/ui/primitives";
import { CURRENCIES, LANGUAGES, cn, formatDate, timeAgo } from "@/lib/format";
import { downloadText } from "@/lib/reports";

const TABS = [
  { id: "profile", label: "Profile", icon: User },
  { id: "security", label: "Security", icon: Shield },
  { id: "preferences", label: "Preferences", icon: SlidersHorizontal },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "account", label: "Account", icon: CreditCard },
];

function Section({ title, description, children }) {
  return (
    <div className="grid gap-4 border-b border-white/[0.06] py-6 first:pt-0 last:border-0 last:pb-0 lg:grid-cols-[260px_1fr] lg:gap-10">
      <div>
        <h3 className="text-sm font-medium text-fg">{title}</h3>
        {description && <p className="mt-1 text-xs leading-relaxed text-muted">{description}</p>}
      </div>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

/* ------------------------------- Profile ------------------------------- */
function resizeImage(file, size = 192) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = c.height = size;
      const ctx = c.getContext("2d");
      const s = Math.min(img.width, img.height);
      ctx.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, size, size);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL("image/jpeg", 0.85));
    };
    img.onerror = reject;
    img.src = url;
  });
}

function ProfileTab() {
  const { state, dispatch } = useApp();
  const { toast } = useUI();
  const [form, setForm] = useState(state.profile);
  const fileRef = useRef(null);
  const dirty = ["name", "email", "phone", "location", "bio"].some((k) => form[k] !== state.profile[k]);
  const errors = {
    name: form.name.trim().length < 2 ? "Enter your full name" : null,
    email: !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email) ? "Enter a valid email address" : null,
  };
  const valid = !errors.name && !errors.email;
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const onFile = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!f.type.startsWith("image/")) return toast({ title: "Please choose an image file", tone: "error" });
    try {
      const data = await resizeImage(f);
      dispatch({ type: "profile", payload: { avatar: data } });
      toast({ title: "Profile photo updated", description: "Stored locally in this browser." });
    } catch {
      toast({ title: "Couldn't read that image", tone: "error" });
    }
    e.target.value = "";
  };
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!valid) return;
        dispatch({ type: "profile", payload: { name: form.name.trim(), email: form.email.trim(), phone: form.phone, location: form.location, bio: form.bio } });
        toast({ title: "Profile saved" });
      }}
    >
      <Section title="Profile image" description="Shown in the sidebar and account menu. JPG or PNG; resized locally.">
        <div className="flex items-center gap-4">
          <div className="group relative">
            <Avatar size={72} />
            <button type="button" onClick={() => fileRef.current?.click()} aria-label="Change profile photo" className="absolute inset-0 grid place-items-center rounded-full bg-black/50 opacity-0 transition-opacity group-hover:opacity-100 focus:opacity-100">
              <Camera size={18} />
            </button>
          </div>
          <div className="flex gap-2">
            <Button type="button" size="sm" variant="secondary" onClick={() => fileRef.current?.click()}>
              Upload photo
            </Button>
            {state.profile.avatar && (
              <Button type="button" size="sm" variant="ghost" onClick={() => dispatch({ type: "profile", payload: { avatar: null } })}>
                Remove
              </Button>
            )}
          </div>
          <input ref={fileRef} type="file" accept="image/*" className="sr-only" onChange={onFile} aria-label="Profile photo file" />
        </div>
      </Section>
      <Section title="Personal information" description="Demo profile details. Nothing leaves your browser.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Full name" value={form.name} onChange={set("name")} error={errors.name} autoComplete="name" />
          <Input label="Email" type="email" value={form.email} onChange={set("email")} error={errors.email} autoComplete="email" />
          <Input label="Phone" value={form.phone} onChange={set("phone")} autoComplete="tel" />
          <Input label="Location" value={form.location} onChange={set("location")} />
          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <label htmlFor="bio" className="text-xs font-medium text-fg-2">
              Investment focus
            </label>
            <textarea id="bio" rows={3} value={form.bio} onChange={set("bio")} maxLength={240} className="rounded-xl border border-white/10 bg-white/[0.03] p-3 text-sm outline-none transition-[border-color,box-shadow] focus:border-[rgba(var(--accent-rgb),0.6)] focus:shadow-[0_0_0_4px_rgba(var(--accent-rgb),0.12)]" />
            <span className="tnum self-end text-[11px] text-muted">{form.bio.length}/240</span>
          </div>
        </div>
      </Section>
      <div className="flex justify-end gap-2 pt-6">
        <Button type="button" variant="ghost" disabled={!dirty} onClick={() => setForm(state.profile)}>
          Discard
        </Button>
        <Button type="submit" variant="primary" disabled={!dirty || !valid}>
          Save changes
        </Button>
      </div>
    </form>
  );
}

/* ------------------------------- Security ------------------------------- */
function strength(pw) {
  let s = 0;
  if (pw.length >= 8) s++;
  if (pw.length >= 12) s++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++;
  if (/\d/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  return Math.min(4, s);
}
const S_LABEL = ["Too weak", "Weak", "Fair", "Good", "Strong"];
const S_COLOR = ["bg-neg", "bg-neg", "bg-warn", "bg-accent", "bg-pos"];

function DemoQR() {
  const cells = useMemo(() => Array.from({ length: 21 * 21 }, (_, i) => ((i * 7919) % 13) % 3 === 0 || [0, 1, 2, 20, 21, 22, 42, 43, 44].includes(i % 63)), []);
  return (
    <div className="grid w-40 grid-cols-[repeat(21,1fr)] gap-px rounded-xl bg-white p-2" aria-label="Demonstration QR placeholder" role="img">
      {cells.map((on, i) => (
        <span key={i} className={cn("aspect-square", on ? "bg-black" : "bg-white")} />
      ))}
    </div>
  );
}

function SecurityTab() {
  const { state, dispatch } = useApp();
  const [settings, set] = useSettings();
  const { toast, askConfirm } = useUI();
  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [show, setShow] = useState(false);
  const [twoFA, setTwoFA] = useState(false);
  const [code, setCode] = useState("");
  const st = strength(pw.next);
  const pwErr = pw.confirm && pw.next !== pw.confirm ? "Passwords don’t match" : null;
  const canSave = pw.current && st >= 2 && pw.next === pw.confirm;
  const history = [
    { device: "Chrome · Windows", loc: "Lagos, NG", ts: Date.now() - 2 * 3600e3, ok: true },
    { device: "Safari · iPhone 15", loc: "London, UK", ts: Date.now() - 26 * 3600e3, ok: true },
    { device: "Unknown browser", loc: "Frankfurt, DE", ts: Date.now() - 4 * 864e5, ok: false },
    { device: "Firefox · macOS", loc: "Berlin, DE", ts: Date.now() - 9 * 864e5, ok: true },
  ];
  return (
    <div>
      <Section title="Change password" description="Demo only — passwords are validated in the browser and never stored or sent.">
        <form
          className="grid max-w-lg gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (!canSave) return;
            setPw({ current: "", next: "", confirm: "" });
            toast({ title: "Password updated (demo)", description: "Nothing was stored." });
          }}
        >
          <Input label="Current password" type={show ? "text" : "password"} value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} autoComplete="off" icon={Lock} />
          <Input
            label="New password"
            type={show ? "text" : "password"}
            value={pw.next}
            onChange={(e) => setPw({ ...pw, next: e.target.value })}
            autoComplete="new-password"
            suffix={
              <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide passwords" : "Show passwords"} className="text-muted hover:text-fg">
                {show ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            }
          />
          {pw.next && (
            <div>
              <div className="flex gap-1">
                {[0, 1, 2, 3].map((i) => (
                  <span key={i} className={cn("h-1 flex-1 rounded-full transition-colors duration-300", i < st ? S_COLOR[st] : "bg-white/10")} />
                ))}
              </div>
              <p className="mt-1 text-xs text-muted">{S_LABEL[st]} · use 12+ characters with numbers and symbols</p>
            </div>
          )}
          <Input label="Confirm new password" type={show ? "text" : "password"} value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} error={pwErr} autoComplete="new-password" />
          <Button type="submit" variant="primary" disabled={!canSave} className="justify-self-start">
            Update password
          </Button>
        </form>
      </Section>
      <Section title="Two-factor authentication" description="Add a second step when signing in.">
        <div className="flex items-center justify-between gap-4 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4">
          <div className="flex items-center gap-3">
            <span className={cn("grid h-10 w-10 place-items-center rounded-xl", settings.twoFactor ? "bg-pos/10 text-pos" : "bg-white/[0.05] text-fg-2")}>
              <KeyRound size={18} />
            </span>
            <div>
              <p className="text-sm text-fg">Authenticator app</p>
              <p className="text-xs text-muted">{settings.twoFactor ? "Enabled" : "Not enabled"}</p>
            </div>
          </div>
          <Switch
            checked={settings.twoFactor}
            onChange={async (v) => {
              if (v) setTwoFA(true);
              else if (await askConfirm({ title: "Disable two-factor authentication?", description: "Your demo account will only require a password.", confirmLabel: "Disable", tone: "danger" })) {
                set({ twoFactor: false });
                toast({ title: "Two-factor disabled", tone: "warn" });
              }
            }}
            label={<span className="sr-only">Two-factor authentication</span>}
          />
        </div>
        <Modal
          open={twoFA}
          onClose={() => setTwoFA(false)}
          icon={KeyRound}
          title="Set up two-factor authentication"
          description="Demonstration flow — any 6 digits will be accepted."
          footer={
            <>
              <Button variant="ghost" onClick={() => setTwoFA(false)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                disabled={!/^\d{6}$/.test(code)}
                onClick={() => {
                  set({ twoFactor: true });
                  setTwoFA(false);
                  setCode("");
                  toast({ title: "Two-factor enabled (demo)" });
                }}
              >
                Verify & enable
              </Button>
            </>
          }
        >
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
            <DemoQR />
            <div className="space-y-3 text-sm text-fg-2">
              <p>1. Scan the code with an authenticator app (placeholder — not a real secret).</p>
              <p>2. Enter the 6-digit code shown in the app.</p>
              <Input label="Verification code" inputMode="numeric" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} placeholder="123456" data-autofocus />
            </div>
          </div>
        </Modal>
      </Section>
      <Section title="Active sessions" description="Devices currently signed in to your demo account.">
        <ul className="space-y-2">
          <AnimatePresence initial={false}>
            {state.sessions.map((s) => (
              <motion.li key={s.id} layout exit={{ opacity: 0, x: 30 }} className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/[0.05] text-fg-2">{s.device.includes("iPhone") ? <Smartphone size={16} /> : <Monitor size={16} />}</span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-fg">
                    {s.device} {s.current && <Badge tone="pos" className="ml-1">This device</Badge>}
                  </p>
                  <p className="text-xs text-muted">
                    {s.location} · {s.current ? "Active now" : timeAgo(s.lastActive)}
                  </p>
                </div>
                {!s.current && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      dispatch({ type: "session/revoke", id: s.id });
                      toast({ title: "Session revoked", tone: "info" });
                    }}
                  >
                    Revoke
                  </Button>
                )}
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
        {state.sessions.length > 1 && (
          <Button
            size="sm"
            variant="outline"
            className="mt-3"
            onClick={async () => {
              if (await askConfirm({ title: "Sign out all other sessions?", confirmLabel: "Sign out others", tone: "danger" })) {
                dispatch({ type: "session/revokeOthers" });
                toast({ title: "Other sessions signed out" });
              }
            }}
          >
            <LogOut size={14} /> Sign out other sessions
          </Button>
        )}
      </Section>
      <Section title="Login history" description="Recent sign-in attempts (simulated).">
        <ul className="divide-y divide-white/[0.05]">
          {history.map((h, i) => (
            <li key={i} className="flex items-center justify-between gap-3 py-2.5 text-sm">
              <span className="min-w-0">
                <span className="block truncate text-fg">{h.device}</span>
                <span className="block text-xs text-muted">
                  {h.loc} · {formatDate(h.ts, state.settings.locale, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                </span>
              </span>
              <Badge tone={h.ok ? "pos" : "neg"} dot>
                {h.ok ? "Successful" : "Blocked"}
              </Badge>
            </li>
          ))}
        </ul>
      </Section>
    </div>
  );
}

/* ------------------------------ Preferences ------------------------------ */
const ACCENTS = [
  { id: "violet", label: "Violet", c: ["#E7A2DC", "#B98AFF"] },
  { id: "rose", label: "Rose", c: ["#FFC1A8", "#F29BC4"] },
  { id: "aurora", label: "Aurora", c: ["#9AB8FF", "#6FD8D0"] },
  { id: "ember", label: "Ember", c: ["#FF8AA0", "#FFAD6B"] },
];
const SURFACES = [
  { id: "obsidian", label: "Obsidian", c: "#08090D" },
  { id: "graphite", label: "Graphite", c: "#0E0F13" },
  { id: "midnight", label: "Midnight", c: "#05060A" },
];

function PreferencesTab() {
  const [s, set] = useSettings();
  const { toast } = useUI();
  const save = (patch, msg = "Preference saved") => {
    set(patch);
    toast({ title: msg, duration: 1800 });
  };
  return (
    <div>
      <Section title="Theme accent" description="Changes highlights, charts and ambient lighting across FluxP.">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {ACCENTS.map((a) => (
            <button key={a.id} type="button" onClick={() => save({ accent: a.id }, `${a.label} theme applied`)} aria-pressed={s.accent === a.id} className={cn("group relative overflow-hidden rounded-2xl border p-3 text-left transition-all hover:-translate-y-0.5", s.accent === a.id ? "border-white/30 bg-white/[0.06]" : "border-white/[0.08] hover:border-white/20")}>
              <span className="block h-12 rounded-xl" style={{ background: `linear-gradient(135deg, ${a.c[0]}, ${a.c[1]})`, boxShadow: `0 10px 30px -12px ${a.c[1]}` }} />
              <span className="mt-2 flex items-center justify-between text-sm">
                {a.label}
                {s.accent === a.id && (
                  <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="grid h-5 w-5 place-items-center rounded-full bg-white text-black">
                    <Check size={12} strokeWidth={3} />
                  </motion.span>
                )}
              </span>
            </button>
          ))}
        </div>
      </Section>
      <Section title="Surface & lighting" description="Background tone and the intensity of ambient glow.">
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {SURFACES.map((x) => (
              <button key={x.id} type="button" onClick={() => save({ surface: x.id })} aria-pressed={s.surface === x.id} className={cn("flex items-center gap-2 rounded-xl border px-3 py-2 text-sm transition-colors", s.surface === x.id ? "border-white/30 bg-white/[0.06] text-fg" : "border-white/[0.08] text-fg-2 hover:text-fg")}>
                <span className="h-4 w-4 rounded-full border border-white/20" style={{ background: x.c }} />
                {x.label}
              </button>
            ))}
          </div>
          <div>
            <p className="mb-2 text-xs text-fg-2">Glow intensity</p>
            <Segmented value={s.glow} onChange={(v) => save({ glow: v })} layoutId="glow" options={[{ id: "off", label: "Off" }, { id: "low", label: "Subtle" }, { id: "normal", label: "Standard" }]} ariaLabel="Glow intensity" />
          </div>
        </div>
      </Section>
      <Section title="Currency & language" description="Display currency uses fixed demonstration exchange rates. Language controls date and number formatting.">
        <div className="grid max-w-lg gap-3 sm:grid-cols-2">
          <Select label="Display currency" value={s.currency} onChange={(v) => save({ currency: v }, `Currency set to ${v}`)} options={Object.values(CURRENCIES).map((c) => ({ value: c.code, label: `${c.code} — ${c.label}` }))} />
          <Select label="Language & region" value={s.locale} onChange={(v) => save({ locale: v }, "Language updated")} options={LANGUAGES.map((l) => ({ value: l.id, label: l.label }))} />
        </div>
      </Section>
      <Section title="Display" description="Comfort and privacy options.">
        <div className="max-w-lg space-y-4">
          <Switch checked={s.hideBalances} onChange={(v) => save({ hideBalances: v })} label="Hide balances" description="Mask your portfolio values across the app." />
          <Switch checked={s.reduceMotion} onChange={(v) => save({ reduceMotion: v })} label="Reduce motion" description="Minimise animation. Your OS setting is always respected." />
          <Switch checked={s.sidebarCollapsed} onChange={(v) => save({ sidebarCollapsed: v })} label="Compact sidebar" description="Show icons only on large screens." />
        </div>
      </Section>
    </div>
  );
}

/* ----------------------------- Notifications ----------------------------- */
function NotificationsTab() {
  const [s, set] = useSettings();
  const { toast } = useUI();
  const items = [
    ["email", "Email notifications", "Account and summary emails (demo — none are sent)."],
    ["push", "In-app notifications", "Alerts in the notification panel."],
    ["market", "Market alerts", "Large moves in watchlist assets."],
    ["portfolio", "Portfolio alerts", "New highs, drawdowns and allocation drift."],
    ["transactions", "Transaction alerts", "Deposits, withdrawals and simulated orders."],
    ["weekly", "Weekly digest", "A Monday summary of your demo portfolio."],
  ];
  return (
    <Section title="Notification preferences" description="Choose what FluxP tells you about.">
      <div className="max-w-lg space-y-5">
        {items.map(([k, label, desc]) => (
          <Switch
            key={k}
            checked={s.notify[k]}
            onChange={(v) => {
              set({ notify: { ...s.notify, [k]: v } });
              toast({ title: `${label} ${v ? "on" : "off"}`, duration: 1600 });
            }}
            label={label}
            description={desc}
          />
        ))}
      </div>
    </Section>
  );
}

/* -------------------------------- Account -------------------------------- */
function AccountTab() {
  const { state, dispatch } = useApp();
  const [s, set] = useSettings();
  const { toast, askConfirm } = useUI();
  return (
    <div>
      <Section title="Account type" description="Your FluxP membership.">
        <div className="relative overflow-hidden rounded-2xl border border-white/10 p-5" style={{ background: "linear-gradient(135deg, rgba(var(--accent-rgb),0.18), rgba(var(--accent-2-rgb),0.08) 60%, transparent)" }}>
          <div className="ambient -right-10 -top-10 h-40 w-40" />
          <p className="relative text-xs uppercase tracking-[0.14em] text-fg-2">Membership</p>
          <p className="relative mt-1 text-xl font-semibold">{state.plan}</p>
          <p className="relative mt-1 text-sm text-fg-2">Unlimited analytics, AI insights (demo) and CSV reporting.</p>
        </div>
      </Section>
      <Section title="Account information">
        <dl className="grid max-w-lg grid-cols-2 gap-4 text-sm">
          <div>
            <dt className="text-xs text-muted">Account ID</dt>
            <dd className="mt-1 font-mono text-xs">FXP-DEMO-0042</dd>
          </div>
          <div>
            <dt className="text-xs text-muted">Member since</dt>
            <dd className="mt-1">{formatDate(state.profile.memberSince, state.settings.locale)}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted">Account holder</dt>
            <dd className="mt-1">{state.profile.name}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted">Base currency</dt>
            <dd className="mt-1">USD</dd>
          </div>
        </dl>
      </Section>
      <Section title="Privacy" description="Control how your demo data is used.">
        <div className="max-w-lg space-y-4">
          <Switch checked={s.privacy.analytics} onChange={(v) => set({ privacy: { ...s.privacy, analytics: v } })} label="Usage analytics" description="Share anonymous usage data (no analytics are collected in this demo)." />
          <Switch checked={s.privacy.personalised} onChange={(v) => set({ privacy: { ...s.privacy, personalised: v } })} label="Personalised insights" description="Allow insights to use your holdings." />
          <Switch checked={s.privacy.publicProfile} onChange={(v) => set({ privacy: { ...s.privacy, publicProfile: v } })} label="Public profile" description="Make your profile visible to other members." />
        </div>
      </Section>
      <Section title="Data" description="Everything is stored in this browser’s local storage.">
        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            onClick={() => {
              downloadText("fluxp-demo-data.json", JSON.stringify({ note: "FluxP demonstration data", exportedAt: new Date().toISOString(), ...state }, null, 2), "application/json");
              toast({ title: "Data exported" });
            }}
          >
            <Download size={15} /> Export my data
          </Button>
          <Button
            variant="outline"
            onClick={async () => {
              if (await askConfirm({ title: "Reset demo data?", description: "Holdings, cash, watchlist, reports and preferences return to their defaults.", confirmLabel: "Reset", tone: "danger" })) {
                dispatch({ type: "reset" });
                toast({ title: "Demo data reset" });
              }
            }}
          >
            <RotateCcw size={15} /> Reset demo data
          </Button>
        </div>
      </Section>
      <Section title="Sign out" description="End this demo session.">
        <Button
          variant="danger"
          onClick={async () => {
            if (await askConfirm({ title: "Sign out of FluxP?", confirmLabel: "Sign out" })) dispatch({ type: "auth/signOut" });
          }}
        >
          <LogOut size={15} /> Sign out
        </Button>
      </Section>
      <span className="hidden">
        <Trash2 />
      </span>
    </div>
  );
}

function SettingsInner() {
  const params = useSearchParams();
  const router = useRouter();
  const initial = TABS.some((t) => t.id === params.get("tab")) ? params.get("tab") : "profile";
  const [tab, setTab] = useState(initial);
  const [prevIdx, setPrevIdx] = useState(0);
  const idx = TABS.findIndex((t) => t.id === tab);
  const dir = idx >= prevIdx ? 1 : -1;
  const change = (t) => {
    setPrevIdx(idx);
    setTab(t);
    router.replace(`/settings?tab=${t}`, { scroll: false });
  };
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Settings" title="Make FluxP yours." description="Profile, security, preferences and notifications. Changes save instantly to this browser." />
      <div className="grid gap-5 lg:grid-cols-[220px_1fr] lg:gap-6">
        <nav aria-label="Settings sections" data-reveal className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto px-1 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0">
          {TABS.map((t) => {
            const active = t.id === tab;
            return (
              <button key={t.id} type="button" onClick={() => change(t.id)} aria-current={active ? "page" : undefined} className={cn("relative flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm transition-colors", active ? "text-fg" : "text-fg-2 hover:text-fg")}>
                {active && <motion.span layoutId="settings-active" className="absolute inset-0 rounded-xl border border-white/10 bg-white/[0.07]" transition={{ type: "spring", stiffness: 450, damping: 36 }} />}
                <t.icon size={16} className={cn("relative", active && "text-accent")} />
                <span className="relative">{t.label}</span>
              </button>
            );
          })}
        </nav>
        <Card hover={false} className="min-w-0 p-5 sm:p-7">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={tab} initial={{ opacity: 0, y: dir * 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: dir * -12 }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}>
              {tab === "profile" && <ProfileTab />}
              {tab === "security" && <SecurityTab />}
              {tab === "preferences" && <PreferencesTab />}
              {tab === "notifications" && <NotificationsTab />}
              {tab === "account" && <AccountTab />}
            </motion.div>
          </AnimatePresence>
        </Card>
      </div>
    </div>
  );
}

export default function SettingsPage() {
  return (
    <Suspense fallback={null}>
      <SettingsInner />
    </Suspense>
  );
}
