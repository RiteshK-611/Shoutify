import { AppLayout } from '../layouts/AppLayout';
import { PageWithLayout } from '../types/NextExtensions';
import { Container } from '../components/atoms/Container';
import { useSession } from 'next-auth/react';

const SettingsPage: PageWithLayout = () => {
  const { data: session } = useSession();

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

            {/* More Preferences (Placeholder) */}
            <div>
              <h2 className="text-xl font-semibold text-gray-200 mb-4">
                Preferences
              </h2>
              <p className="text-gray-400 italic">
                Advanced scheduling preferences and general application settings
                will be added here in a future update.
              </p>
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
};

SettingsPage.getLayout = (page) => <AppLayout>{page}</AppLayout>;
export default SettingsPage;
