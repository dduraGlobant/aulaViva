import { z } from 'zod';
import { router, teacherProcedure } from '../trpc';
import { prisma } from '../db';
import { TRPCError } from '@trpc/server';

export const bookingsRouter = router({
  list: teacherProcedure.query(async ({ ctx }) => {
    const teacher = await prisma.teacher.findUnique({ where: { userId: ctx.userId } });
    if (!teacher) throw new TRPCError({ code: 'NOT_FOUND' });
    return prisma.booking.findMany({
      where: { teacherId: teacher.id },
      include: { room: true },
      orderBy: { date: 'asc' },
    });
  }),

  create: teacherProcedure
    .input(z.object({
      roomId: z.string(),
      date: z.string(),
      startTime: z.string(),
      endTime: z.string(),
      note: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const teacher = await prisma.teacher.findUnique({ where: { userId: ctx.userId } });
      if (!teacher) throw new TRPCError({ code: 'NOT_FOUND' });

      // Check conflict
      const conflict = await prisma.booking.findFirst({
        where: {
          roomId: input.roomId,
          date: new Date(input.date),
          OR: [
            { startTime: { lte: input.startTime }, endTime: { gt: input.startTime } },
            { startTime: { lt: input.endTime }, endTime: { gte: input.endTime } },
          ],
        },
      });
      if (conflict) throw new TRPCError({ code: 'CONFLICT', message: 'El aula ya está reservada en ese horario' });

      return prisma.booking.create({
        data: {
          teacherId: teacher.id,
          roomId: input.roomId,
          date: new Date(input.date),
          startTime: input.startTime,
          endTime: input.endTime,
          note: input.note,
        },
        include: { room: true },
      });
    }),

  cancel: teacherProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const teacher = await prisma.teacher.findUnique({ where: { userId: ctx.userId } });
      if (!teacher) throw new TRPCError({ code: 'NOT_FOUND' });
      const booking = await prisma.booking.findFirst({ where: { id: input.id, teacherId: teacher.id } });
      if (!booking) throw new TRPCError({ code: 'NOT_FOUND' });
      return prisma.booking.delete({ where: { id: input.id } });
    }),

  schedule: teacherProcedure.query(async ({ ctx }) => {
    const teacher = await prisma.teacher.findUnique({ where: { userId: ctx.userId } });
    if (!teacher) throw new TRPCError({ code: 'NOT_FOUND' });
    return prisma.classSchedule.findMany({
      where: { teacherId: teacher.id },
      include: { room: true, student: true },
      orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }],
    });
  }),
});
