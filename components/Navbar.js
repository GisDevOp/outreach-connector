import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { logoutAction } from "@/app/actions/auth";
import { ROLES, ROLE_LABELS } from "@/lib/constants";

export default async function Navbar() {
  const user = await getCurrentUser();
  const isFacilitator = user?.role === ROLES.FACILITATOR;

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/80 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-semibold text-slate-900">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-indigo-600 text-sm font-bold text-white">
            OC
          </span>
          <span className="hidden sm:inline">Outreach Connector</span>
        </Link>

        <div className="flex items-center gap-1 text-sm font-medium text-slate-600">
          <Link href="/programs" className="rounded-md px-3 py-2 hover:bg-slate-100 hover:text-slate-900">
            Programs
          </Link>
          {user && (
            <>
              <Link href="/calendar" className="rounded-md px-3 py-2 hover:bg-slate-100 hover:text-slate-900">
                Calendar
              </Link>
              {isFacilitator && (
                <Link href="/locations" className="rounded-md px-3 py-2 hover:bg-slate-100 hover:text-slate-900">
                  Locations
                </Link>
              )}
              <Link href="/dashboard" className="rounded-md px-3 py-2 hover:bg-slate-100 hover:text-slate-900">
                Dashboard
              </Link>
              <Link href="/profile" className="rounded-md px-3 py-2 hover:bg-slate-100 hover:text-slate-900">
                Profile
              </Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          {user ? (
            <>
              <div className="hidden text-right sm:block">
                <div className="text-sm font-semibold leading-tight text-slate-900">{user.name}</div>
                <div className="text-xs text-slate-500">{ROLE_LABELS[user.role]}</div>
              </div>
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  Sign out
                </button>
              </form>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-md px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                Sign in
              </Link>
              <Link
                href="/register"
                className="rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-indigo-500"
              >
                Get started
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
