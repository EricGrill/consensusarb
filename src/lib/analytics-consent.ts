// ISO country codes for the EU and UK. Unknown locations default to opt-in.
const OPT_IN_COUNTRIES = new Set([
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR",
  "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK",
  "SI", "ES", "SE", "GB", "UK",
]);

export function requiresAnalyticsConsent(country: string | null): boolean {
  const code = country?.trim().toUpperCase();
  return !code || !/^[A-Z]{2}$/.test(code) || code === "XX" || code === "ZZ" || OPT_IN_COUNTRIES.has(code);
}

export function googleAnalyticsId(value: string | undefined): string | undefined {
  const id = value?.trim();
  return id && /^G-(?!X{10}$)[A-Z0-9]{10}$/.test(id) ? id : undefined;
}
