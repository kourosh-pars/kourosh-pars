import { redirect } from "next/navigation";
import { getAdminSession, LOCAL_ADMIN_HINT } from "@/lib/admin/auth";
import { isSupabaseReachable } from "@/lib/backend";
import { LoginForm } from "./LoginForm";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "ورود به پنل مدیریت | کوروش پارس",
};

export default async function AdminLoginPage() {
  const session = await getAdminSession();
  if (session) redirect("/admin");

  const supabaseReachable = await isSupabaseReachable();
  return (
    <LoginForm
      demoHint={
        supabaseReachable
          ? null
          : {
              email: LOCAL_ADMIN_HINT.email,
              password: LOCAL_ADMIN_HINT.password ?? null,
              customPassword: !LOCAL_ADMIN_HINT.password,
            }
      }
    />
  );
}
