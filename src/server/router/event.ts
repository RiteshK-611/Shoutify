import { createProtectedRouter } from './protected-router';
import { z } from 'zod';

export const eventRouter = createProtectedRouter()
  .mutation('create', {
    input: z.object({
      title: z.string().min(1).max(100),
      description: z.string().max(500).optional(),
      date: z.date(),
    }),
    async resolve({ ctx, input }) {
      const event = await ctx.prisma.event.create({
        data: {
          title: input.title,
          description: input.description,
          date: input.date,
          authorId: ctx.session.user.id,
        },
      });
      return event;
    },
  })
  .query('getAll', {
    async resolve({ ctx }) {
      return await ctx.prisma.event.findMany({
        orderBy: { date: 'asc' },
        include: { author: true },
      });
    },
  });
