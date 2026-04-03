import type { Locale } from "./messages";
import { DEFAULT_LOCALE, getDictionary, isLocale, LOCALE_COOKIE_NAME, translate } from "./shared";

const artifactTextKeys: Record<string, string> = {
  "View changes": "artifact.viewChanges",
  "View Previous version": "artifact.viewPreviousVersion",
  "View Next version": "artifact.viewNextVersion",
  "Copy to clipboard": "artifact.copyToClipboard",
  "Copied to clipboard!": "artifact.copiedToClipboard",
  "Add final polish": "artifact.addFinalPolish",
  "Request suggestions": "artifact.requestSuggestions",
  "Copy image to clipboard": "artifact.copyImageToClipboard",
  "Copied image to clipboard!": "artifact.copiedImageToClipboard",
  "Copy as .csv": "artifact.copyAsCsv",
  "Copied csv to clipboard!": "artifact.copiedCsvToClipboard",
  "Format and clean data": "artifact.formatAndCleanData",
  "Analyze and visualize data": "artifact.analyzeAndVisualizeData",
  "Execute code": "artifact.executeCode",
  "Copy code to clipboard": "artifact.copyCodeToClipboard",
  "Add comments": "artifact.addComments",
  "Add logs": "artifact.addLogs",
};

function getClientLocale(): Locale {
  if (typeof window === "undefined") {
    return DEFAULT_LOCALE;
  }

  const stored = window.localStorage.getItem(LOCALE_COOKIE_NAME);
  if (isLocale(stored)) {
    return stored;
  }

  const cookie = document.cookie
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${LOCALE_COOKIE_NAME}=`))
    ?.split("=")[1];

  const decoded = cookie ? decodeURIComponent(cookie) : undefined;
  return isLocale(decoded) ? decoded : DEFAULT_LOCALE;
}

export function translateArtifactLabel(
  label: string,
  t: (key: string) => string
): string {
  const key = artifactTextKeys[label];
  return key ? t(key) : label;
}

export function translateArtifactLabelFromClient(label: string): string {
  const key = artifactTextKeys[label];

  if (!key) {
    return label;
  }

  const dictionary = getDictionary(getClientLocale());
  return translate(dictionary, key);
}
