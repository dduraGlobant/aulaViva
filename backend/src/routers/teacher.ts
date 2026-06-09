import { z } from 'zod';
import { router, protectedProcedure, teacherProcedure } from '../trpc';
import { prisma } from '../db';
import { TRPCError } from '@trpc/server';

export const teacherRouter = router({
  // Get current teacher profile
  me: teacherProcedure.query(async ({ ctx }) => {
    const teacher = await prisma.teacher.findUnique({
      where: { userId: ctx.userId },
    });
    if (!teacher) throw new TRPCError({ code: 'NOT_FOUND', message: 'Perfil de profesor no encontrado' });
    return teacher;
  }),

  // List all teachers (for family search)
  list: protectedProcedure
    .input(z.object({
      instrument: z.string().optional(),
      zone: z.string().optional(),
      methodology: z.string().optional(),
      modality: z.string().optional(),
    }).optional())
    .query(async ({ input }) => {
      const teachers = await prisma.teacher.findMany({
        where: {
          ...(input?.instrument && { instrument: { contains: input.instrument, mode: 'insensitive' } }),
          ...(input?.zone && { zones: { has: input.zone } }),
          ...(input?.methodology && { methodology: { has: input.methodology } }),
          ...(input?.modality && { modality: { has: input.modality } }),
        },
        include: { user: { select: { email: true } } },
        orderBy: { name: 'asc' },
      });
      return teachers;
    }),

  // Get teacher by id (public profile)
  byId: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input }) => {
      const teacher = await prisma.teacher.findUnique({
        where: { id: input.id },
        include: { user: { select: { email: true } } },
      });
      if (!teacher) throw new TRPCError({ code: 'NOT_FOUND' });
      return teacher;
    }),

  // Update own profile
  update: teacherProcedure
    .input(z.object({
      name: z.string().optional(),
      photoUrl: z.string().optional(),
      instrument: z.string().optional(),
      speciality: z.string().optional(),
      methodology: z.array(z.string()).optional(),
      modality: z.array(z.string()).optional(),
      format: z.array(z.string()).optional(),
      subjects: z.array(z.string()).optional(),
      zones: z.array(z.string()).optional(),
      material: z.string().optional(),
      weeklyHours: z.number().optional(),
      bio: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const teacher = await prisma.teacher.findUnique({ where: { userId: ctx.userId } });
      if (!teacher) throw new TRPCError({ code: 'NOT_FOUND' });
      return prisma.teacher.update({ where: { id: teacher.id }, data: input });
    }),

  // Get dashboard stats
  dashboard: teacherProcedure.query(async ({ ctx }) => {
    const teacher = await prisma.teacher.findUnique({ where: { userId: ctx.userId } });
    if (!teacher) throw new TRPCError({ code: 'NOT_FOUND' });

    const today = new Date();
    const dayOfWeek = today.getDay() === 0 ? 6 : today.getDay() - 1; // 0=Mon

    const [todayClasses, weeklyBookings, pendingRequests, todayBookings] = await Promise.all([
      prisma.classSchedule.findMany({
        where: { teacherId: teacher.id, dayOfWeek },
        include: { room: true, student: true },
        orderBy: { startTime: 'asc' },
      }),
      prisma.classSchedule.count({ where: { teacherId: teacher.id } }),
      prisma.request.count({ where: { teacherId: teacher.id, status: 'PENDING' } }),
      prisma.booking.findMany({
        where: { teacherId: teacher.id, date: { gte: today } },
        include: { room: true },
        orderBy: { date: 'asc' },
        take: 5,
      }),
    ]);

    return { todayClasses, weeklyBookings, pendingRequests, todayBookings, teacher };
  }),
});
