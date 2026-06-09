import { router } from '../trpc';
import { authRouter } from './auth';
import { teacherRouter } from './teacher';
import { familyRouter } from './family';
import { roomsRouter } from './rooms';
import { bookingsRouter } from './bookings';
import { requestsRouter } from './requests';
import { auditionsRouter } from './auditions';

export const appRouter = router({
  auth: authRouter,
  teacher: teacherRouter,
  family: familyRouter,
  rooms: roomsRouter,
  bookings: bookingsRouter,
  requests: requestsRouter,
  auditions: auditionsRouter,
});

export type AppRouter = typeof appRouter;
