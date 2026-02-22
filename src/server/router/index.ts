// src/server/router/index.ts
import { createRouter } from './context';
import superjson from 'superjson';

import { exampleRouter } from './example';
import { protectedExampleRouter } from './protected-example-router';
import { postRouter } from './post';
import { eventRouter } from './event';
import { messageRouter } from './message';

export const appRouter = createRouter()
  .transformer(superjson)
  .merge('example.', exampleRouter)
  .merge('auth.', protectedExampleRouter)
  .merge('post.', postRouter)
  .merge('event.', eventRouter)
  .merge('message.', messageRouter);

// export type definition of API
export type AppRouter = typeof appRouter;
