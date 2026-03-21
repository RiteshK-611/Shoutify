import { createProtectedRouter } from './protected-router';
import { z } from 'zod';

export const userRouter = createProtectedRouter()
  .query('getSettings', {
    async resolve({ ctx }) {
      const settings = await ctx.prisma.userSettings.findUnique({
        where: { userId: ctx.session.user.id },
      });
      return (
        settings || {
          niche: '',
          targetAudience: '',
          dailyPostCount: 3,
          autoRepostEnabled: false,
        }
      );
    },
  })
  .mutation('updateSettings', {
    input: z.object({
      niche: z.string().optional(),
      targetAudience: z.string().optional(),
      dailyPostCount: z.number().min(1).max(20).optional(),
      autoRepostEnabled: z.boolean().optional(),
    }),
    async resolve({ ctx, input }) {
      const settings = await ctx.prisma.userSettings.upsert({
        where: { userId: ctx.session.user.id },
        update: {
          niche: input.niche,
          targetAudience: input.targetAudience,
          dailyPostCount: input.dailyPostCount,
          autoRepostEnabled: input.autoRepostEnabled,
        },
        create: {
          userId: ctx.session.user.id,
          niche: input.niche,
          targetAudience: input.targetAudience,
          dailyPostCount: input.dailyPostCount,
          autoRepostEnabled: input.autoRepostEnabled,
        },
      });
      return settings;
    },
  });
