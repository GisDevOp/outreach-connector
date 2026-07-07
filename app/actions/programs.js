"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { ROLES, PROGRAM_ROLES, fromList } from "@/lib/constants";

const VALID_PROGRAM_ROLES = Object.values(PROGRAM_ROLES);

export async function createProgram(prevState, formData) {
  const user = await requireRole(ROLES.FACILITATOR);

  const title = (formData.get("title") || "").toString().trim();
  const description = (formData.get("description") || "").toString().trim() || null;
  const locationId = (formData.get("locationId") || "").toString();
  const startsAtRaw = (formData.get("startsAt") || "").toString();
  const endsAtRaw = (formData.get("endsAt") || "").toString();
  const capacityRaw = (formData.get("capacity") || "0").toString();
  const neededRoles = formData
    .getAll("neededRoles")
    .map((r) => r.toString())
    .filter((r) => VALID_PROGRAM_ROLES.includes(r));

  if (!title) return { error: "Program title is required." };
  if (!locationId) return { error: "Please choose a location." };
  if (!startsAtRaw || !endsAtRaw) return { error: "Start and end times are required." };

  const startsAt = new Date(startsAtRaw);
  const endsAt = new Date(endsAtRaw);
  if (Number.isNaN(startsAt.getTime()) || Number.isNaN(endsAt.getTime())) {
    return { error: "Invalid start or end time." };
  }
  if (endsAt <= startsAt) {
    return { error: "End time must be after the start time." };
  }

  // Ensure the location belongs to this facilitator.
  const location = await prisma.location.findUnique({ where: { id: locationId } });
  if (!location || location.facilitatorId !== user.id) {
    return { error: "That location is not available." };
  }

  const capacity = Math.max(0, parseInt(capacityRaw, 10) || 0);

  await prisma.program.create({
    data: {
      title,
      description,
      locationId,
      facilitatorId: user.id,
      startsAt,
      endsAt,
      capacity,
      neededRoles: fromList(neededRoles),
    },
  });

  revalidatePath("/programs");
  revalidatePath("/dashboard");
  redirect("/dashboard");
}

export async function deleteProgram(formData) {
  const user = await requireRole(ROLES.FACILITATOR);
  const id = (formData.get("id") || "").toString();

  const program = await prisma.program.findUnique({ where: { id } });
  if (program && program.facilitatorId === user.id) {
    await prisma.program.delete({ where: { id } });
  }

  revalidatePath("/programs");
  revalidatePath("/dashboard");
}
