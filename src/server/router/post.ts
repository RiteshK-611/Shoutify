import { createProtectedRouter } from './protected-router';
import { z } from 'zod';

import { randomUUID } from 'crypto';

export const postRouter = createProtectedRouter()
  .mutation('create', {
    input: z.object({
      contents: z.array(z.string().min(1).max(280)),
      status: z
        .enum(['DRAFT', 'PUBLISHED', 'SCHEDULED'])
        .optional()
        .default('PUBLISHED'),
      scheduledAt: z.date().optional(),
    }),
    async resolve({ ctx, input }) {
      const threadId = randomUUID();
      const posts = await Promise.all(
        input.contents.map((content) =>
          ctx.prisma.post.create({
            data: {
              content,
              status: input.status,
              scheduledAt: input.scheduledAt,
              threadId,
              authorId: ctx.session.user.id,
            },
          }),
        ),
      );
      return posts;
    },
  })
  .query('getDrafts', {
    async resolve({ ctx }) {
      return await ctx.prisma.post.findMany({
        where: { authorId: ctx.session.user.id, status: 'DRAFT' },
        orderBy: { createdAt: 'desc' },
      });
    },
  })
  .query('getQueue', {
    async resolve({ ctx }) {
      return await ctx.prisma.post.findMany({
        where: { authorId: ctx.session.user.id, status: 'SCHEDULED' },
        orderBy: { scheduledAt: 'asc' },
      });
    },
  })
  .query('getPublished', {
    async resolve({ ctx }) {
      return await ctx.prisma.post.findMany({
        where: { authorId: ctx.session.user.id, status: 'PUBLISHED' },
        orderBy: { createdAt: 'desc' },
      });
    },
  })
  .query('getThread', {
    input: z.object({ threadId: z.string() }),
    async resolve({ ctx, input }) {
      return await ctx.prisma.post.findMany({
        where: { authorId: ctx.session.user.id, threadId: input.threadId },
        orderBy: { createdAt: 'asc' },
      });
    },
  })
  .query('getAnalytics', {
    async resolve({ ctx }) {
      const published = await ctx.prisma.post.count({
        where: { authorId: ctx.session.user.id, status: 'PUBLISHED' },
      });
      const drafts = await ctx.prisma.post.count({
        where: { authorId: ctx.session.user.id, status: 'DRAFT' },
      });
      const scheduled = await ctx.prisma.post.count({
        where: { authorId: ctx.session.user.id, status: 'SCHEDULED' },
      });
      return { published, drafts, scheduled };
    },
  })
  .mutation('updateThread', {
    input: z.object({
      threadId: z.string(),
      contents: z.array(z.string().min(1).max(280)),
      status: z
        .enum(['DRAFT', 'PUBLISHED', 'SCHEDULED'])
        .optional()
        .default('PUBLISHED'),
      scheduledAt: z.date().optional(),
    }),
    async resolve({ ctx, input }) {
      await ctx.prisma.post.deleteMany({
        where: { authorId: ctx.session.user.id, threadId: input.threadId },
      });
      const posts = await Promise.all(
        input.contents.map((content) =>
          ctx.prisma.post.create({
            data: {
              content,
              status: input.status,
              scheduledAt: input.scheduledAt,
              threadId: input.threadId,
              authorId: ctx.session.user.id,
            },
          }),
        ),
      );
      return posts;
    },
  })
  .mutation('reschedule', {
    input: z.object({
      threadId: z.string(),
      scheduledAt: z.date(),
    }),
    async resolve({ ctx, input }) {
      return await ctx.prisma.post.updateMany({
        where: { authorId: ctx.session.user.id, threadId: input.threadId },
        data: { scheduledAt: input.scheduledAt },
      });
    },
  });
