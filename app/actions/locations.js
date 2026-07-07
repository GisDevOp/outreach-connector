"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { ROLES } from "@/lib/constants";

export async function createLocation(prevState, formData) {
  const user = await requireRole(ROLES.FACILITATOR);

  const name = (formData.get("name") || "").toString().trim();
  const address = (formData.get("address") || "").toString().trim() || null;
  const city = (formData.get("city") || "").toString().trim() || null;
  const notes = (formData.get("notes") || "").toString().trim() || null;

  if (!name) {
    return { error: "Location name is required." };
  }

  await prisma.location.create({
    data: { name, address, city, notes, facilitatorId: user.id },
  });

  revalidatePath("/locations");
  redirect("/locations");
}

export async function deleteLocation(formData) {
  const user = await requireRole(ROLES.FACILITATOR);
  const id = (formData.get("id") || "").toString();

  const location = await prisma.location.findUnique({ where: { id } });
  if (location && location.facilitatorId === user.id) {
    await prisma.location.delete({ where: { id } });
  }

  revalidatePath("/locations");
}
