import { z } from 'zod';
import { router, familyProcedure } from '../trpc';
import { prisma } from '../db';
import { TRPCError } from '@trpc/server';
import bcrypt from 'bcryptjs';
import { publicProcedure } from '../trpc';

export const familyRouter = router({
  // Register family (self-service unlike teachers)
  register: publicProcedure
    .input(z.object({
      username: z.string().min(3),
      email: z.string().email(),
      password: z.string().min(6),
      name: z.string(),
      phone: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      const exists = await prisma.user.findFirst({
        where: { OR: [{ username: input.username }, { email: input.email }] },
      });
      if (exists) throw new TRPCError({ code: 'CONFLICT', message: 'Usuario o email ya en uso' });

      const password = await bcrypt.hash(input.password, 10);
      const user = await prisma.user.create({
        data: {
          username: input.username,
          email: input.email,
          password,
          role: 'FAMILY',
          family: {
            create: { name: input.name, phone: input.phone },
          },
        },
        include: { family: true },
      });
      return { userId: user.id, familyId: user.family!.id };
    }),

  // Get own family profile
  me: familyProcedure.query(async ({ ctx }) => {
    const family = await prisma.family.findUnique({
      where: { userId: ctx.userId },
      include: {
        students: {
          include: { requests: { include: { teacher: true, audition: true } } },
        },
      },
    });
    if (!family) throw new TRPCError({ code: 'NOT_FOUND' });
    return family;
  }),

  // Add/update student
  upsertStudent: familyProcedure
    .input(z.object({
      studentId: z.string().optional(),
      name: z.string(),
      age: z.number().int().min(3).max(25),
      instrument: z.string(),
      experience: z.string(),
      objective: z.string(),
      preferredZone: z.string(),
      availability: z.string(),
      photoConsent: z.boolean(),
    }))
    .mutation(async ({ ctx, input }) => {
      const family = await prisma.family.findUnique({ where: { userId: ctx.userId } });
      if (!family) throw new TRPCError({ code: 'NOT_FOUND' });

      const { studentId, ...data } = input;
      if (studentId) {
        return prisma.student.update({ where: { id: studentId }, data });
      }
      return prisma.student.create({ data: { ...data, familyId: family.id } });
    }),
});
