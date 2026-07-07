import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import RegisterForm from "@/components/RegisterForm";

export const metadata = { title: "Create account — Outreach Connector" };

export default async function RegisterPage() {
  const user = await getCurrentUser();
  if (user) redirect("/dashboard");

  return (
    <div className="mx-auto flex max-w-lg flex-col px-4 py-12">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">Join Outreach Connector</h1>
        <p className="mt-1 mb-6 text-sm text-slate-500">
          Create an account to coordinate and schedule outreach programs.
        </p>
        <RegisterForm />
      </div>
    </div>
  );
}
