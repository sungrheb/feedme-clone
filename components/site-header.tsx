import Link from "next/link";

import { LogoutButton } from "@/components/logout-button";
import { buttonVariants } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";

export async function SiteHeader() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const signedIn = Boolean(data?.claims);

  return (
    <header className="flex items-center justify-end gap-2 border-b px-4 py-2">
      {signedIn ? (
        <>
          <Link
            href="/saved"
            className={buttonVariants({ variant: "ghost", size: "sm" })}
          >
            저장한 글
          </Link>
          <Link
            href="/settings"
            className={buttonVariants({ variant: "ghost", size: "sm" })}
          >
            설정
          </Link>
          <LogoutButton />
        </>
      ) : (
        <Link
          href="/auth/login"
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          로그인
        </Link>
      )}
    </header>
  );
}
