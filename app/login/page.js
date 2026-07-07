import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import LoginForm from "@/components/LoginForm";

export const metadata = { title: "Sign in — Outreach Connector" };

export default async function LoginPage({ searchParams }) {
  const user = await getCurrentUser();
  if (user) redirect("/dashboard");

  const sp = await searchParams;
  const next = typeof sp?.next === "string" ? sp.next : "/dashboard";

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-12">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">Welcome back</h1>
        <p className="mt-1 mb-6 text-sm text-slate-500">
          Sign in to manage your outreach programs and schedule.
        </p>
        <LoginForm next={next} />
      </div>

      <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-500">
        <p className="font-medium text-slate-700">Demo accounts (password: password123)</p>
        <ul className="mt-1 space-y-0.5">
          <li>facilitator@demo.com — Facilitator (church)</li>
          <li>singer@demo.com — Individual (singer/speaker)</li>
          <li>band@demo.com — Band</li>
        </ul>
      </div>
    </div>
  );
}
