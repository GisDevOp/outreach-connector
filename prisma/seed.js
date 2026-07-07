const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");
const { randomBytes } = require("crypto");

const prisma = new PrismaClient();

const token = () => randomBytes(24).toString("hex");

function daysFromNow(days, hour = 10) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, 0, 0, 0);
  return d;
}

async function main() {
  console.log("Seeding database...");

  // Reset (order matters for FKs)
  await prisma.registration.deleteMany();
  await prisma.program.deleteMany();
  await prisma.location.deleteMany();
  await prisma.user.deleteMany();

  const password = await bcrypt.hash("password123", 10);

  const facilitator = await prisma.user.create({
    data: {
      name: "Grace Community Church",
      email: "facilitator@demo.com",
      passwordHash: password,
      role: "FACILITATOR",
      facilitatorType: "CHURCH",
      orgName: "Grace Community Church",
      calendarToken: token(),
    },
  });

  const singer = await prisma.user.create({
    data: {
      name: "Maria Santos",
      email: "singer@demo.com",
      passwordHash: password,
      role: "INDIVIDUAL",
      skills: "SINGER,SPEAKER",
      bio: "Vocalist and encourager with 8 years leading worship for community events.",
      phone: "555-0101",
      calendarToken: token(),
    },
  });

  const volunteer = await prisma.user.create({
    data: {
      name: "James Okoro",
      email: "volunteer@demo.com",
      passwordHash: password,
      role: "INDIVIDUAL",
      skills: "VOLUNTEER,INSTRUMENTALIST",
      bio: "Happy to help with setup, sound, and logistics. Plays bass guitar.",
      calendarToken: token(),
    },
  });

  const band = await prisma.user.create({
    data: {
      name: "The Living Hope Band",
      email: "band@demo.com",
      passwordHash: password,
      role: "BAND",
      bandName: "The Living Hope Band",
      memberCount: 5,
      genre: "Contemporary worship / gospel",
      bio: "A 5-piece worship band from Springfield, available for outreach nights and festivals.",
      phone: "555-0202",
      website: "https://livinghopeband.example.com",
      calendarToken: token(),
      bandMembers: {
        create: [
          { name: "Aisha Bello", instrument: "Lead vocals" },
          { name: "Tom Rivera", instrument: "Acoustic & electric guitar" },
          { name: "Priya Nair", instrument: "Keys" },
          { name: "Marcus Lee", instrument: "Bass" },
          { name: "Dani Kovic", instrument: "Drums" },
        ],
      },
    },
  });

  const downtown = await prisma.location.create({
    data: {
      name: "Downtown Community Center",
      address: "120 Main Street",
      city: "Springfield",
      notes: "Large hall, seats 300. Parking available.",
      facilitatorId: facilitator.id,
    },
  });

  const riverside = await prisma.location.create({
    data: {
      name: "Riverside Park Amphitheater",
      address: "Riverside Park",
      city: "Springfield",
      notes: "Outdoor venue. Backup date needed for rain.",
      facilitatorId: facilitator.id,
    },
  });

  const outreachNight = await prisma.program.create({
    data: {
      title: "Community Outreach Night",
      description:
        "An evening of music, testimony, and food for the neighborhood. We need singers, a band, speakers, and volunteers for setup and hospitality.",
      locationId: downtown.id,
      facilitatorId: facilitator.id,
      startsAt: daysFromNow(7, 18),
      endsAt: daysFromNow(7, 21),
      capacity: 20,
      neededRoles: "SINGER,BAND,SPEAKER,VOLUNTEER",
    },
  });

  const parkFestival = await prisma.program.create({
    data: {
      title: "Riverside Praise Festival",
      description:
        "Open-air worship festival. Looking for a full band and instrumentalists, plus volunteers for logistics.",
      locationId: riverside.id,
      facilitatorId: facilitator.id,
      startsAt: daysFromNow(14, 15),
      endsAt: daysFromNow(14, 19),
      capacity: 0,
      neededRoles: "BAND,INSTRUMENTALIST,VOLUNTEER",
    },
  });

  await prisma.program.create({
    data: {
      title: "Youth Speaker Workshop",
      description:
        "A smaller session focused on training young speakers. Great for anyone wanting to grow in public speaking.",
      locationId: downtown.id,
      facilitatorId: facilitator.id,
      startsAt: daysFromNow(3, 13),
      endsAt: daysFromNow(3, 16),
      capacity: 10,
      neededRoles: "SPEAKER,VOLUNTEER",
    },
  });

  await prisma.registration.createMany({
    data: [
      {
        programId: outreachNight.id,
        userId: singer.id,
        role: "SINGER",
        status: "CONFIRMED",
        message: "Happy to sing 2-3 songs.",
      },
      {
        programId: outreachNight.id,
        userId: band.id,
        role: "BAND",
        status: "PENDING",
        message: "Our full 5-piece is available.",
      },
      {
        programId: parkFestival.id,
        userId: volunteer.id,
        role: "VOLUNTEER",
        status: "PENDING",
      },
    ],
  });

  console.log("Seed complete. Demo login: facilitator@demo.com / password123");
  console.log("Other logins: singer@demo.com, volunteer@demo.com, band@demo.com (all password123)");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
