import { PrismaClient, RoomType } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const BERLIN_DISTRICTS = [
  'Mitte', 'Kreuzberg', 'Neukölln', 'Pankow', 'Lichtenberg',
  'Charlottenburg', 'Friedrichshain', 'Schöneberg', 'Tempelhof',
];

async function main() {
  console.log('🌱 Seeding database...');

  // Admin user
  const adminPw = await bcrypt.hash('admin123', 10);
  await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      email: 'admin@aulaviva.es',
      username: 'admin',
      password: adminPw,
      role: 'ADMIN',
    },
  });

  // Teachers
  const teacherData = [
    { name: 'Marta Ruiz', instrument: 'Violín', email: 'marta.ruiz@aulaviva.es', username: 'marta.ruiz', methodology: ['Suzuki'], modality: ['Presencial'], format: ['Individual'], subjects: ['Violín G1', 'Violín G3', 'Música de cámara'], zones: ['Mitte', 'Pankow'], weeklyHours: 18, material: 'Método Suzuki vol. 1–3 · partituras propias · app de audio' },
    { name: 'Jonas Berg', instrument: 'Violín', email: 'jonas.berg@aulaviva.es', username: 'jonas.berg', methodology: ['Tradicional'], modality: ['Presencial', 'Online'], format: ['Grupo'], subjects: ['Violín G1', 'Violín G2'], zones: ['Mitte', 'Charlottenburg'], weeklyHours: 20, material: 'Kuchler op. 15, Hofmann vol. 1–2' },
    { name: 'Lena Frost', instrument: 'Violín', email: 'lena.frost@aulaviva.es', username: 'lena.frost', methodology: ['Suzuki'], modality: ['Online'], format: ['Individual'], subjects: ['Violín G1', 'Iniciación'], zones: ['Friedrichshain', 'Kreuzberg'], weeklyHours: 15, material: 'Método Suzuki vol. 1–2' },
    { name: 'Klaus Werner', instrument: 'Piano', email: 'klaus.werner@aulaviva.es', username: 'klaus.werner', methodology: ['Tradicional'], modality: ['Presencial'], format: ['Individual', 'Grupo'], subjects: ['Piano G1', 'Piano G2', 'Piano G3'], zones: ['Pankow', 'Lichtenberg'], weeklyHours: 22, material: 'Beyer, Czerny op. 599, Bach Invenciones' },
    { name: 'Sofia Navarro', instrument: 'Guitarra', email: 'sofia.navarro@aulaviva.es', username: 'sofia.navarro', methodology: ['Suzuki', 'Tradicional'], modality: ['Presencial'], format: ['Individual'], subjects: ['Guitarra G1', 'Guitarra G2'], zones: ['Schöneberg', 'Tempelhof'], weeklyHours: 16, material: 'Método Aguado, Sor estudios' },
  ];

  for (const t of teacherData) {
    const pw = await bcrypt.hash('teacher123', 10);
    const user = await prisma.user.upsert({
      where: { username: t.username },
      update: {},
      create: {
        email: t.email,
        username: t.username,
        password: pw,
        role: 'TEACHER',
      },
    });
    await prisma.teacher.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        name: t.name,
        instrument: t.instrument,
        methodology: t.methodology,
        modality: t.modality,
        format: t.format,
        subjects: t.subjects,
        zones: t.zones,
        weeklyHours: t.weeklyHours,
        material: t.material,
      },
    });
  }

  // Rooms (sample of 30 across districts)
  const roomTemplates = [
    { district: 'Mitte', school: 'Musikschule Mitte', type: RoomType.MUSIC_SCHOOL, equipment: ['Piano', 'Atriles'], count: 5 },
    { district: 'Mitte', school: 'Konzertsaal Mitte', type: RoomType.CONCERT_HALL, equipment: ['Piano de cola', 'Tarima'], count: 1 },
    { district: 'Mitte', school: 'Grundschule am Park', type: RoomType.REGULAR_SCHOOL, equipment: ['Atriles'], count: 3 },
    { district: 'Pankow', school: 'Musikschule Pankow', type: RoomType.MUSIC_SCHOOL, equipment: ['Piano', 'Atriles'], count: 4 },
    { district: 'Kreuzberg', school: 'Musikschule Kreuzberg', type: RoomType.MUSIC_SCHOOL, equipment: ['Piano'], count: 3 },
    { district: 'Neukölln', school: 'Grundschule Neukölln Nord', type: RoomType.REGULAR_SCHOOL, equipment: ['Atriles'], count: 2 },
    { district: 'Charlottenburg', school: 'Musikschule Charlottenburg', type: RoomType.MUSIC_SCHOOL, equipment: ['Piano', 'Atriles'], count: 4 },
    { district: 'Friedrichshain', school: 'Musikschule Friedrichshain', type: RoomType.MUSIC_SCHOOL, equipment: ['Piano'], count: 3 },
    { district: 'Schöneberg', school: 'Grundschule Schöneberg', type: RoomType.REGULAR_SCHOOL, equipment: ['Atriles'], count: 2 },
    { district: 'Tempelhof', school: 'Musikschule Tempelhof', type: RoomType.MUSIC_SCHOOL, equipment: ['Piano', 'Atriles'], count: 3 },
  ];

  for (const tmpl of roomTemplates) {
    for (let i = 1; i <= tmpl.count; i++) {
      const name = tmpl.type === RoomType.CONCERT_HALL
        ? `${tmpl.school}`
        : `${tmpl.school} · Aula ${i}`;
      await prisma.room.upsert({
        where: { id: `room-${tmpl.district.toLowerCase()}-${tmpl.school.replace(/\s+/g, '-')}-${i}` },
        update: {},
        create: {
          id: `room-${tmpl.district.toLowerCase()}-${tmpl.school.replace(/\s+/g, '-')}-${i}`,
          name,
          type: tmpl.type,
          district: tmpl.district,
          capacity: tmpl.type === RoomType.CONCERT_HALL ? 200 : 15,
          equipment: tmpl.equipment,
        },
      });
    }
  }

  // Family user
  const familyPw = await bcrypt.hash('family123', 10);
  const familyUser = await prisma.user.upsert({
    where: { username: 'klara.meyer' },
    update: {},
    create: {
      email: 'klara.meyer@example.com',
      username: 'klara.meyer',
      password: familyPw,
      role: 'FAMILY',
    },
  });

  const family = await prisma.family.upsert({
    where: { userId: familyUser.id },
    update: {},
    create: {
      userId: familyUser.id,
      name: 'Klara Meyer',
      phone: '+49 30 12345678',
    },
  });

  await prisma.student.upsert({
    where: { id: 'student-lukas' },
    update: {},
    create: {
      id: 'student-lukas',
      familyId: family.id,
      name: 'Lukas Meyer',
      age: 7,
      instrument: 'Violín',
      experience: 'Ninguna',
      objective: 'Hobby',
      preferredZone: 'Mitte',
      availability: 'Tardes L–X',
      photoConsent: true,
    },
  });

  console.log('✅ Seed complete');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
