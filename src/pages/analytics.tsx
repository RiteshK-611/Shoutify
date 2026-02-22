import { AppLayout } from '../layouts/AppLayout';
import { PageWithLayout } from '../types/NextExtensions';
import { Container } from '../components/atoms/Container';
import { trpc } from '../utils/trpc';

const AnalyticsPage: PageWithLayout = () => {
  const { data: stats, isLoading } = trpc.useQuery(['post.getAnalytics']);

  return (
    <div className="pb-12">
      <Container className="mx-auto mt-8">
        <h1 className="text-3xl font-bold mb-6 text-white">
          Analytics Overview
        </h1>

        {isLoading ? (
          <p className="text-gray-400">Loading analytics...</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 flex flex-col items-center justify-center text-center shadow-lg">
              <span className="text-gray-400 text-sm uppercase tracking-wider font-semibold mb-2">
                Total Published
              </span>
              <span className="text-5xl font-bold text-blue-400">
                {stats?.published || 0}
              </span>
            </div>

            <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 flex flex-col items-center justify-center text-center shadow-lg">
              <span className="text-gray-400 text-sm uppercase tracking-wider font-semibold mb-2">
                Scheduled Queue
              </span>
              <span className="text-5xl font-bold text-cyan-400">
                {stats?.scheduled || 0}
              </span>
            </div>

            <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 flex flex-col items-center justify-center text-center shadow-lg">
              <span className="text-gray-400 text-sm uppercase tracking-wider font-semibold mb-2">
                Saved Drafts
              </span>
              <span className="text-5xl font-bold text-orange-400">
                {stats?.drafts || 0}
              </span>
            </div>
          </div>
        )}
      </Container>
    </div>
  );
};
AnalyticsPage.getLayout = (page) => <AppLayout>{page}</AppLayout>;
export default AnalyticsPage;
