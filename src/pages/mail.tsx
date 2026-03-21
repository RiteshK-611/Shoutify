import { AppLayout } from '../layouts/AppLayout';
import { PageWithLayout } from '../types/NextExtensions';
import { Container } from '../components/atoms/Container';
import { Button } from '../components/atoms/Button';
import { trpc } from '../utils/trpc';
import { useState } from 'react';
import * as Avatar from '@radix-ui/react-avatar';

const MailPage: PageWithLayout = () => {
  const [content, setContent] = useState('');
  const [recipientId, setRecipientId] = useState('');

  const ctx = trpc.useContext();
  const { data: users } = trpc.useQuery(['message.getUsers']);
  const { data: inbox, isLoading } = trpc.useQuery(['message.getInbox']);

  const sendMessage = trpc.useMutation(['message.send'], {
    onSuccess: () => {
      setContent('');
      setRecipientId('');
      ctx.invalidateQueries(['message.getInbox']);
    },
  });

  const handleSend = () => {
    if (content && recipientId) {
      sendMessage.mutate({ content, recipientId });
    }
  };

  return (
    <div className="pb-12">
      <Container className="mx-auto mt-8">
        <h1 className="text-3xl font-bold mb-6 text-white">Messages</h1>

        <div className="bg-gray-800 p-6 rounded-lg mb-8 shadow-md border border-gray-700">
          <h2 className="text-xl font-semibold mb-4 text-gray-200">
            Compose Message
          </h2>
          <div className="space-y-4">
            <select
              value={recipientId}
              onChange={(e) => setRecipientId(e.target.value)}
              className="w-full bg-gray-900 border border-gray-700 rounded-md p-3 text-white focus:outline-none focus:border-blue-500"
            >
              <option value="" disabled>
                Select Recipient
              </option>
              {users?.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name || 'Unknown User'}
                </option>
              ))}
            </select>
            <textarea
              placeholder="Write a message..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full bg-gray-900 border border-gray-700 rounded-md p-3 text-white h-24 focus:outline-none focus:border-blue-500 resize-none"
            />
            <Button
              title="Send Message"
              variant="primary"
              onClick={handleSend}
              disabled={!content || !recipientId || sendMessage.isLoading}
            >
              {sendMessage.isLoading ? 'Sending...' : 'Send'}
            </Button>
          </div>
        </div>

        <h2 className="text-2xl font-bold mb-4 text-white">Inbox</h2>
        {isLoading ? (
          <p className="text-gray-400">Loading messages...</p>
        ) : inbox?.length === 0 ? (
          <p className="text-gray-500 italic">Your inbox is empty.</p>
        ) : (
          <div className="space-y-4">
            {inbox?.map((msg) => (
              <div
                key={msg.id}
                className="bg-gray-800 p-5 rounded-lg border border-gray-700 flex items-start gap-4 hover:bg-gray-750 transition-colors"
              >
                <Avatar.Avatar className="rounded-full inline-flex aspect-square w-12 h-12 flex-shrink-0">
                  <Avatar.AvatarImage
                    className="rounded-full object-cover"
                    src={
                      msg.sender?.image ||
                      'https://images.unsplash.com/photo-1492633423870-43d1cd2775eb?&w=128&h=128&dpr=2&q=80'
                    }
                    alt={msg.sender?.name || 'User'}
                  />
                  <Avatar.AvatarFallback
                    delayMs={600}
                    className="bg-gray-700 text-white rounded-full flex items-center justify-center w-full h-full"
                  >
                    {msg.sender?.name
                      ? msg.sender.name.substring(0, 2).toUpperCase()
                      : 'U'}
                  </Avatar.AvatarFallback>
                </Avatar.Avatar>
                <div className="flex-1">
                  <div className="flex justify-between items-baseline mb-1">
                    <h3 className="text-lg font-semibold text-gray-200">
                      {msg.sender?.name || 'Unknown User'}
                    </h3>
                    <span className="text-xs text-gray-400">
                      {new Date(msg.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-gray-300">{msg.content}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </Container>
    </div>
  );
};
MailPage.getLayout = (page) => <AppLayout>{page}</AppLayout>;
export default MailPage;
