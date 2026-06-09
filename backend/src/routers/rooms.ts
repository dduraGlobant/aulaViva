import { z } from 'zod';
import { router, protectedProcedure } from '../trpc';
import { prisma } from '../db';

export const roomsRouter = router({
  list: protectedProcedure
    .input(z.object({
      district: z.string().optional(),
      type: z.enum(['MUSIC_SCHOOL', 'REGULAR_SCHOOL', 'CONCERT_HALL']).optional(),
      equipment: z.string().optional(),
      date: z.string().optional(), // ISO date string for availability
    }).optional())
    .query(async ({ input }) => {
      const rooms = await prisma.room.findMany({
        where: {
          ...(input?.district && { district: input.district }),
          ...(input?.type && { type: input.type }),
          ...(input?.equipment && { equipment: { has: input.equipment } }),
        },
        orderBy: [{ district: 'asc' }, { name: 'asc' }],
      });

      // Attach availability if date provided
      if (input?.date) {
        const date = new Date(input.date);
        const bookings = await prisma.booking.findMany({
          where: { date, roomId: { in: rooms.map((r) => r.id) } },
          select: { roomId: true, startTime: true, endTime: true },
        });
        const dayOfWeek = date.getDay() === 0 ? 6 : date.getDay() - 1;
        const schedules = await prisma.classSchedule.findMany({
          where: { dayOfWeek, roomId: { in: rooms.map((r) => r.id) } },
          select: { roomId: true, startTime: true, endTime: true },
        });

        return rooms.map((room) => {
          const roomBookings = bookings.filter((b) => b.roomId === room.id);
          const roomSchedules = schedules.filter((s) => s.roomId === room.id);
          const occupied = [...roomBookings, ...roomSchedules];
          return { ...room, todayOccupied: occupied };
        });
      }

      return rooms.map((r) => ({ ...r, todayOccupied: [] }));
    }),

  byDistrict: protectedProcedure.query(async () => {
    const rooms = await prisma.room.findMany({ orderBy: { district: 'asc' } });
    const grouped: Record<string, number> = {};
    for (const room of rooms) {
      grouped[room.district] = (grouped[room.district] || 0) + 1;
    }
    return grouped;
  }),

  byId: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input }) => {
      return prisma.room.findUnique({ where: { id: input.id } });
    }),
});
