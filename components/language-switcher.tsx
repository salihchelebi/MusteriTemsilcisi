"use client";

import { useRouter } from "next/navigation";
import { memo } from "react";
import { useI18n } from "@/components/i18n-provider";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Locale } from "@/lib/i18n/messages";

function PureLanguageSwitcher({ className }: { className?: string }) {
  const router = useRouter();
  const { locale, setLocale, t } = useI18n();

  const updateLocale = (nextLocale: Locale) => {
    if (nextLocale === locale) {
      return;
    }

    setLocale(nextLocale);
    router.refresh();
  };

  return (
    <div
      aria-label={t("common.language.label")}
      className={cn("flex items-center gap-1 rounded-lg border border-border/50 bg-background/70 p-1", className)}
      role="group"
    >
      <Button
        className="h-7 rounded-md px-2 text-[12px]"
        onClick={() => updateLocale("en")}
        size="sm"
        type="button"
        variant={locale === "en" ? "default" : "ghost"}
      >
        {t("common.language.en")}
      </Button>
      <Button
        className="h-7 rounded-md px-2 text-[12px]"
        onClick={() => updateLocale("tr")}
        size="sm"
        type="button"
        variant={locale === "tr" ? "default" : "ghost"}
      >
        {t("common.language.tr")}
      </Button>
    </div>
  );
}

export const LanguageSwitcher = memo(PureLanguageSwitcher);
