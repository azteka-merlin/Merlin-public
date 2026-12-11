import type { Locale } from "./i18n";

export function readPasswordResetLink(hash: string): { token: string; locale?: Locale } | null {
  const params = new URLSearchParams(hash.replace(/^#/, ""));
  if (!params.has("reset-password")) return null;
  const raw = params.get("reset-password") || "";
  const locale = params.get("locale") as Locale;
  return {
    token: /^[a-f0-9]{64}$/.test(raw) ? raw : "",
    locale: ["ptbr", "en", "es", "fr", "de"].includes(locale) ? locale : undefined,
  };
}

export function passwordResetFieldErrors(password: string, confirmation: string) {
  return { password: !/^\S{4,8}$/.test(password), confirmation: password !== confirmation };
}
