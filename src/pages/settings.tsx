import { AppLayout } from '../layouts/AppLayout';
import { PageWithLayout } from '../types/NextExtensions';
import { Container } from '../components/atoms/Container';
import { useSession } from 'next-auth/react';
import { trpc } from '../utils/trpc';
import { useState, useEffect } from 'react';

const SettingsPage: PageWithLayout = () => {
  const { data: session } = useSession();

  const ctx = trpc.useContext();
  const { data: settings } = trpc.useQuery(['user.getSettings']);
  const updateSettings = trpc.useMutation(['user.updateSettings'], {
    onSuccess: () => {
      ctx.invalidateQueries(['user.getSettings']);
    },
  });

  const [niche, setNiche] = useState('');
  const [targetAudience, setTargetAudience] = useState('');
  const [dailyPostCount, setDailyPostCount] = useState(3);
  const [autoRepostEnabled, setAutoRepostEnabled] = useState(false);

  useEffect(() => {
    if (settings) {
      setNiche(settings.niche || '');
      setTargetAudience(settings.targetAudience || '');
      setDailyPostCount(settings.dailyPostCount || 3);
      setAutoRepostEnabled(settings.autoRepostEnabled || false);
    }
  }, [settings]);

  const handleSave = () => {
    updateSettings.mutate({
      niche,
      targetAudience,
      dailyPostCount,
      autoRepostEnabled,
    });
  };

  return (
    <div className="pb-12 h-full flex flex-col">
      <Container className="mx-auto mt-8 xl:w-3/4 flex-1">
        <h1 className="text-3xl font-bold mb-6 text-white overflow-hidden">
          Settings
        </h1>

        <div className="bg-gray-800 p-8 rounded-lg mb-8 shadow-md border border-gray-700">
          <div className="flex flex-col gap-8">
            {/* Account Details Section */}
            <div className="border-b border-gray-700 pb-8">
              <h2 className="text-xl font-semibold text-gray-200 mb-4">
                Account Information
              </h2>
              <div className="flex items-center gap-6">
                {session?.user?.image ? (
                  <img
                    src={session.user.image}
                    alt="Profile"
                    className="w-20 h-20 rounded-full border-2 border-gray-600"
                  />
                ) : (
                  <div className="w-20 h-20 rounded-full bg-gray-700 border-2 border-gray-600 flex items-center justify-center text-3xl font-bold text-gray-400">
                    {session?.user?.name?.charAt(0) || '?'}
                  </div>
                )}

                <div className="text-gray-300 flex flex-col gap-2">
                  <p>
                    <span className="text-gray-500 font-medium w-20 inline-block">
                      Name:
                    </span>{' '}
                    {session?.user?.name || 'Loading...'}
                  </p>
                  <p>
                    <span className="text-gray-500 font-medium w-20 inline-block">
                      Email:
                    </span>{' '}
                    {session?.user?.email || 'Loading...'}
                  </p>
                </div>
              </div>
            </div>

            {/* Integration Settings (Placeholder) */}
            <div className="border-b border-gray-700 pb-8">
              <h2 className="text-xl font-semibold text-gray-200 mb-4">
                Connected Accounts
              </h2>
              <div className="bg-gray-900/50 p-6 rounded-lg border border-gray-700/50 flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-500 rounded flex items-center justify-center text-white font-bold">
                      T
                    </div>
                    <div>
                      <p className="font-semibold text-gray-200">Twitter / X</p>
                      <p className="text-xs text-gray-400">
                        Connected as @testuser
                      </p>
                    </div>
                  </div>
                  <button className="px-4 py-1.5 bg-gray-700 hover:bg-gray-600 text-sm font-medium rounded text-gray-300 transition-colors">
                    Disconnect
                  </button>
                </div>
              </div>
            </div>

            {/* AI Growth Preferences */}
            <div>
              <h2 className="text-xl font-semibold text-gray-200 mb-4 flex items-center gap-2">
                <span>🤖</span> AI Growth Preferences
              </h2>
              <div className="bg-gradient-to-br from-gray-900/80 to-purple-900/30 p-6 rounded-lg border border-purple-500/30 flex flex-col gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">
                    Your Niche
                  </label>
                  <p className="text-xs text-gray-500 mb-2">
                    Used by the AI to generate tailored content and find
                    engagement opportunities.
                  </p>
                  <input
                    type="text"
                    value={niche}
                    onChange={(e) => setNiche(e.target.value)}
                    placeholder="e.g. Web Development, AI, Sci-Fi"
                    className="w-full bg-gray-800 text-white rounded border border-gray-600 px-3 py-2 focus:border-purple-500 focus:outline-none placeholder-gray-600"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">
                    Target Audience
                  </label>
                  <p className="text-xs text-gray-500 mb-2">
                    Who are you trying to reach? Used to set the tone and
                    complexity of generated content.
                  </p>
                  <input
                    type="text"
                    value={targetAudience}
                    onChange={(e) => setTargetAudience(e.target.value)}
                    placeholder="e.g. beginner developers, indie hackers, sci-fi nerds"
                    className="w-full bg-gray-800 text-white rounded border border-gray-600 px-3 py-2 focus:border-purple-500 focus:outline-none placeholder-gray-600"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <label className="block text-sm font-medium text-gray-300">
                      Daily Post Target
                    </label>
                    <p className="text-xs text-gray-500">
                      How many times per day do you want the AI to schedule
                      posts for you?
                    </p>
                  </div>
                  <select
                    value={dailyPostCount}
                    onChange={(e) =>
                      setDailyPostCount(parseInt(e.target.value))
                    }
                    className="bg-gray-800 text-white rounded border border-gray-600 px-3 py-2 focus:border-purple-500 focus:outline-none"
                  >
                    <option value="1">1 Post</option>
                    <option value="2">2 Posts</option>
                    <option value="3">3 Posts</option>
                    <option value="4">4 Posts</option>
                    <option value="5">5 Posts</option>
                  </select>
                </div>
                <div className="flex items-center justify-between mt-2">
                  <div>
                    <label className="block text-sm font-medium text-gray-300">
                      Auto-Repost Best Content
                    </label>
                    <p className="text-xs text-gray-500">
                      Automatically recycle past high-performing tweets after 30
                      days.
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      className="sr-only peer"
                      checked={autoRepostEnabled}
                      onChange={(e) => setAutoRepostEnabled(e.target.checked)}
                    />
                    <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                  </label>
                </div>
                <button
                  onClick={handleSave}
                  disabled={updateSettings.isLoading}
                  className="mt-4 px-4 py-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white font-medium rounded transition-colors self-end shadow-[0_0_10px_rgba(147,51,234,0.3)]"
                >
                  {updateSettings.isLoading ? 'Saving...' : 'Save Preferences'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
};

SettingsPage.getLayout = (page) => <AppLayout>{page}</AppLayout>;
export default SettingsPage;
