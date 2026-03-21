import { AppLayout } from '../layouts/AppLayout';
import { PageWithLayout } from '../types/NextExtensions';
import { Container } from '../components/atoms/Container';
import { trpc } from '../utils/trpc';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts';

const AnalyticsPage: PageWithLayout = () => {
  const { data: stats, isLoading: isLoadingStats } = trpc.useQuery([
    'post.getAnalytics',
  ]);
  const { data: insightsData, isLoading: isLoadingInsights } = trpc.useQuery([
    'post.getAnalyticsInsights',
  ]);

  const engagementData = stats
    ? [
        { name: 'Likes', value: stats.metrics.likes },
        { name: 'Retweets', value: stats.metrics.retweets },
        { name: 'Replies', value: stats.metrics.replies },
        { name: 'Impressions', value: stats.metrics.impressions },
      ]
    : [];

  return (
    <div className="pb-12">
      <Container className="mx-auto mt-8">
        <h1 className="text-3xl font-bold mb-6 text-white">
          Analytics Overview
        </h1>

        {isLoadingStats ? (
          <p className="text-gray-400">Loading analytics...</p>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 flex flex-col items-center justify-center text-center shadow-lg">
                <span className="text-gray-400 text-sm uppercase tracking-wider font-semibold mb-2">
                  Total Published
                </span>
                <span className="text-4xl font-bold text-blue-400">
                  {stats?.published || 0}
                </span>
              </div>
              <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 flex flex-col items-center justify-center text-center shadow-lg">
                <span className="text-gray-400 text-sm uppercase tracking-wider font-semibold mb-2">
                  Scheduled
                </span>
                <span className="text-4xl font-bold text-cyan-400">
                  {stats?.scheduled || 0}
                </span>
              </div>
              <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 flex flex-col items-center justify-center text-center shadow-lg">
                <span className="text-gray-400 text-sm uppercase tracking-wider font-semibold mb-2">
                  Drafts
                </span>
                <span className="text-4xl font-bold text-orange-400">
                  {stats?.drafts || 0}
                </span>
              </div>
              <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 flex flex-col items-center justify-center text-center shadow-lg">
                <span className="text-gray-400 text-sm uppercase tracking-wider font-semibold mb-2">
                  Impressions
                </span>
                <span className="text-4xl font-bold text-purple-400">
                  {stats?.metrics.impressions || 0}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
              <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 shadow-lg">
                <h2 className="text-xl font-semibold mb-4 text-gray-200">
                  Growth Trend (Simulated)
                </h2>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={stats?.growthTrend || []}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                      <XAxis dataKey="date" stroke="#9ca3af" />
                      <YAxis stroke="#9ca3af" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#1f2937',
                          borderColor: '#374151',
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey="followers"
                        stroke="#60a5fa"
                        strokeWidth={2}
                        name="Followers"
                      />
                      <Line
                        type="monotone"
                        dataKey="engagement"
                        stroke="#c084fc"
                        strokeWidth={2}
                        name="Engagement"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 shadow-lg">
                <h2 className="text-xl font-semibold mb-4 text-gray-200">
                  Overall Engagement
                </h2>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={engagementData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                      <XAxis dataKey="name" stroke="#9ca3af" />
                      <YAxis stroke="#9ca3af" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#1f2937',
                          borderColor: '#374151',
                        }}
                      />
                      <Bar
                        dataKey="value"
                        fill="#34d399"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-r from-purple-900/40 to-indigo-900/40 p-6 rounded-lg border border-purple-500/30 shadow-lg">
              <div className="flex items-center gap-3 mb-4">
                <span className="text-2xl">✨</span>
                <h2 className="text-xl font-semibold text-purple-200">
                  AI-Driven Insights
                </h2>
              </div>
              {isLoadingInsights ? (
                <p className="text-purple-300 animate-pulse">
                  Analyzing your engagement data...
                </p>
              ) : (
                <div className="text-gray-300 leading-relaxed whitespace-pre-wrap">
                  {insightsData?.insights}
                </div>
              )}
            </div>
          </>
        )}
      </Container>
    </div>
  );
};

AnalyticsPage.getLayout = (page) => <AppLayout>{page}</AppLayout>;
export default AnalyticsPage;
