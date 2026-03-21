import { AppLayout } from '../layouts/AppLayout';
import { PageWithLayout } from '../types/NextExtensions';
import { Container } from '../components/atoms/Container';
import { trpc } from '../utils/trpc';

const DraftsPage: PageWithLayout = () => {
  const { data: drafts, isLoading } = trpc.useQuery(['post.getDrafts']);

  return (
    <div className="pb-12">
      <Container className="mx-auto mt-8">
        <h1 className="text-3xl font-bold mb-6 text-white">Saved Drafts</h1>

        <div className="bg-gray-800 p-6 rounded-lg mb-8 shadow-md border border-gray-700">
          <p className="text-gray-300 mb-4">
            These posts are saved as drafts and wait for your final review
            before publishing.
          </p>

          {isLoading ? (
            <p className="text-gray-400">Loading drafts...</p>
          ) : drafts?.length === 0 ? (
            <p className="text-gray-500 italic">You have no saved drafts.</p>
          ) : (
            <div className="space-y-6">
              {Object.entries(
                drafts?.reduce((acc: any, post: any) => {
                  const key = post.threadId || post.id;
                  acc[key] = acc[key] || [];
                  acc[key].push(post);
                  return acc;
                }, {}) || {},
              ).map(([threadId, threadPosts]: [string, any]) => (
                <div
                  key={threadId}
                  className="bg-gray-900 p-5 rounded-lg border border-gray-700 hover:border-gray-500 transition-colors relative"
                >
                  <div className="flex justify-between items-start mb-3">
                    <span className="text-xs text-gray-400">
                      Last edited:{' '}
                      {new Date(threadPosts[0].createdAt).toLocaleDateString()}
                      {threadPosts.length > 1 &&
                        ` • ${threadPosts.length} posts`}
                    </span>
                    <div className="flex items-center gap-2">
                      <a
                        href={`/app?edit=${threadId}`}
                        className="text-xs text-gray-300 hover:text-white bg-gray-700 hover:bg-gray-600 px-2 py-1 rounded cursor-pointer transition-colors shadow-sm inline-flex items-center gap-2 border border-gray-600"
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
                      <span className="text-xs font-semibold text-orange-400 bg-orange-900/30 px-2 py-1 rounded border border-orange-800/50 uppercase">
                        Draft
                      </span>
                    </div>
                  </div>
                  <div className="space-y-4">
                    {threadPosts.map((post: any, index: number) => (
                      <div key={post.id} className="relative">
                        {index > 0 && (
                          <div className="absolute -top-4 left-6 w-0.5 h-4 bg-gray-600" />
                        )}
                        <div className="bg-gray-800 p-3 rounded border border-gray-700">
                          <p className="text-gray-200 whitespace-pre-wrap">
                            {post.content}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </Container>
    </div>
  );
};
DraftsPage.getLayout = (page) => <AppLayout>{page}</AppLayout>;
export default DraftsPage;
