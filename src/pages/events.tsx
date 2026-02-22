import { AppLayout } from '../layouts/AppLayout';
import { PageWithLayout } from '../types/NextExtensions';
import { Container } from '../components/atoms/Container';
import { Button } from '../components/atoms/Button';
import { trpc } from '../utils/trpc';
import { useState } from 'react';

const EventsPage: PageWithLayout = () => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');

  const ctx = trpc.useContext();
  const { data: events, isLoading } = trpc.useQuery(['event.getAll']);
  const createEvent = trpc.useMutation(['event.create'], {
    onSuccess: () => {
      setTitle('');
      setDescription('');
      setDate('');
      ctx.invalidateQueries(['event.getAll']);
    },
  });

  const handleCreate = () => {
    if (title && date) {
      createEvent.mutate({ title, description, date: new Date(date) });
    }
  };

  return (
    <div className="pb-12">
      <Container className="mx-auto mt-8">
        <h1 className="text-3xl font-bold mb-6 text-white">Events</h1>

        <div className="bg-gray-800 p-6 rounded-lg mb-8 shadow-md border border-gray-700">
          <h2 className="text-xl font-semibold mb-4 text-gray-200">
            Create New Event
          </h2>
          <div className="space-y-4">
            <input
              type="text"
              placeholder="Event Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-gray-900 border border-gray-700 rounded-md p-3 text-white focus:outline-none focus:border-blue-500"
            />
            <textarea
              placeholder="Description (Optional)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-gray-900 border border-gray-700 rounded-md p-3 text-white h-24 focus:outline-none focus:border-blue-500 resize-none"
            />
            <input
              type="datetime-local"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full bg-gray-900 border border-gray-700 rounded-md p-3 text-gray-300 focus:outline-none focus:border-blue-500"
            />
            <Button
              title="Create Event"
              variant="primary"
              onClick={handleCreate}
              disabled={!title || !date || createEvent.isLoading}
            >
              {createEvent.isLoading ? 'Creating...' : 'Create Event'}
            </Button>
          </div>
        </div>

        <h2 className="text-2xl font-bold mb-4 text-white">Upcoming Events</h2>
        {isLoading ? (
          <p className="text-gray-400">Loading events...</p>
        ) : events?.length === 0 ? (
          <p className="text-gray-500 italic">
            No upcoming events. Create one above!
          </p>
        ) : (
          <div className="space-y-4">
            {events?.map((event: any) => (
              <div
                key={event.id}
                className="bg-gray-800 p-5 rounded-lg border border-gray-700 hover:border-gray-600 transition-colors"
              >
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-xl font-semibold text-blue-400">
                    {event.title}
                  </h3>
                  <span className="text-sm text-gray-400 bg-gray-900 px-3 py-1 rounded-full border border-gray-700">
                    {new Date(event.date).toLocaleString()}
                  </span>
                </div>
                {event.description && (
                  <p className="text-gray-300 mb-4">{event.description}</p>
                )}
                <p className="text-sm text-gray-500 mt-2">
                  Organized by{' '}
                  <span className="text-gray-300">
                    {event.author?.name || 'Unknown'}
                  </span>
                </p>
              </div>
            ))}
          </div>
        )}
      </Container>
    </div>
  );
};
EventsPage.getLayout = (page) => <AppLayout>{page}</AppLayout>;
export default EventsPage;
