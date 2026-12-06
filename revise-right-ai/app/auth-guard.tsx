
"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { supabase } from "../lib/supabase";

export default function AuthGuard({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const publicPages = ["/login", "/signup", "/test-connection"];

    if (publicPages.includes(pathname)) {
      setChecking(false);
      return;
    }

    async function checkLogin() {
      const { data } = await supabase.auth.getSession();

      if (!data.session) {
        router.replace("/login");
      } else {
        setChecking(false);
      }
    }

    checkLogin();
  }, [pathname, router]);

  const publicPages = ["/login", "/signup", "/test-connection"];

  if (publicPages.includes(pathname)) {
    return <>{children}</>;
  }

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Checking login...
      </div>
    );
  }

  return <>{children}</>;
}
