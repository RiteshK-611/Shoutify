import { AppLayout } from '../layouts/AppLayout';
import { PageWithLayout } from '../types/NextExtensions';
import { Container } from '../components/atoms/Container';
import { trpc } from '../utils/trpc';
import { useState, useEffect } from 'react';
import { format, addDays, startOfDay, parse } from 'date-fns';
import {
  DragDropContext,
  Droppable,
  Draggable,
  DropResult,
} from '@hello-pangea/dnd';
import { Button } from '../components/atoms/Button';

type ThreadData = {
  threadId: string;
  scheduledAt: Date;
  posts: any[];
};

const QueuePage: PageWithLayout = () => {
  const ctx = trpc.useContext();
  const { data: queue, isLoading } = trpc.useQuery(['post.getQueue']);

  const reschedule = trpc.useMutation(['post.reschedule'], {
    onSuccess: () => {
      ctx.invalidateQueries(['post.getQueue']);
    },
  });

  const [calendarDays, setCalendarDays] = useState<Date[]>([]);
  const [optimisticQueue, setOptimisticQueue] = useState<any[]>([]);

  useEffect(() => {
    const days = Array.from({ length: 14 }).map((_, i) =>
      startOfDay(addDays(new Date(), i)),
    );
    setCalendarDays(days);
  }, []);

  useEffect(() => {
    if (queue) setOptimisticQueue(queue);
  }, [queue]);

  // Group posts by threadId
  const threadsMap = optimisticQueue.reduce((acc, post) => {
    const key = post.threadId || post.id;
    if (!acc[key])
      acc[key] = {
        threadId: key,
        scheduledAt: new Date(post.scheduledAt),
        posts: [],
      };
    acc[key].posts.push(post);
    return acc;
  }, {} as Record<string, ThreadData>);

  const threads = Object.values(threadsMap) as ThreadData[];

  const getThreadsForDate = (date: Date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    return threads
      .filter((t) => format(t.scheduledAt, 'yyyy-MM-dd') === dateStr)
      .sort((a, b) => a.scheduledAt.getTime() - b.scheduledAt.getTime());
  };

  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return;

    const sourceDateStr = result.source.droppableId;
    const destDateStr = result.destination.droppableId;
    const threadId = result.draggableId;

    if (sourceDateStr === destDateStr) return; // Order sorting inside same day not implemented

    const threadToMove = threads.find((t) => t.threadId === threadId);
    if (!threadToMove) return;

    // Keep the same time, but change the date
    const newDate = new Date(destDateStr + 'T00:00:00');
    newDate.setHours(
      threadToMove.scheduledAt.getHours(),
      threadToMove.scheduledAt.getMinutes(),
      0,
      0,
    );

    // Optimistically update the UI
    setOptimisticQueue((prev) =>
      prev.map((p) => {
        if (p.threadId === threadId || p.id === threadId) {
          return { ...p, scheduledAt: newDate };
        }
        return p;
      }),
    );

    reschedule.mutate({ threadId, scheduledAt: newDate });
  };

  const handleTimeChange = (
    threadId: string,
    originalDate: Date,
    timeStr: string,
  ) => {
    if (!timeStr || !timeStr.includes(':')) return;
    const parts = timeStr.split(':');
    const hours = parseInt(parts[0] || '0', 10);
    const minutes = parseInt(parts[1] || '0', 10);

    const newDate = new Date(originalDate);
    newDate.setHours(hours, minutes, 0, 0);

    setOptimisticQueue((prev) =>
      prev.map((p) => {
        if (p.threadId === threadId || p.id === threadId) {
          return { ...p, scheduledAt: newDate };
        }
        return p;
      }),
    );

    reschedule.mutate({ threadId, scheduledAt: newDate });
  };

  return (
    <div className="pb-12 h-full flex flex-col">
      <Container className="mx-auto mt-8 xl:w-3/4 flex-1">
        <h1 className="text-3xl font-bold mb-6 text-white overflow-hidden">
          Upcoming Calendar
        </h1>

        <div className="bg-gray-800 p-8 rounded-lg mb-8 shadow-md border border-gray-700 min-h-[600px]">
          {isLoading ? (
            <p className="text-gray-400">Loading calendar...</p>
          ) : (
            <DragDropContext onDragEnd={handleDragEnd}>
              <div className="flex flex-col gap-8">
                {calendarDays.map((day) => {
                  const dayStr = format(day, 'yyyy-MM-dd');
                  const dayThreads = getThreadsForDate(day);
                  const isToday = dayStr === format(new Date(), 'yyyy-MM-dd');

                  // Display the day header
                  // According to request format: 22-02-2026
                  const displayDate = format(day, 'dd-MM-yyyy');

                  return (
                    <div key={dayStr} className="flex flex-col">
                      <div
                        className={`text-xl font-bold mb-4 ${
                          isToday ? 'text-blue-400' : 'text-gray-200'
                        }`}
                      >
                        {displayDate}
                        {isToday && (
                          <span className="ml-3 text-sm font-normal text-blue-500/80 uppercase tracking-widest">
                            (Today)
                          </span>
                        )}
                      </div>

                      <Droppable droppableId={dayStr}>
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.droppableProps}
                            className={`flex flex-col gap-3 min-h-[50px] rounded-lg transition-colors p-2 -mx-2 ${
                              snapshot.isDraggingOver
                                ? 'bg-gray-700/30 border border-dashed border-gray-600'
                                : ''
                            }`}
                          >
                            {dayThreads.length === 0 &&
                              !snapshot.isDraggingOver && (
                                <div className="text-gray-500 text-sm italic pl-4">
                                  No posts scheduled
                                </div>
                              )}

                            {dayThreads.map((thread, index) => (
                              <Draggable
                                key={thread.threadId}
                                draggableId={thread.threadId}
                                index={index}
                              >
                                {(provided, snapshot) => (
                                  <div
                                    ref={provided.innerRef}
                                    {...provided.draggableProps}
                                    {...provided.dragHandleProps}
                                    className={`flex items-center group rounded-lg px-4 py-3 transition-all ${
                                      snapshot.isDragging
                                        ? 'bg-blue-900/30 border border-blue-500 shadow-2xl relative z-50'
                                        : 'bg-gray-900 border border-gray-800 hover:border-blue-500/50 hover:bg-gray-800'
                                    }`}
                                  >
                                    {/* Drag Handle Icon */}
                                    <div className="mr-3 opacity-20 group-hover:opacity-50 transition-opacity cursor-grab shrink-0">
                                      <svg
                                        className="w-5 h-5 text-gray-400"
                                        fill="currentColor"
                                        viewBox="0 0 20 20"
                                      >
                                        <path
                                          fillRule="evenodd"
                                          d="M3 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z"
                                          clipRule="evenodd"
                                        ></path>
                                      </svg>
                                    </div>

                                    {/* Time Column */}
                                    <div className="shrink-0 mr-4 bg-white text-black px-2 py-0.5 rounded flex items-center">
                                      <input
                                        type="time"
                                        style={{ colorScheme: 'dark' }}
                                        value={format(
                                          thread.scheduledAt,
                                          'HH:mm',
                                        )}
                                        onChange={(e) =>
                                          handleTimeChange(
                                            thread.threadId,
                                            thread.scheduledAt,
                                            e.target.value,
                                          )
                                        }
                                        className="bg-transparent p-1.5 rounded-md font-medium text-sm focus:outline-none cursor-pointer w-[90px]"
                                      />
                                    </div>

                                    {/* Content Column */}
                                    <div className="flex-1 min-w-0 pr-4">
                                      <p className="text-gray-200 text-sm truncate">
                                        {thread.posts[0].content}
                                        {thread.posts.length > 1 && (
                                          <span className="text-gray-500 ml-1">
                                            ...
                                          </span>
                                        )}
                                      </p>
                                    </div>

                                    {/* Pill Column */}
                                    <div className="shrink-0 mr-4">
                                      <span className="text-xs px-3 py-1 rounded-full font-medium bg-blue-900/40 text-blue-400 border border-blue-800/50">
                                        {thread.posts.length > 1
                                          ? `thread (${thread.posts.length} msgs)`
                                          : 'post'}
                                      </span>
                                    </div>

                                    {/* Actions Column */}
                                    <div className="shrink-0 flex items-center">
                                      <a
                                        href={`/app?edit=${thread.threadId}`}
                                        className="text-sm text-gray-300 hover:text-white bg-gray-700 hover:bg-gray-600 px-3 py-1.5 rounded-md cursor-pointer transition-colors shadow-sm inline-flex items-center gap-2 border border-gray-600"
                                      >
                                        <svg
                                          className="w-4 h-4"
                                          fill="none"
                                          stroke="currentColor"
                                          viewBox="0 0 24 24"
                                        >
                                          <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth="2"
                                            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                                          ></path>
                                        </svg>
                                        Edit
                                      </a>
                                    </div>
                                  </div>
                                )}
                              </Draggable>
                            ))}
                            {provided.placeholder}
                          </div>
                        )}
                      </Droppable>
                    </div>
                  );
                })}
              </div>
            </DragDropContext>
          )}
        </div>
      </Container>
    </div>
  );
};
QueuePage.getLayout = (page) => <AppLayout>{page}</AppLayout>;
export default QueuePage;
