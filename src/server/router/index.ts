// src/server/router/index.ts
import { createRouter } from './context';
import superjson from 'superjson';

import { exampleRouter } from './example';
import { protectedExampleRouter } from './protected-example-router';
import { postRouter } from './post';
import { eventRouter } from './event';
import { messageRouter } from './message';

import { userRouter } from './user';

export const appRouter = createRouter()
  .transformer(superjson)
  .merge('example.', exampleRouter)
  .merge('auth.', protectedExampleRouter)
  .merge('post.', postRouter)
  .merge('event.', eventRouter)
  .merge('message.', messageRouter)
  .merge('user.', userRouter);

// export type definition of API
export type AppRouter = typeof appRouter;
