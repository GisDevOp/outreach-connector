import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ROLES } from "@/lib/constants";
import ProfileForm from "@/components/ProfileForm";

export const metadata = { title: "Your profile — Outreach Connector" };

export default async function ProfilePage() {
  const sessionUser = await requireUser();
  const user = await prisma.user.findUnique({
    where: { id: sessionUser.id },
    include: { bandMembers: { orderBy: { createdAt: "asc" } } },
  });

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold text-slate-900">Your profile</h1>
        <Link
          href={`/people/${user.id}`}
          className="text-sm font-medium text-indigo-600 hover:text-indigo-500"
        >
          View public profile &rarr;
        </Link>
      </div>
      <p className="mb-6 text-sm text-slate-500">
        {user.role === ROLES.BAND
          ? "Keep your band details and team roster up to date so facilitators know who they're booking."
          : "Update your details so facilitators know more about you."}
      </p>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <ProfileForm user={user} bandMembers={user.bandMembers} />
      </div>
    </div>
  );
}
