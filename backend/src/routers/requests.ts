import { z } from 'zod';
import { router, teacherProcedure, familyProcedure, protectedProcedure } from '../trpc';
import { prisma } from '../db';
import { TRPCError } from '@trpc/server';

export const requestsRouter = router({
  // Family: send a request to a teacher
  create: familyProcedure
    .input(z.object({
      studentId: z.string(),
      teacherId: z.string(),
      message: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const family = await prisma.family.findUnique({ where: { userId: ctx.userId } });
      if (!family) throw new TRPCError({ code: 'NOT_FOUND' });

      const student = await prisma.student.findFirst({
        where: { id: input.studentId, familyId: family.id },
      });
      if (!student) throw new TRPCError({ code: 'FORBIDDEN' });

      const existing = await prisma.request.findFirst({
        where: { studentId: input.studentId, teacherId: input.teacherId, status: 'PENDING' },
      });
      if (existing) throw new TRPCError({ code: 'CONFLICT', message: 'Ya tienes una solicitud pendiente con este profe' });

      return prisma.request.create({
        data: { studentId: input.studentId, teacherId: input.teacherId, message: input.message },
        include: { teacher: true, student: true },
      });
    }),

  // Teacher: list incoming requests
  forTeacher: teacherProcedure
    .input(z.object({ status: z.enum(['PENDING', 'ACCEPTED', 'REJECTED', 'MORE_INFO']).optional() }))
    .query(async ({ ctx, input }) => {
      const teacher = await prisma.teacher.findUnique({ where: { userId: ctx.userId } });
      if (!teacher) throw new TRPCError({ code: 'NOT_FOUND' });
      return prisma.request.findMany({
        where: { teacherId: teacher.id, ...(input.status && { status: input.status }) },
        include: { student: { include: { family: true } }, audition: true },
        orderBy: { createdAt: 'desc' },
      });
    }),

  // Family: list own requests
  forFamily: familyProcedure.query(async ({ ctx }) => {
    const family = await prisma.family.findUnique({
      where: { userId: ctx.userId },
      include: {
        students: {
          include: {
            requests: {
              include: { teacher: true, audition: { include: { room: true } } },
              orderBy: { createdAt: 'desc' },
            },
          },
        },
      },
    });
    if (!family) throw new TRPCError({ code: 'NOT_FOUND' });
    return family.students.flatMap((s: typeof family.students[number]) =>
      s.requests.map((r: typeof s.requests[number]) => ({ ...r, student: { id: s.id, name: s.name, instrument: s.instrument } }))
    );
  }),

  // Teacher: update request status
  updateStatus: teacherProcedure
    .input(z.object({
      requestId: z.string(),
      status: z.enum(['ACCEPTED', 'REJECTED', 'MORE_INFO']),
    }))
    .mutation(async ({ ctx, input }) => {
      const teacher = await prisma.teacher.findUnique({ where: { userId: ctx.userId } });
      if (!teacher) throw new TRPCError({ code: 'NOT_FOUND' });
      const request = await prisma.request.findFirst({
        where: { id: input.requestId, teacherId: teacher.id },
      });
      if (!request) throw new TRPCError({ code: 'NOT_FOUND' });
      return prisma.request.update({
        where: { id: input.requestId },
        data: { status: input.status },
      });
    }),

  // Get single request detail
  byId: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input }) => {
      return prisma.request.findUnique({
        where: { id: input.id },
        include: {
          student: { include: { family: true } },
          teacher: true,
          audition: { include: { room: true } },
        },
      });
    }),
});
