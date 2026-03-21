import { createProtectedRouter } from './protected-router';
import { z } from 'zod';

export const messageRouter = createProtectedRouter()
  .mutation('send', {
    input: z.object({
      content: z.string().min(1).max(1000),
      recipientId: z.string(),
    }),
    async resolve({ ctx, input }) {
      const message = await ctx.prisma.message.create({
        data: {
          content: input.content,
          recipientId: input.recipientId,
          senderId: ctx.session.user.id,
        },
      });
      return message;
    },
  })
  .query('getInbox', {
    async resolve({ ctx }) {
      return await ctx.prisma.message.findMany({
        where: { recipientId: ctx.session.user.id },
        orderBy: { createdAt: 'desc' },
        include: { sender: true },
      });
    },
  })
  .query('getSent', {
    async resolve({ ctx }) {
      return await ctx.prisma.message.findMany({
        where: { senderId: ctx.session.user.id },
        orderBy: { createdAt: 'desc' },
        include: { recipient: true },
      });
    },
  })
  .query('getUsers', {
    async resolve({ ctx }) {
      return await ctx.prisma.user.findMany({
        select: { id: true, name: true, image: true },
      });
    },
  });
