import "server-only";

const DEFAULT_REGION = "GB";

function parseLocale(value: string | undefined): Intl.Locale | null {
    if (!value?.trim()) return null;
    try {
        return new Intl.Locale(value.trim().replace(/_/g, "-"));
    } catch {
        console.warn(`Ignoring invalid METADATA_LOCALE "${value}"`);
        return null;
    }
}

function regionCode(value: string | undefined): string | null {
    const code = value?.trim().toUpperCase();
    return code && /^[A-Z]{2}$/.test(code) ? code : null;
}

const locale = parseLocale(process.env.METADATA_LOCALE);
const localeHasLanguage = locale !== null && locale.language !== "und";

export const METADATA_REGION = regionCode(locale?.region) ?? regionCode(process.env.METADATA_REGION) ?? DEFAULT_REGION;

export const METADATA_LANGUAGE = localeHasLanguage
    ? locale.language
    : new Intl.Locale(`und-${METADATA_REGION}`).maximize().language;
