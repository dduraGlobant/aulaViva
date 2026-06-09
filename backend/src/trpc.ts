import { initTRPC, TRPCError } from '@trpc/server';
import type { CreateExpressContextOptions } from '@trpc/server/adapters/express';
import jwt from 'jsonwebtoken';

export interface Context {
  userId?: string;
  userRole?: string;
}

export const createContext = async ({ req }: CreateExpressContextOptions): Promise<Context> => {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;
  if (!token) return {};
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev-secret') as {
      userId: string;
      role: string;
    };
    return { userId: decoded.userId, userRole: decoded.role };
  } catch {
    return {};
  }
};

const t = initTRPC.context<Context>().create();

export const router = t.router;
export const publicProcedure = t.procedure;

export const protectedProcedure = t.procedure.use(({ ctx, next }) => {
  if (!ctx.userId) throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Debes iniciar sesión' });
  return next({ ctx: { ...ctx, userId: ctx.userId, userRole: ctx.userRole! } });
});

export const teacherProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.userRole !== 'TEACHER' && ctx.userRole !== 'ADMIN') {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'Solo profesores' });
  }
  return next({ ctx });
});

export const familyProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.userRole !== 'FAMILY' && ctx.userRole !== 'ADMIN') {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'Solo familias' });
  }
  return next({ ctx });
});
