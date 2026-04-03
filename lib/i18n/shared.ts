import { dictionaries, type Locale, type Messages } from "./messages";

export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_COOKIE_NAME = "locale";
export const SUPPORTED_LOCALES: Locale[] = ["en", "tr"];

export function isLocale(value: string | undefined | null): value is Locale {
  return value === "en" || value === "tr";
}

export function getDictionary(locale: Locale): Messages {
  return dictionaries[locale] ?? dictionaries[DEFAULT_LOCALE];
}

export function getMessageValue(
  dictionary: Messages,
  key: string
): string | string[] | undefined {
  return key.split(".").reduce<unknown>((acc, part) => {
    if (acc && typeof acc === "object" && part in acc) {
      return (acc as Record<string, unknown>)[part];
    }
    return undefined;
  }, dictionary) as string | string[] | undefined;
}

export function formatMessage(
  value: string,
  values?: Record<string, string | number>
): string {
  if (!values) {
    return value;
  }

  return value.replace(/\{(\w+)\}/g, (_, key) => String(values[key] ?? `{${key}}`));
}

export function translate(
  dictionary: Messages,
  key: string,
  values?: Record<string, string | number>
): string {
  const value = getMessageValue(dictionary, key);

  if (typeof value !== "string") {
    return key;
  }

  return formatMessage(value, values);
}
