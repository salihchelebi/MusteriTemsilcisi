import Form from "next/form";

import { signOut } from "@/app/(auth)/auth";
import { getServerTranslations } from "@/lib/i18n/server";

export const SignOutForm = async () => {
  const { t } = await getServerTranslations();

  return (
    <Form
      action={async () => {
        "use server";

        await signOut({
          redirectTo: "/",
        });
      }}
      className="w-full"
    >
      <button
        className="w-full px-1 py-0.5 text-left text-red-500"
        type="submit"
      >
        {t("auth.signOut")}
      </button>
    </Form>
  );
};
