import { createProtectedRouter } from './protected-router';
import { z } from 'zod';
import OpenAI from 'openai';
import { TwitterApi } from 'twitter-api-v2';

import { randomUUID } from 'crypto';

const openai = new OpenAI({
  apiKey: process.env.XAI_API_KEY || 'dummy_key',
  baseURL: 'https://api.x.ai/v1',
});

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

      // If we are publishing right now, send to Twitter API V2
      if (input.status === 'PUBLISHED') {
        try {
          const account = await ctx.prisma.account.findFirst({
            where: { userId: ctx.session.user.id, provider: 'twitter' },
          });

          if (account && account.access_token) {
            const client = new TwitterApi(account.access_token);
            // Convert to thread format if multiple contents
            const tweets = input.contents.map((text) => ({ text }));

            if (tweets.length === 1) {
              await client.v2.tweet(tweets[0]?.text || '');
            } else {
              await client.v2.tweetThread(tweets);
            }
          } else {
            console.warn(
              'User has not connected Twitter or no access token found',
            );
          }
        } catch (error) {
          console.error('Failed to publish to Twitter:', error);
        }
      }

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
  .mutation('generateContent', {
    input: z.object({
      prompt: z.string().min(1),
      tone: z.string().default('Professional'),
      language: z.string().default('English'),
    }),
    async resolve({ ctx, input }) {
      const settings = await ctx.prisma.userSettings.findUnique({
        where: { userId: ctx.session.user.id },
      });
      const nicheContext = settings?.niche
        ? `The user's niche is ${settings.niche}.`
        : '';
      const audienceContext = settings?.targetAudience
        ? `The target audience is ${settings.targetAudience}.`
        : '';

      try {
        const response = await openai.chat.completions.create({
          model: 'grok-beta',
          messages: [
            {
              role: 'system',
              content: `You are an expert social media manager. Generate a highly engaging tweet in ${input.language} with a ${input.tone} tone. Keep it under 280 characters. Output only the tweet text, no quotes or extra formatting. ${nicheContext} ${audienceContext}`,
            },
            {
              role: 'user',
              content: input.prompt,
            },
          ],
        });
        return { content: response.choices[0]?.message.content?.trim() || '' };
      } catch (error) {
        console.error('AI Generation Error:', error);
        return {
          content: 'Failed to generate content. Please try again later.',
        };
      }
    },
  })
  .query('getOptimalScheduleTime', {
    async resolve({ ctx }) {
      // Simplistic view: suggest tomorrow at 10 AM user local time, or just next day 10 AM UTC for MVP
      // We can make it slightly randomized or based on aggregate of highest engagement
      await ctx.prisma.post.findMany({
        where: { authorId: ctx.session.user.id, status: 'PUBLISHED' },
        select: { createdAt: true, likes: true },
      });

      const nextOptimal = new Date();
      nextOptimal.setDate(nextOptimal.getDate() + 1);
      nextOptimal.setHours(10, 0, 0, 0); // 10:00 AM local time

      return { scheduledAt: nextOptimal };
    },
  })
  .query('getDailyPostPlan', {
    async resolve({ ctx }) {
      const settings = await ctx.prisma.userSettings.findUnique({
        where: { userId: ctx.session.user.id },
      });
      const target = settings?.dailyPostCount || 3;
      const times = Array.from({ length: target }, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() + 1); // tomorrow
        d.setHours(10 + i * 4, 0, 0, 0); // spaced 4 hours apart starting at 10 AM
        return d;
      });
      return times;
    },
  })
  .query('getRepostSuggestions', {
    async resolve({ ctx }) {
      return await ctx.prisma.post.findMany({
        where: { authorId: ctx.session.user.id, status: 'PUBLISHED' },
        orderBy: { likes: 'desc' },
        take: 5,
      });
    },
  })
  .query('getEngagementOpportunities', {
    async resolve({ ctx }) {
      const settings = await ctx.prisma.userSettings.findUnique({
        where: { userId: ctx.session.user.id },
      });
      const niche = settings?.niche || 'Tech';
      // Mock realistic influencer tweets
      return [
        {
          id: '1',
          author: 'tech_guru',
          content: `Just discovered a new pattern for state management in React. It completely changes how we build large-scale apps in ${niche}. What's your go-to solution?`,
          timeAgo: '15m ago',
        },
        {
          id: '2',
          author: 'ai_innovator',
          content: `Can't believe how fast AI tools are moving in ${niche}. If you aren't using Copilot or similar, you're missing out.`,
          timeAgo: '45m ago',
        },
        {
          id: '3',
          author: 'dev_journey',
          content: `As someone building in the ${niche} space, the hardest part is marketing. Any tips?`,
          timeAgo: '1h ago',
        },
      ];
    },
  })
  .query('getFollowSuggestions', {
    async resolve({ ctx }) {
      const settings = await ctx.prisma.userSettings.findUnique({
        where: { userId: ctx.session.user.id },
      });
      const niche = settings?.niche || 'Tech';
      // Mock realistic follow suggestions
      return [
        {
          id: '1',
          handle: 'niche_expert_1',
          bio: `Building cool things in ${niche}`,
          followerCount: '15.2k',
          matchReason: 'Similar niche, highly active',
        },
        {
          id: '2',
          handle: 'niche_expert_2',
          bio: `Engineer & Writer about ${niche}`,
          followerCount: '4.8k',
          matchReason: 'High engagement rate',
        },
        {
          id: '3',
          handle: 'niche_expert_3',
          bio: `Founder in the ${niche} space.`,
          followerCount: '22k',
          matchReason: 'Industry leader',
        },
      ];
    },
  })
  .mutation('generateReply', {
    input: z.object({
      tweetContent: z.string(),
      style: z
        .enum(['Insightful', 'Humorous', 'Value-Add'])
        .default('Insightful'),
    }),
    async resolve({ input }) {
      try {
        const response = await openai.chat.completions.create({
          model: 'grok-beta',
          messages: [
            {
              role: 'system',
              content: `You are a savvy social media user. Generate a short, natural, and engaging reply to the provided tweet. The tone should be ${input.style}. Output only the text of the reply.`,
            },
            {
              role: 'user',
              content: input.tweetContent,
            },
          ],
        });
        return { content: response.choices[0]?.message.content?.trim() || '' };
      } catch (error) {
        return { content: 'Failed to generate reply.' };
      }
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

      const metrics = await ctx.prisma.post.aggregate({
        where: { authorId: ctx.session.user.id, status: 'PUBLISHED' },
        _sum: {
          likes: true,
          retweets: true,
          replies: true,
          impressions: true,
        },
      });

      // Group posts by date for Growth Trend (last 7 days simulation)
      const last7Days = Array.from({ length: 7 }, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - (6 - i));
        return {
          date: d.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
          }),
          followers: 1000 + i * Math.floor(Math.random() * 50), // Mock data
          engagement: Math.floor(Math.random() * 500), // Mock data
        };
      });

      return {
        published,
        drafts,
        scheduled,
        metrics: {
          likes: metrics._sum.likes || 0,
          retweets: metrics._sum.retweets || 0,
          replies: metrics._sum.replies || 0,
          impressions: metrics._sum.impressions || 0,
        },
        growthTrend: last7Days,
      };
    },
  })
  .query('getAnalyticsInsights', {
    async resolve() {
      try {
        const response = await openai.chat.completions.create({
          model: 'grok-beta',
          messages: [
            {
              role: 'system',
              content:
                'You are an expert social media analyst. Give 3 short, actionable insights for improving engagement on Twitter based on general best practices.',
            },
          ],
        });
        return {
          insights:
            response.choices[0]?.message.content?.trim() ||
            'No insights available.',
        };
      } catch (error) {
        return { insights: 'Could not fetch insights at this time.' };
      }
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
