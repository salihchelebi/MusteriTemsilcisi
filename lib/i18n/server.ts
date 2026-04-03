import { cookies } from "next/headers";
import {
  DEFAULT_LOCALE,
  getDictionary,
  getMessageValue,
  isLocale,
  translate,
} from "./shared";
import type { Locale } from "./messages";

export async function getServerLocale(): Promise<Locale> {
  const cookieStore = await cookies();
  const locale = cookieStore.get("locale")?.value;

  return isLocale(locale) ? locale : DEFAULT_LOCALE;
}

export async function getServerTranslations() {
  const locale = await getServerLocale();
  const dictionary = getDictionary(locale);

  return {
    locale,
    dictionary,
    t: (key: string, values?: Record<string, string | number>) =>
      translate(dictionary, key, values),
    raw: (key: string) => getMessageValue(dictionary, key),
  };
}
