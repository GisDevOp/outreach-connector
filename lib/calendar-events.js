import { randomBytes } from "crypto";
import { prisma } from "@/lib/prisma";
import { ROLES, PROGRAM_ROLE_LABELS, REGISTRATION_STATUS } from "@/lib/constants";

export async function ensureCalendarToken(userId) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { calendarToken: true },
  });
  if (user?.calendarToken) return user.calendarToken;

  const token = randomBytes(24).toString("hex");
  await prisma.user.update({ where: { id: userId }, data: { calendarToken: token } });
  return token;
}

/** Fetch normalized schedule events for a user (facilitator programs or participant registrations). */
export async function getUserCalendarEvents(user) {
  const isFacilitator = user.role === ROLES.FACILITATOR;
  let events = [];

  if (isFacilitator) {
    const programs = await prisma.program.findMany({
      where: { facilitatorId: user.id },
      orderBy: { startsAt: "asc" },
      include: {
        location: true,
        _count: { select: { registrations: true } },
      },
    });
    events = programs.map((p) => ({
      id: p.id,
      title: p.title,
      description: p.description,
      startsAt: p.startsAt.toISOString(),
      endsAt: p.endsAt.toISOString(),
      locationName: p.location.name,
      locationAddress: [p.location.address, p.location.city].filter(Boolean).join(", "),
      href: `/programs/${p.id}`,
      status: null,
      subtitle: `${p._count.registrations} registered`,
      counted: true,
    }));
  } else {
    const regs = await prisma.registration.findMany({
      where: { userId: user.id },
      orderBy: { program: { startsAt: "asc" } },
      include: { program: { include: { location: true } } },
    });
    events = regs.map((r) => ({
      id: r.program.id,
      title: r.program.title,
      description: r.program.description,
      startsAt: r.program.startsAt.toISOString(),
      endsAt: r.program.endsAt.toISOString(),
      locationName: r.program.location.name,
      locationAddress: [r.program.location.address, r.program.location.city]
        .filter(Boolean)
        .join(", "),
      href: `/programs/${r.program.id}`,
      status: r.status,
      subtitle: `Serving as ${PROGRAM_ROLE_LABELS[r.role] || r.role}`,
      counted: r.status === REGISTRATION_STATUS.CONFIRMED,
    }));
  }

  const conflictKeys = detectConflictKeys(events);
  return events.map((e) => ({
    ...e,
    conflictKey: e.id + "@" + e.startsAt,
    inConflict: conflictKeys.has(e.id + "@" + e.startsAt),
  }));
}

function detectConflictKeys(events) {
  const conflicts = new Set();
  const committed = events
    .filter((e) => e.counted)
    .sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt));

  for (let i = 0; i < committed.length; i++) {
    for (let j = i + 1; j < committed.length; j++) {
      const a = committed[i];
      const b = committed[j];
      if (new Date(b.startsAt) < new Date(a.endsAt)) {
        conflicts.add(a.id + "@" + a.startsAt);
        conflicts.add(b.id + "@" + b.startsAt);
      }
    }
  }
  return conflicts;
}

export async function getEventsByCalendarToken(token) {
  const user = await prisma.user.findUnique({ where: { calendarToken: token } });
  if (!user) return null;
  return getUserCalendarEvents(user);
}
