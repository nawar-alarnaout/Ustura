import { PrismaClient, type Prisma } from "@prisma/client";
import {
  defaultWorkingHours,
  generateDaySlots,
  utcDateFromLocalToday,
  WEEKDAY_KEYS,
  type WorkingHours,
} from "../src/lib/slots";

const prisma = new PrismaClient();

function daysAgo(days: number): Date {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d;
}

interface ServiceSeed {
  name: string;
  price: number;
  durationMinutes: number;
  description?: string;
}

interface ReviewSeed {
  customerName: string;
  customerPhone: string;
  rating: number;
  skillRating: number;
  cleanlinessRating: number;
  punctualityRating: number;
  priceRating: number;
  comment: string;
  daysAgo: number;
}

interface BarberSeed {
  email: string;
  fullName: string;
  shareSlug: string;
  city: string;
  district: string;
  address: string;
  phone: string;
  whatsapp: string;
  bio: string;
  isHomeBased: boolean;
  tags: string[];
  workingHours: WorkingHours;
  bufferTime: number;
  createdAtDaysAgo: number;
  profilePhoto: string;
  coverPhoto: string;
  services: ServiceSeed[];
  reviews: ReviewSeed[];
}

const homeBasedHours: WorkingHours = {
  sun: { open: "10:00", close: "16:00", closed: true },
  mon: { open: "10:00", close: "16:00", closed: true },
  tue: { open: "10:00", close: "18:00", closed: false },
  wed: { open: "10:00", close: "18:00", closed: false },
  thu: { open: "10:00", close: "18:00", closed: false },
  fri: { open: "10:00", close: "18:00", closed: false },
  sat: { open: "10:00", close: "20:00", closed: false },
};

const barbers: BarberSeed[] = [
  {
    email: "mehmet.demir@ustura.test",
    fullName: "Mehmet Demir",
    shareSlug: "mehmet-demir",
    city: "Istanbul",
    district: "Kadıköy",
    address: "Moda Caddesi No: 12",
    phone: "+90 532 111 22 33",
    whatsapp: "+90 532 111 22 33",
    bio: "20 years of experience in classic and modern men's cuts. Specialist in fades and traditional Turkish razor shaves.",
    isHomeBased: false,
    tags: ["fade", "beard", "hotTowel", "turkishShave"],
    workingHours: defaultWorkingHours(),
    bufferTime: 10,
    createdAtDaysAgo: 420,
    profilePhoto: "https://i.pravatar.cc/400?img=12",
    coverPhoto: "https://picsum.photos/seed/mehmet-demir-shop/1200/400",
    services: [
      { name: "Haircut", price: 200, durationMinutes: 30, description: "Classic or modern haircut, washed and styled." },
      { name: "Beard Trim", price: 100, durationMinutes: 15, description: "Shape and trim with straight razor finish." },
      { name: "Haircut + Beard", price: 270, durationMinutes: 45, description: "Full haircut and beard combo, our most popular." },
      { name: "Turkish Razor Shave", price: 180, durationMinutes: 30, description: "Traditional hot towel shave with straight razor." },
    ],
    reviews: [
      { customerName: "Caner Aydın", customerPhone: "+90 533 201 11 22", rating: 5, skillRating: 5, cleanlinessRating: 5, punctualityRating: 4, priceRating: 4, comment: "Best fade I've had in Istanbul. Very precise and friendly.", daysAgo: 5 },
      { customerName: "Onur Polat", customerPhone: "+90 533 201 33 44", rating: 5, skillRating: 5, cleanlinessRating: 4, punctualityRating: 5, priceRating: 4, comment: "Great atmosphere, the hot towel shave is amazing.", daysAgo: 12 },
      { customerName: "Deniz Korkmaz", customerPhone: "+90 533 201 55 66", rating: 4, skillRating: 4, cleanlinessRating: 5, punctualityRating: 4, priceRating: 3, comment: "Solid haircut, a bit of a wait but worth it.", daysAgo: 20 },
    ],
  },
  {
    email: "ali.kaya@ustura.test",
    fullName: "Ali Kaya",
    shareSlug: "ali-kaya",
    city: "Istanbul",
    district: "Beşiktaş",
    address: "Barbaros Bulvarı No: 45",
    phone: "+90 532 222 33 44",
    whatsapp: "+90 532 222 33 44",
    bio: "Modern salon focused on color, styling and precision cuts. Walk-ins welcome.",
    isHomeBased: false,
    tags: ["fade", "hairColoring", "mustache", "hairWash"],
    workingHours: defaultWorkingHours(),
    bufferTime: 15,
    createdAtDaysAgo: 200,
    profilePhoto: "https://i.pravatar.cc/400?img=33",
    coverPhoto: "https://picsum.photos/seed/ali-kaya-shop/1200/400",
    services: [
      { name: "Haircut", price: 220, durationMinutes: 30, description: "Precision haircut with consultation." },
      { name: "Hair Coloring", price: 450, durationMinutes: 60, description: "Full color or highlights, includes wash." },
      { name: "Hair Wash & Style", price: 90, durationMinutes: 20 },
      { name: "Mustache Trim", price: 60, durationMinutes: 10 },
    ],
    reviews: [
      { customerName: "Burcu Şen", customerPhone: "+90 533 202 11 22", rating: 5, skillRating: 5, cleanlinessRating: 5, punctualityRating: 5, priceRating: 4, comment: "Amazing color work, exactly what I asked for.", daysAgo: 3 },
      { customerName: "Kerem Acar", customerPhone: "+90 533 202 33 44", rating: 4, skillRating: 4, cleanlinessRating: 4, punctualityRating: 3, priceRating: 4, comment: "Good haircut, ran about 15 minutes late.", daysAgo: 15 },
    ],
  },
  {
    email: "huseyin.sahin@ustura.test",
    fullName: "Hüseyin Şahin",
    shareSlug: "huseyin-sahin",
    city: "Istanbul",
    district: "Üsküdar",
    address: "",
    phone: "+90 532 333 44 55",
    whatsapp: "+90 532 333 44 55",
    bio: "Home-based barber offering personalized service in a relaxed setting. Great with kids and families.",
    isHomeBased: true,
    tags: ["beard", "kidsCut", "turkishShave", "hotTowel"],
    workingHours: homeBasedHours,
    bufferTime: 15,
    createdAtDaysAgo: 260,
    profilePhoto: "https://i.pravatar.cc/400?img=51",
    coverPhoto: "https://picsum.photos/seed/huseyin-sahin-home/1200/400",
    services: [
      { name: "Haircut", price: 170, durationMinutes: 30 },
      { name: "Kids Haircut", price: 130, durationMinutes: 25, description: "Patient, friendly haircuts for children." },
      { name: "Beard Trim", price: 90, durationMinutes: 15 },
      { name: "Turkish Razor Shave", price: 160, durationMinutes: 30 },
    ],
    reviews: [
      { customerName: "Yasemin Aksoy", customerPhone: "+90 533 203 11 22", rating: 5, skillRating: 5, cleanlinessRating: 5, punctualityRating: 5, priceRating: 5, comment: "So convenient and my son loved it. Highly recommend!", daysAgo: 7 },
      { customerName: "Mert Tunç", customerPhone: "+90 533 203 33 44", rating: 4, skillRating: 4, cleanlinessRating: 4, punctualityRating: 4, priceRating: 5, comment: "Relaxed vibe and fair prices.", daysAgo: 18 },
      { customerName: "Pelin Güneş", customerPhone: "+90 533 203 55 66", rating: 5, skillRating: 5, cleanlinessRating: 4, punctualityRating: 5, priceRating: 5, comment: "Very professional even at home.", daysAgo: 25 },
    ],
  },
  {
    email: "emre.yildiz@ustura.test",
    fullName: "Emre Yıldız",
    shareSlug: "emre-yildiz",
    city: "Istanbul",
    district: "Şişli",
    address: "Halaskargazi Caddesi No: 88",
    phone: "+90 532 444 55 66",
    whatsapp: "+90 532 444 55 66",
    bio: "New to Ustura! Specializing in fades, beard sculpting and creative color for the younger crowd.",
    isHomeBased: false,
    tags: ["fade", "beard", "hairColoring", "kidsCut"],
    workingHours: defaultWorkingHours(),
    bufferTime: 10,
    createdAtDaysAgo: 8,
    profilePhoto: "https://i.pravatar.cc/400?img=22",
    coverPhoto: "https://picsum.photos/seed/emre-yildiz-shop/1200/400",
    services: [
      { name: "Haircut", price: 190, durationMinutes: 30 },
      { name: "Haircut + Beard", price: 250, durationMinutes: 45 },
      { name: "Kids Haircut", price: 120, durationMinutes: 25 },
    ],
    reviews: [
      { customerName: "Selin Arslan", customerPhone: "+90 533 204 11 22", rating: 5, skillRating: 5, cleanlinessRating: 5, punctualityRating: 5, priceRating: 5, comment: "Brand new shop but the quality is already excellent.", daysAgo: 2 },
    ],
  },
  {
    email: "burak.celik@ustura.test",
    fullName: "Burak Çelik",
    shareSlug: "burak-celik",
    city: "Istanbul",
    district: "Beyoğlu",
    address: "İstiklal Caddesi No: 150",
    phone: "+90 532 555 66 77",
    whatsapp: "+90 532 555 66 77",
    bio: "Old-school barbershop in the heart of Beyoğlu. Famous for our hot towel shaves and mustache styling.",
    isHomeBased: false,
    tags: ["turkishShave", "mustache", "hotTowel", "fade"],
    workingHours: defaultWorkingHours(),
    bufferTime: 5,
    createdAtDaysAgo: 150,
    profilePhoto: "https://i.pravatar.cc/400?img=60",
    coverPhoto: "https://picsum.photos/seed/burak-celik-shop/1200/400",
    services: [
      { name: "Haircut", price: 180, durationMinutes: 30 },
      { name: "Turkish Razor Shave", price: 170, durationMinutes: 30, description: "Multi-step hot towel shave with aftershave balm." },
      { name: "Mustache Trim", price: 70, durationMinutes: 10 },
      { name: "Haircut + Beard", price: 240, durationMinutes: 45 },
    ],
    reviews: [
      { customerName: "Tolga İnce", customerPhone: "+90 533 205 11 22", rating: 5, skillRating: 5, cleanlinessRating: 5, punctualityRating: 5, priceRating: 4, comment: "A real Istanbul classic. Don't miss the hot towel shave.", daysAgo: 4 },
      { customerName: "Gizem Doğan", customerPhone: "+90 533 205 33 44", rating: 4, skillRating: 4, cleanlinessRating: 4, punctualityRating: 4, priceRating: 4, comment: "Great mustache trim, will come back.", daysAgo: 9 },
    ],
  },
];

async function main() {
  console.log("Clearing existing data...");
  await prisma.review.deleteMany();
  await prisma.customerNote.deleteMany();
  await prisma.favorite.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.availability.deleteMany();
  await prisma.service.deleteMany();
  await prisma.barberProfile.deleteMany();
  await prisma.user.deleteMany();

  for (const barber of barbers) {
    console.log(`Seeding ${barber.fullName}...`);

    const user = await prisma.user.create({
      data: {
        email: barber.email,
        role: "barber",
        name: barber.fullName,
        phone: barber.phone,
        createdAt: daysAgo(barber.createdAtDaysAgo),
      },
    });

    const profile = await prisma.barberProfile.create({
      data: {
        userId: user.id,
        fullName: barber.fullName,
        profilePhoto: barber.profilePhoto,
        coverPhoto: barber.coverPhoto,
        bio: barber.bio,
        city: barber.city,
        district: barber.district,
        address: barber.address || null,
        phone: barber.phone,
        whatsapp: barber.whatsapp,
        isHomeBased: barber.isHomeBased,
        tags: barber.tags,
        workingHours: barber.workingHours as unknown as Prisma.InputJsonValue,
        bufferTime: barber.bufferTime,
        isPaused: false,
        shareSlug: barber.shareSlug,
        createdAt: daysAgo(barber.createdAtDaysAgo),
      },
    });

    const services = await Promise.all(
      barber.services.map((service) =>
        prisma.service.create({
          data: {
            barberId: profile.id,
            name: service.name,
            price: service.price,
            durationMinutes: service.durationMinutes,
            description: service.description ?? null,
          },
        })
      )
    );

    // --- Past bookings + reviews ---
    for (const [i, review] of barber.reviews.entries()) {
      const reviewDate = utcDateFromLocalToday(-review.daysAgo);
      const slot = await prisma.availability.create({
        data: {
          barberId: profile.id,
          date: reviewDate,
          startTime: "11:00",
          endTime: "11:30",
          isBooked: true,
        },
      });

      const booking = await prisma.booking.create({
        data: {
          barberId: profile.id,
          serviceId: services[i % services.length].id,
          slotId: slot.id,
          customerName: review.customerName,
          customerPhone: review.customerPhone,
          status: "completed",
          createdAt: daysAgo(review.daysAgo),
        },
      });

      await prisma.review.create({
        data: {
          bookingId: booking.id,
          barberId: profile.id,
          rating: review.rating,
          skillRating: review.skillRating,
          cleanlinessRating: review.cleanlinessRating,
          punctualityRating: review.punctualityRating,
          priceRating: review.priceRating,
          comment: review.comment,
          createdAt: daysAgo(review.daysAgo),
        },
      });

      await prisma.customerNote.upsert({
        where: { barberId_customerPhone: { barberId: profile.id, customerPhone: review.customerPhone } },
        create: {
          barberId: profile.id,
          customerPhone: review.customerPhone,
          note: `Regular customer. Prefers ${services[i % services.length].name.toLowerCase()}.`,
        },
        update: {},
      });
    }

    // --- Future availability for the next 30 days ---
    const futureSlots: Prisma.AvailabilityCreateManyInput[] = [];

    for (let dayOffset = 0; dayOffset < 30; dayOffset++) {
      const date = utcDateFromLocalToday(dayOffset);
      const weekdayKey = WEEKDAY_KEYS[date.getUTCDay()];
      const daySlots = generateDaySlots(barber.workingHours[weekdayKey]);

      for (const [index, slotTime] of daySlots.entries()) {
        // Sprinkle in some already-booked slots (not the very first day, to keep
        // today's calendar mostly open for testing the booking flow).
        const isBooked = dayOffset > 0 && index % 7 === 3;

        futureSlots.push({
          barberId: profile.id,
          date,
          startTime: slotTime.startTime,
          endTime: slotTime.endTime,
          isBooked,
        });
      }
    }

    await prisma.availability.createMany({ data: futureSlots });

    // Create one upcoming "confirmed" booking using a booked future slot, if any exist.
    const bookedSlot = await prisma.availability.findFirst({
      where: { barberId: profile.id, isBooked: true, date: { gte: utcDateFromLocalToday(1) } },
      orderBy: [{ date: "asc" }, { startTime: "asc" }],
    });
    if (bookedSlot) {
      await prisma.booking.create({
        data: {
          barberId: profile.id,
          serviceId: services[0].id,
          slotId: bookedSlot.id,
          customerName: "Kaan Yavuz",
          customerPhone: "+90 533 209 99 88",
          customerNote: "Please keep it short on the sides.",
          status: "confirmed",
        },
      });
    }

    console.log(`  -> ${services.length} services, ${futureSlots.length} availability slots, ${barber.reviews.length} reviews`);
  }

  // --- Customers + favorites ---
  const customer1 = await prisma.user.create({
    data: { email: "ayse.demirtas@ustura.test", role: "customer", name: "Ayşe Demirtaş", phone: "+90 533 300 11 22" },
  });
  const customer2 = await prisma.user.create({
    data: { email: "can.ozturk@ustura.test", role: "customer", name: "Can Öztürk", phone: "+90 533 300 33 44" },
  });

  const allProfiles = await prisma.barberProfile.findMany({ select: { id: true, shareSlug: true } });
  const bySlug = (slug: string) => allProfiles.find((p) => p.shareSlug === slug)!;

  await prisma.favorite.createMany({
    data: [
      { userId: customer1.id, barberId: bySlug("mehmet-demir").id },
      { userId: customer1.id, barberId: bySlug("huseyin-sahin").id },
      { userId: customer1.id, barberId: bySlug("burak-celik").id },
      { userId: customer2.id, barberId: bySlug("mehmet-demir").id },
      { userId: customer2.id, barberId: bySlug("ali-kaya").id },
    ],
  });

  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
