import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";

const roles = [
  {
    title: "Facilitators",
    blurb:
      "Individuals, churches, or groups who create locations and programs, then coordinate everyone involved.",
    points: ["Create venues & programs", "Review registrations", "Confirm your team"],
  },
  {
    title: "Individuals",
    blurb: "Singers, instrumentalists, speakers, and volunteers who want to serve.",
    points: ["Show off your skills", "Register for programs", "Track your commitments"],
  },
  {
    title: "Bands",
    blurb: "Worship teams and bands looking for opportunities to play and minister.",
    points: ["Get discovered", "Join outreach events", "Manage your bookings"],
  },
];

const steps = [
  { n: "1", t: "Facilitators plan", d: "Set up locations and schedule programs with the roles you need." },
  { n: "2", t: "People register", d: "Individuals and bands browse programs and sign up to serve." },
  { n: "3", t: "Everyone syncs", d: "Confirm participants and keep one shared schedule for all." },
];

export default async function Home() {
  const user = await getCurrentUser();

  return (
    <div>
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-indigo-50 via-white to-white" />
        <div className="mx-auto max-w-6xl px-4 py-20 text-center sm:py-28">
          <span className="inline-flex items-center rounded-full bg-indigo-100 px-3 py-1 text-sm font-medium text-indigo-700">
            Coordinate outreach, together
          </span>
          <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
            One place to connect facilitators, individuals, and bands
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-600">
            Outreach Connector brings every stakeholder together — plan locations and programs,
            gather singers, speakers, instrumentalists, volunteers, and bands, and keep everyone on
            the same schedule.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {user ? (
              <Link
                href="/dashboard"
                className="rounded-md bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-500"
              >
                Go to your dashboard
              </Link>
            ) : (
              <>
                <Link
                  href="/register"
                  className="rounded-md bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-500"
                >
                  Get started free
                </Link>
                <Link
                  href="/programs"
                  className="rounded-md border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Browse programs
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-center text-2xl font-bold text-slate-900">Built for every stakeholder</h2>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {roles.map((r) => (
            <div key={r.title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-slate-900">{r.title}</h3>
              <p className="mt-2 text-sm text-slate-600">{r.blurb}</p>
              <ul className="mt-4 space-y-2">
                {r.points.map((p) => (
                  <li key={p} className="flex items-center gap-2 text-sm text-slate-700">
                    <span className="grid h-5 w-5 place-items-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">
                      ✓
                    </span>
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="text-center text-2xl font-bold text-slate-900">How it works</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {steps.map((s) => (
              <div key={s.n} className="rounded-2xl border border-slate-200 p-6">
                <div className="grid h-10 w-10 place-items-center rounded-full bg-indigo-600 text-lg font-bold text-white">
                  {s.n}
                </div>
                <h3 className="mt-4 font-semibold text-slate-900">{s.t}</h3>
                <p className="mt-1 text-sm text-slate-600">{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {!user && (
        <section className="mx-auto max-w-6xl px-4 py-16">
          <div className="rounded-3xl bg-indigo-600 px-8 py-14 text-center">
            <h2 className="text-2xl font-bold text-white sm:text-3xl">Ready to coordinate your next outreach?</h2>
            <p className="mx-auto mt-3 max-w-xl text-indigo-100">
              Create an account as a facilitator, individual, or band and start planning in minutes.
            </p>
            <Link
              href="/register"
              className="mt-8 inline-block rounded-md bg-white px-6 py-3 text-sm font-semibold text-indigo-700 hover:bg-indigo-50"
            >
              Create your account
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
