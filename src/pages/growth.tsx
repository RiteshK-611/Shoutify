import { AppLayout } from '../layouts/AppLayout';
import { PageWithLayout } from '../types/NextExtensions';
import { Container } from '../components/atoms/Container';
import { trpc } from '../utils/trpc';
import { useState } from 'react';

const GrowthDashboardPage: PageWithLayout = () => {
  const { data: followSuggestions, isLoading: loadFollows } = trpc.useQuery([
    'post.getFollowSuggestions',
  ]);
  const { data: engagementOpps, isLoading: loadEngagements } = trpc.useQuery([
    'post.getEngagementOpportunities',
  ]);

  // AI Reply state
  const [selectedTweet, setSelectedTweet] = useState<string | null>(null);
  const generateReply = trpc.useMutation(['post.generateReply']);

  const handleGenerateReply = async (tweetContent: string) => {
    setSelectedTweet(tweetContent);
    await generateReply.mutateAsync({ tweetContent, style: 'Insightful' });
  };

  return (
    <div className="pb-12 h-full flex flex-col">
      <Container className="mx-auto mt-8 flex-1">
        <div className="flex items-center gap-3 mb-8">
          <span className="text-4xl">🚀</span>
          <h1 className="text-3xl font-bold text-white tracking-tight">
            AI Growth Dashboard
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Engagement Hunting List */}
          <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 shadow-md">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-gray-200 flex items-center gap-2">
                <span className="text-blue-400 text-lg">💬</span> Engagement
                Hunting
              </h2>
              <span className="text-xs font-medium px-2 py-1 bg-blue-900/50 text-blue-300 rounded border border-blue-500/20">
                LIVE
              </span>
            </div>
            <p className="text-gray-400 text-sm mb-6">
              High-visibility tweets in your niche right now. Replying to these
              will boost your impressions.
            </p>

            <div className="flex flex-col gap-4">
              {loadEngagements ? (
                <p className="text-gray-500 animate-pulse">
                  Scanning Twitter for opportunities...
                </p>
              ) : (
                engagementOpps?.map((opp) => (
                  <div
                    key={opp.id}
                    className="bg-gray-900/50 p-4 rounded border border-gray-700/50 hover:border-gray-600 transition-colors"
                  >
                    <div className="flex justify-between text-sm mb-2">
                      <span className="font-bold text-gray-300">
                        @{opp.author}
                      </span>
                      <span className="text-gray-500">{opp.timeAgo}</span>
                    </div>
                    <p className="text-gray-300 mb-4">{opp.content}</p>

                    {selectedTweet === opp.content &&
                    generateReply.isLoading ? (
                      <div className="mt-4 p-3 bg-purple-900/20 border border-purple-500/30 rounded">
                        <p className="text-purple-300 text-sm animate-pulse">
                          Drafting the perfect reply...
                        </p>
                      </div>
                    ) : selectedTweet === opp.content && generateReply.data ? (
                      <div className="mt-4 p-3 bg-purple-900/20 border border-purple-500/30 rounded">
                        <p className="text-gray-300 text-sm mb-3">
                          &quot;{generateReply.data.content}&quot;
                        </p>
                        <div className="flex gap-2">
                          <button className="text-xs px-3 py-1 bg-purple-600 hover:bg-purple-700 text-white rounded transition-colors">
                            Post Reply
                          </button>
                          <button
                            onClick={() => setSelectedTweet(null)}
                            className="text-xs px-3 py-1 bg-gray-700 hover:bg-gray-600 text-white rounded transition-colors"
                          >
                            Discard
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => handleGenerateReply(opp.content)}
                        className="w-full py-2 bg-gray-800 hover:bg-gray-700 border border-gray-600 text-gray-300 text-sm font-medium rounded flex justify-center items-center gap-2 transition-colors"
                      >
                        <span>✨</span> Draft AI Reply
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Follow Recommendations */}
          <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 shadow-md h-fit">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-gray-200 flex items-center gap-2">
                <span className="text-green-400 text-lg">👥</span> Strategic
                Follows
              </h2>
            </div>
            <p className="text-gray-400 text-sm mb-6">
              Accounts to follow and interact with to build your network effect.
            </p>

            <div className="flex flex-col gap-4">
              {loadFollows ? (
                <p className="text-gray-500 animate-pulse">
                  Analyzing network graph...
                </p>
              ) : (
                followSuggestions?.map((user) => (
                  <div
                    key={user.id}
                    className="flex justify-between items-center bg-gray-900/50 p-4 rounded border border-gray-700/50"
                  >
                    <div className="flex flex-col">
                      <span className="font-bold text-gray-200">
                        @{user.handle}
                      </span>
                      <span className="text-xs text-gray-400 mb-1">
                        {user.bio}
                      </span>
                      <div className="flex gap-3 text-xs">
                        <span className="text-green-400">
                          {user.followerCount} followers
                        </span>
                        <span className="text-gray-500">•</span>
                        <span className="text-purple-400">
                          {user.matchReason}
                        </span>
                      </div>
                    </div>
                    <button className="ml-4 px-4 py-1.5 bg-gray-700 hover:bg-gray-600 text-sm font-medium rounded-full text-white transition-colors whitespace-nowrap">
                      Follow
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
};

GrowthDashboardPage.getLayout = (page) => <AppLayout>{page}</AppLayout>;
export default GrowthDashboardPage;
