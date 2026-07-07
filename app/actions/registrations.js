"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser, requireRole } from "@/lib/auth";
import { ROLES, PROGRAM_ROLES, REGISTRATION_STATUS } from "@/lib/constants";

const VALID_PROGRAM_ROLES = Object.values(PROGRAM_ROLES);
const VALID_STATUS = Object.values(REGISTRATION_STATUS);

// Individuals and bands register themselves for a program.
export async function registerForProgram(prevState, formData) {
  const user = await requireUser();
  if (user.role === ROLES.FACILITATOR) {
    return { error: "Facilitators cannot register as participants." };
  }

  const programId = (formData.get("programId") || "").toString();
  const role = (formData.get("role") || "").toString();
  const message = (formData.get("message") || "").toString().trim() || null;

  if (!programId) return { error: "Missing program." };
  if (!VALID_PROGRAM_ROLES.includes(role)) {
    return { error: "Please choose the role you'll fill." };
  }

  const program = await prisma.program.findUnique({
    where: { id: programId },
    include: { _count: { select: { registrations: true } } },
  });
  if (!program) return { error: "Program not found." };

  const existing = await prisma.registration.findUnique({
    where: { programId_userId: { programId, userId: user.id } },
  });
  if (existing) {
    return { error: "You have already registered for this program." };
  }

  if (program.capacity > 0 && program._count.registrations >= program.capacity) {
    return { error: "This program is already at capacity." };
  }

  await prisma.registration.create({
    data: {
      programId,
      userId: user.id,
      role,
      message,
      status: REGISTRATION_STATUS.PENDING,
    },
  });

  revalidatePath(`/programs/${programId}`);
  revalidatePath("/dashboard");
  revalidatePath("/calendar");
  return { success: true };
}

// Facilitator confirms or declines a registration on one of their programs.
export async function updateRegistrationStatus(formData) {
  const user = await requireRole(ROLES.FACILITATOR);
  const id = (formData.get("id") || "").toString();
  const status = (formData.get("status") || "").toString();

  if (!VALID_STATUS.includes(status)) return;

  const registration = await prisma.registration.findUnique({
    where: { id },
    include: { program: true },
  });
  if (!registration || registration.program.facilitatorId !== user.id) return;

  await prisma.registration.update({ where: { id }, data: { status } });

  revalidatePath("/dashboard");
  revalidatePath(`/programs/${registration.programId}`);
  revalidatePath("/calendar");
}

// A participant withdraws their own registration.
export async function cancelRegistration(formData) {
  const user = await requireUser();
  const id = (formData.get("id") || "").toString();

  const registration = await prisma.registration.findUnique({ where: { id } });
  if (registration && registration.userId === user.id) {
    await prisma.registration.delete({ where: { id } });
  }

  revalidatePath("/dashboard");
  revalidatePath("/calendar");
  if (registration) revalidatePath(`/programs/${registration.programId}`);
}
