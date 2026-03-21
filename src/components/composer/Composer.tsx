import React, { useEffect } from 'react';
import { Button } from '../atoms/Button';
import { Card } from '../atoms/Card';
import { DateTime } from '../atoms/DateTime';
import { Icon } from '../atoms/Icon';
import { getQuote } from './inspirationalQuotes';
import { trpc } from '../../utils/trpc';
import { format } from 'date-fns';

export type ComposerProps = {
  className?: string;
  editThreadId?: string; // If present, we'd fetch this thread and prefill
};

export const Composer: React.FC<ComposerProps> = ({ editThreadId }) => {
  const [messages, setMessages] = React.useState<string[]>(['']);
  const [quote, setQuote] = React.useState('');
  const [scheduledTime, setScheduledTime] = React.useState('');

  // AI Assistant State
  const [showAI, setShowAI] = React.useState(false);
  const [aiTone, setAiTone] = React.useState('Professional');
  const [aiLanguage, setAiLanguage] = React.useState('English');

  useEffect(() => {
    const quote = getQuote();
    setQuote(`${quote.quote} - ${quote.author}`);
    setScheduledTime(format(new Date(), "yyyy-MM-dd'T'HH:mm"));
  }, []);

  const ctx = trpc.useContext();

  trpc.useQuery(['post.getThread', { threadId: editThreadId as string }], {
    enabled: !!editThreadId,
    onSuccess: (data) => {
      if (data && data.length > 0) {
        setMessages(data.map((d: any) => d.content));
        if (data[0] && data[0].scheduledAt) {
          setScheduledTime(
            format(new Date(data[0].scheduledAt), "yyyy-MM-dd'T'HH:mm"),
          );
        }
      }
    },
  });

  const onSuccessCallback = () => {
    setMessages(['']);
    setScheduledTime(format(new Date(), "yyyy-MM-dd'T'HH:mm"));
    ctx.invalidateQueries(['post.getDrafts']);
    ctx.invalidateQueries(['post.getQueue']);
    ctx.invalidateQueries(['post.getAnalytics']);
    ctx.invalidateQueries(['post.getPublished']);
  };

  const createPost = trpc.useMutation(['post.create'], {
    onSuccess: onSuccessCallback,
  });
  const updateThread = trpc.useMutation(['post.updateThread'], {
    onSuccess: onSuccessCallback,
  });

  const generateContent = trpc.useMutation(['post.generateContent'], {
    onSuccess: (data) => {
      const newMessages = [...messages];
      newMessages[0] = data.content; // Replace the first message with AI generated content
      setMessages(newMessages);
      setShowAI(false);
    },
  });

  const { refetch: fetchOptimalTime, isFetching: isFetchingTime } =
    trpc.useQuery(['post.getOptimalScheduleTime'], {
      enabled: false,
      onSuccess: (data) => {
        if (data.scheduledAt) {
          setScheduledTime(
            format(new Date(data.scheduledAt), "yyyy-MM-dd'T'HH:mm"),
          );
        }
      },
    });

  const { data: dailyPlan, isLoading: isLoadingPlan } = trpc.useQuery([
    'post.getDailyPostPlan',
  ]);

  const handleGenerateAI = () => {
    // Treat the first message box as the prompt for the AI
    if (messages[0]) {
      generateContent.mutate({
        prompt: messages[0],
        tone: aiTone,
        language: aiLanguage,
      });
    }
  };

  const getValidMessages = () =>
    messages.filter((m) => m && m.trim().length > 0 && m.length <= 280);
  const isValid =
    getValidMessages().length === messages.length &&
    messages.length > 0 &&
    (messages[0]?.length ?? 0) > 0;

  const submitAction = (status: 'DRAFT' | 'PUBLISHED' | 'SCHEDULED') => {
    const scheduledAt =
      status === 'SCHEDULED' ? new Date(scheduledTime) : undefined;
    if (editThreadId) {
      updateThread.mutate({
        threadId: editThreadId,
        contents: messages,
        status,
        scheduledAt,
      });
    } else {
      createPost.mutate({ contents: messages, status, scheduledAt });
    }
  };

  const handlePost = () => {
    if (isValid) submitAction('PUBLISHED');
  };

  const handleDraft = () => {
    if (isValid) submitAction('DRAFT');
  };

  const handleSchedule = () => {
    if (isValid && scheduledTime) submitAction('SCHEDULED');
  };

  const handleMessageChange = (index: number, value: string) => {
    const newMessages = [...messages];
    newMessages[index] = value;
    setMessages(newMessages);
  };

  const addMessageToThread = () => {
    setMessages([...messages, '']);
  };

  const removeMessageFromThread = (index: number) => {
    if (messages.length > 1) {
      const newMessages = messages.filter((_, i) => i !== index);
      setMessages(newMessages);
    }
  };

  const getPostCountComponent = (text: string) => {
    const charsLeft = 280 - text.length;
    let colors = charsLeft < 18 ? 'text-orange-500' : 'text-gray-500';
    if (charsLeft < 0) colors = 'text-red-500';
    return <span className={`text-xs ${colors}`}>{charsLeft}</span>;
  };

  const renderLivePreview = () => (
    <div className="flex flex-col gap-4 w-full bg-gray-900/50 p-6 rounded-xl border border-gray-700/50">
      <h3 className="text-gray-400 font-medium mb-2 uppercase tracking-wider text-sm">
        Live Preview
      </h3>
      {messages.map((msg, i) => (
        <div key={i} className="relative">
          {i > 0 && (
            <div className="absolute -top-4 left-6 w-0.5 h-4 bg-gray-600" />
          )}
          <Card className="flex flex-col bg-gray-800 p-4 border border-gray-700 rounded-lg shadow-lg">
            <div className="flex items-center space-x-3 mb-2">
              <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold">
                You
              </div>
              <div>
                <p className="font-semibold text-gray-200">
                  Test User{' '}
                  <span className="text-gray-500 font-normal text-sm">
                    @testuser
                  </span>
                </p>
              </div>
            </div>
            <p className="text-gray-300 whitespace-pre-wrap ml-12">
              {msg || <span className="italic text-gray-500">Writing...</span>}
            </p>
          </Card>
        </div>
      ))}
    </div>
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 w-full relative">
      <div className="flex flex-col gap-4 w-full">
        <div className="flex justify-between items-end mb-2">
          <h2 className="text-3xl font-bold">
            Create {messages.length > 1 ? 'Thread' : 'Post'}
          </h2>
          <Button
            variant="secondary"
            title="Toggle AI Assistant"
            ariaLabel="Toggle AI Assistant"
            onClick={() => setShowAI(!showAI)}
            className="flex items-center gap-2 bg-purple-600/20 text-purple-400 hover:bg-purple-600/30 border border-purple-500/30"
          >
            <span className="text-lg">✨</span> AI Assistant
          </Button>
        </div>

        {showAI && (
          <Card className="bg-purple-900/20 border border-purple-500/30 p-4 mb-2">
            <div className="flex flex-col gap-3">
              <h3 className="text-purple-300 font-medium text-sm">
                AI Content Generator
              </h3>
              <p className="text-xs text-gray-400 mb-1">
                Type a topic or draft in the first box below, configure options,
                and click Generate.
              </p>
              <div className="flex gap-4">
                <div className="flex flex-col w-1/2">
                  <label className="text-xs text-gray-400 mb-1">Tone</label>
                  <select
                    value={aiTone}
                    onChange={(e) => setAiTone(e.target.value)}
                    className="bg-gray-800 border border-gray-700 text-sm rounded p-2 text-gray-200 focus:outline-none focus:border-purple-500"
                  >
                    <option>Professional</option>
                    <option>Casual</option>
                    <option>Humorous</option>
                    <option>Bold</option>
                    <option>Empathetic</option>
                  </select>
                </div>
                <div className="flex flex-col w-1/2">
                  <label className="text-xs text-gray-400 mb-1">Language</label>
                  <select
                    value={aiLanguage}
                    onChange={(e) => setAiLanguage(e.target.value)}
                    className="bg-gray-800 border border-gray-700 text-sm rounded p-2 text-gray-200 focus:outline-none focus:border-purple-500"
                  >
                    <option>English</option>
                    <option>Spanish</option>
                    <option>French</option>
                    <option>German</option>
                    <option>Japanese</option>
                  </select>
                </div>
              </div>
              <Button
                title="Generate Tweet"
                className="bg-purple-600 hover:bg-purple-700 text-white mt-2 w-full justify-center"
                onClick={handleGenerateAI}
                disabled={generateContent.isLoading || !messages[0]}
              >
                {generateContent.isLoading ? 'Generating...' : 'Generate Tweet'}
              </Button>
            </div>
          </Card>
        )}

        {messages.map((msg, index) => (
          <div key={index} className="relative">
            {index > 0 && (
              <div className="absolute -top-4 left-8 w-0.5 h-4 bg-gray-700" />
            )}
            <Card className="flex-col justify-center items-center bg-gray-800 py-2">
              <div className="w-full relative">
                {messages.length > 1 && (
                  <button
                    onClick={() => removeMessageFromThread(index)}
                    className="absolute top-2 right-2 text-gray-500 hover:text-red-400"
                  >
                    ✕
                  </button>
                )}
                <textarea
                  className="w-full h-32 bg-gray-900 rounded-md p-4 pb-6 text-sm text-gray-200 focus:outline-none focus:ring-1 focus:ring-blue-500 resize-none"
                  placeholder={
                    index === 0 ? quote : 'Add another post to the thread...'
                  }
                  value={msg}
                  onChange={(event) =>
                    handleMessageChange(index, event.target.value)
                  }
                />
                <div className="flex justify-end absolute bottom-2 right-4">
                  {getPostCountComponent(msg)}
                </div>
              </div>
            </Card>
          </div>
        ))}

        <div className="flex justify-center items-center rounded-md bg-transparent p-2">
          <Button
            variant="secondary"
            title="Add to thread"
            ariaLabel="Add to thread"
            className="text-blue-400 hover:text-blue-300 cursor-pointer bg-gray-800 hover:bg-gray-700 w-full"
            onClick={addMessageToThread}
          >
            + Add to Thread
          </Button>
        </div>

        <Card className="flex flex-row w-full bg-gray-800 mt-2 p-2 shadow-xl border border-gray-700">
          <div className="bg-gray-900 w-full flex rounded-md mr-2">
            <div className="flex flex-1 p-2 items-center gap-2">
              <Button
                px={2}
                ariaLabel="emoji"
                title="emoji"
                className="hover:bg-gray-800"
              >
                <Icon icon="EMOTION" p={1} />
              </Button>
              <div className="ml-auto flex flex-col items-end gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fetchOptimalTime()}
                    disabled={isFetchingTime}
                    className="text-xs bg-indigo-500/20 text-indigo-300 hover:bg-indigo-500/30 border border-indigo-500/30 px-2 py-1.5 rounded disabled:opacity-50 transition-colors"
                    title="Auto-fill best time to post"
                  >
                    {isFetchingTime ? '...' : '⚡ Smart Time'}
                  </button>
                  <input
                    type="datetime-local"
                    value={scheduledTime}
                    onChange={(e) => setScheduledTime(e.target.value)}
                    className="bg-gray-800 border border-gray-700 rounded p-1.5 text-sm text-gray-300 focus:outline-none focus:border-blue-500"
                    title="Schedule time"
                  />
                </div>
                {dailyPlan && dailyPlan.length > 0 && (
                  <div className="flex gap-2 text-xs">
                    <span className="text-gray-500 pt-1">Daily Plan:</span>
                    {dailyPlan.map((time: Date, idx: number) => (
                      <button
                        key={idx}
                        onClick={() =>
                          setScheduledTime(
                            format(new Date(time), "yyyy-MM-dd'T'HH:mm"),
                          )
                        }
                        className="bg-purple-900/30 text-purple-300 hover:bg-purple-600/50 border border-purple-500/30 px-2 py-1 rounded"
                      >
                        {format(new Date(time), 'h:mm a')}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
          <div className="flex gap-2 items-center">
            <Button
              ariaLabel="Save draft"
              title="Save draft"
              variant="secondary"
              onClick={handleDraft}
              className="whitespace-nowrap bg-gray-700 hover:bg-gray-600 text-gray-200"
              disabled={
                createPost.isLoading || updateThread.isLoading || !isValid
              }
            >
              Draft
            </Button>
            <Button
              ariaLabel={editThreadId ? 'Update Schedule' : 'Schedule'}
              title="Schedule post"
              onClick={handleSchedule}
              className={`whitespace-nowrap ${
                messages.length > 1
                  ? 'bg-indigo-600 hover:bg-indigo-700'
                  : 'bg-blue-600 hover:bg-blue-700'
              } text-white font-medium shadow-md`}
              disabled={
                createPost.isLoading ||
                updateThread.isLoading ||
                !isValid ||
                !scheduledTime
              }
            >
              {editThreadId ? 'Update Schedule' : 'Schedule'}
            </Button>
            <Button
              ariaLabel={editThreadId ? 'Update & Post Now' : 'Post Now'}
              title="Publish immediately"
              onClick={handlePost}
              className="whitespace-nowrap bg-green-600 hover:bg-green-700 text-white font-medium shadow-md"
              disabled={
                createPost.isLoading || updateThread.isLoading || !isValid
              }
            >
              {editThreadId ? 'Update Now' : 'Post'}
            </Button>
          </div>
        </Card>
      </div>

      {/* Right Column: Live Preview */}
      <div className="hidden lg:block">{renderLivePreview()}</div>
    </div>
  );
};
