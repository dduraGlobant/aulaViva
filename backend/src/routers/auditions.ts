import { z } from 'zod';
import { router, teacherProcedure, familyProcedure } from '../trpc';
import { prisma } from '../db';
import { TRPCError } from '@trpc/server';

export const auditionsRouter = router({
  // Teacher: create audition proposal after accepting request
  propose: teacherProcedure
    .input(z.object({
      requestId: z.string(),
      roomId: z.string().optional(),
      proposedDate: z.string(),
      startTime: z.string(),
    }))
    .mutation(async ({ ctx, input }) => {
      const teacher = await prisma.teacher.findUnique({ where: { userId: ctx.userId } });
      if (!teacher) throw new TRPCError({ code: 'NOT_FOUND' });

      const request = await prisma.request.findFirst({
        where: { id: input.requestId, teacherId: teacher.id },
      });
      if (!request) throw new TRPCError({ code: 'NOT_FOUND' });

      // Accept the request and create audition
      await prisma.request.update({ where: { id: input.requestId }, data: { status: 'ACCEPTED' } });

      return prisma.audition.create({
        data: {
          requestId: input.requestId,
          teacherId: teacher.id,
          studentId: request.studentId,
          roomId: input.roomId,
          proposedDate: new Date(input.proposedDate),
          startTime: input.startTime,
          status: 'PROPOSED',
        },
        include: { room: true, student: { include: { family: true } } },
      });
    }),

  // Teacher: list own auditions
  list: teacherProcedure.query(async ({ ctx }) => {
    const teacher = await prisma.teacher.findUnique({ where: { userId: ctx.userId } });
    if (!teacher) throw new TRPCError({ code: 'NOT_FOUND' });
    return prisma.audition.findMany({
      where: { teacherId: teacher.id },
      include: { room: true, student: { include: { family: true } } },
      orderBy: { proposedDate: 'asc' },
    });
  }),

  // Family: confirm or reschedule
  confirm: familyProcedure
    .input(z.object({ auditionId: z.string() }))
    .mutation(async ({ input }) => {
      return prisma.audition.update({
        where: { id: input.auditionId },
        data: { status: 'CONFIRMED' },
      });
    }),

  // Teacher: record audition result
  recordResult: teacherProcedure
    .input(z.object({
      auditionId: z.string(),
      level: z.string(),
      methodology: z.string(),
      notes: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const teacher = await prisma.teacher.findUnique({ where: { userId: ctx.userId } });
      if (!teacher) throw new TRPCError({ code: 'NOT_FOUND' });
      return prisma.audition.update({
        where: { id: input.auditionId, teacherId: teacher.id },
        data: { status: 'COMPLETED', level: input.level, methodology: input.methodology, notes: input.notes },
      });
    }),
});
