"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { ROLES, fromList } from "@/lib/constants";

export async function updateProfile(prevState, formData) {
  const user = await requireUser();

  const name = (formData.get("name") || "").toString().trim();
  if (!name) return { error: "Name is required." };

  const data = {
    name,
    bio: (formData.get("bio") || "").toString().trim() || null,
    phone: (formData.get("phone") || "").toString().trim() || null,
  };

  if (user.role === ROLES.FACILITATOR) {
    data.facilitatorType = (formData.get("facilitatorType") || user.facilitatorType || "INDIVIDUAL").toString();
    data.orgName = (formData.get("orgName") || "").toString().trim() || null;
  } else if (user.role === ROLES.INDIVIDUAL) {
    const skills = formData.getAll("skills").map((s) => s.toString());
    if (skills.length === 0) {
      return { error: "Select at least one skill you can offer." };
    }
    data.skills = fromList(skills);
  } else if (user.role === ROLES.BAND) {
    data.bandName = (formData.get("bandName") || name).toString().trim();
    data.genre = (formData.get("genre") || "").toString().trim() || null;
    data.website = (formData.get("website") || "").toString().trim() || null;

    // Rebuild the band's team from the submitted rows.
    const names = formData.getAll("memberName").map((v) => v.toString().trim());
    const instruments = formData.getAll("memberInstrument").map((v) => v.toString().trim());
    const members = names
      .map((n, i) => ({ name: n, instrument: instruments[i] || null }))
      .filter((m) => m.name);

    data.memberCount = members.length || null;

    await prisma.bandMember.deleteMany({ where: { bandId: user.id } });
    if (members.length > 0) {
      await prisma.bandMember.createMany({
        data: members.map((m) => ({ bandId: user.id, name: m.name, instrument: m.instrument })),
      });
    }
  }

  await prisma.user.update({ where: { id: user.id }, data });

  revalidatePath("/profile");
  revalidatePath("/dashboard");
  return { success: true };
}
