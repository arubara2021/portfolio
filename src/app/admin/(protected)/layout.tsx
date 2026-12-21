import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { isAdminAuthenticated } from "@/lib/auth";
import { AdminHeader } from "@/components/admin/AdminHeader";

export const dynamic = "force-dynamic";

export default async function ProtectedAdminLayout({ children }: { children: ReactNode }) {
  if (!(await isAdminAuthenticated())) {
    redirect("/admin/login");
  }

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <AdminHeader />
      <main id="main" className="flex-1">
        {children}
      </main>
      <footer className="border-t border-line">
        <div className="container-site flex flex-col gap-2 py-5 text-[0.625rem] text-faint sm:flex-row sm:items-center sm:justify-between">
          <p>Arun Kumar — protected admin desk.</p>
          <p className="font-mono uppercase tracking-[0.1em]">
            HttpOnly session · 8-hour expiry
          </p>
        </div>
      </footer>
    </div>
  );
}
