import { useState } from "react";
import { LockKeyhole, Mail } from "lucide-react";
import type { Locale } from "./i18n";
import { Button, FormField, normalizeEmail, postJson, validEmail } from "./ui";
import { passwordResetFieldErrors } from "./password-reset";

type TFn = (key: string) => string;
const loginUrl = "/download?access=me";

export function PasswordResetRequestForm({ initialEmail, locale, t, onBack }: {
  initialEmail: string; locale: Locale; t: TFn; onBack: () => void;
}) {
  const [email, setEmail] = useState(initialEmail);
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [emailError, setEmailError] = useState("");
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (loading) return;
    setError("");
    setEmailError(validEmail(email) ? "" : t("errorEmail"));
    if (!validEmail(email)) return;
    setLoading(true);
    try {
      const result = await postJson<{ success: boolean }>("/api/public/access/password-reset/request", { email: normalizeEmail(email), locale }, t("passwordResetRequestError"));
      if (result.success !== true) throw new Error("reset request failed");
      setSent(true);
    } catch { setError(t("passwordResetRequestError")); }
    finally { setLoading(false); }
  }
  return <div className="mt-6">
    <div className="mb-5 flex items-center gap-3 text-primary"><Mail aria-hidden size={20} /><p className="text-base font-medium">{t("passwordResetRequestTitle")}</p></div>
    {sent ? <div>
      <p role="status" className="rounded-xl border border-primary/25 bg-primary/10 px-4 py-4 text-base leading-relaxed text-muted-foreground">{t("passwordResetSent")}</p>
      <Button className="mt-6 w-full" size="lg" onClick={onBack}>{t("passwordResetBackToLogin")}</Button>
    </div> : <form onSubmit={submit} noValidate className="space-y-5">
      <p className="text-base leading-relaxed text-muted-foreground">{t("passwordResetRequestBody")}</p>
      <FormField label={t("email")} aria-label={t("email")} type="email" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} error={emailError} aria-invalid={!!emailError} disabled={loading} />
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <Button className="w-full" size="lg" type="submit" disabled={loading}>{loading ? t("loading") : t("passwordResetSendLink")}</Button>
      <Button className="w-full" variant="ghost" type="button" disabled={loading} onClick={onBack}>{t("passwordResetBackToLogin")}</Button>
    </form>}
  </div>;
}

export function PasswordResetPage({ token, t }: { token: string; t: TFn }) {
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [invalidLink, setInvalidLink] = useState(!token);
  const [loading, setLoading] = useState(false);
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (loading || invalidLink) return;
    const invalid = passwordResetFieldErrors(password, confirmation);
    setErrors({ password: invalid.password ? t("errorPin") : "", confirmation: invalid.confirmation ? t("passwordResetMismatch") : "" });
    setMessage("");
    if (invalid.password || invalid.confirmation) return;
    setLoading(true);
    try {
      const response = await fetch("/api/public/access/password-reset/confirm", {
        method: "POST", headers: { "Content-Type": "application/json" }, cache: "no-store",
        body: JSON.stringify({ token, password, confirmPassword: confirmation }),
      });
      if (response.status === 400) { setInvalidLink(true); return; }
      const result = await response.json().catch(() => null);
      if (!response.ok || result?.success !== true) throw new Error("reset failed");
      setPassword(""); setConfirmation("");
      window.location.replace(`${loginUrl}&password-reset=success`);
    } catch { setMessage(t("passwordResetSaveError")); }
    finally { setLoading(false); }
  }
  return <main className="container-merlin flex min-h-[70vh] items-start justify-center px-5 py-10 sm:py-16">
    <section aria-labelledby="password-reset-title" className="w-full max-w-md rounded-2xl border border-border bg-card p-5 shadow-2xl sm:p-7">
      <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-xl border border-primary/25 bg-primary/10 text-primary"><LockKeyhole aria-hidden size={23} /></div>
      <p className="text-sm font-medium text-primary">{t("myAccess")}</p>
      <h1 id="password-reset-title" className="mt-2 text-2xl font-bold">{t("passwordResetTitle")}</h1>
      {invalidLink ? <div className="mt-6 space-y-5">
        <p role="alert" className="text-base leading-relaxed text-muted-foreground">{t("passwordResetInvalidLink")}</p>
        <a href={`${loginUrl}&password-reset=request`} className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-primary px-5 py-3 text-base font-medium text-primary-foreground">{t("passwordResetNewLink")}</a>
      </div> : <form onSubmit={submit} noValidate className="mt-6 space-y-5">
        <p className="text-base leading-relaxed text-muted-foreground">{t("passwordResetBody")}</p>
        <FormField label={t("passwordResetNewPassword")} aria-label={t("passwordResetNewPassword")} type="password" autoComplete="new-password" maxLength={8} value={password} onChange={event => setPassword(event.target.value)} error={errors.password} aria-invalid={!!errors.password} hint={t("pinHint")} disabled={loading} />
        <FormField label={t("passwordResetConfirmPassword")} aria-label={t("passwordResetConfirmPassword")} type="password" autoComplete="new-password" maxLength={8} value={confirmation} onChange={event => setConfirmation(event.target.value)} error={errors.confirmation} aria-invalid={!!errors.confirmation} disabled={loading} />
        {message && <p role="alert" className="text-sm text-destructive">{message}</p>}
        <Button className="w-full" size="lg" type="submit" disabled={loading}>{loading ? t("loading") : t("passwordResetSave")}</Button>
      </form>}
      <a href={loginUrl} className="mt-5 inline-flex min-h-11 w-full items-center justify-center text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">{t("passwordResetBackToLogin")}</a>
    </section>
  </main>;
}
