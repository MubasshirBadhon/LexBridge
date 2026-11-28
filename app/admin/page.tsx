import type { Metadata } from "next";
import { AdminDashboard } from "@/components/admin-dashboard";

export const metadata: Metadata = {
  title: "Admin | LexBridge",
  description: "LexBridge administration panel.",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-ink-950 px-5 py-12 font-sans sm:py-16">
      <div aria-hidden="true" className="grid-overlay pointer-events-none absolute inset-0" />
      <div className="container-page relative mx-auto max-w-6xl">
        <AdminDashboard />
      </div>
    </main>
  );
}
