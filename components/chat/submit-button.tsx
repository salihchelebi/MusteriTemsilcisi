"use client";

import { useFormStatus } from "react-dom";
import { useI18n } from "@/components/i18n-provider";
import { LoaderIcon } from "@/components/chat/icons";
import { Button } from "../ui/button";

export function SubmitButton({
  children,
  isSuccessful,
}: {
  children: React.ReactNode;
  isSuccessful: boolean;
}) {
  const { pending } = useFormStatus();
  const { t } = useI18n();

  return (
    <Button
      aria-disabled={pending || isSuccessful}
      className="relative"
      disabled={pending || isSuccessful}
      type={pending ? "button" : "submit"}
    >
      {children}

      {(pending || isSuccessful) && (
        <span className="absolute right-4 animate-spin">
          <LoaderIcon />
        </span>
      )}

      <output aria-live="polite" className="sr-only">
        {pending || isSuccessful ? t("common.loading") : t("auth.submitForm")}
      </output>
    </Button>
  );
}
