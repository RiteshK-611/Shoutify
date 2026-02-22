import Link from 'next/link';
import Image from 'next/image';
import { ReactNode, useEffect, useState } from 'react';
import { Icon } from '../components/atoms/Icon';
import { PageWithLayout } from '../types/NextExtensions';
import { Button } from '../components/atoms/Button';
import { useSession, signIn, signOut } from 'next-auth/react';
import { useTailWindResponsive } from '../hooks/useTailWindResponsive';
const Home: PageWithLayout = () => {
  const { data: session } = useSession();
  const isLarge = useTailWindResponsive('lg');
  const [isOpen, setIsOpen] = useState<boolean>(false);

  const navItems = [
    {
      name: 'Docs',
      href: '#',
    },
    {
      name: 'Community',
      href: '#',
    },
    {
      name: 'Source',
      href: '#',
    },
    {
      name: 'Sponsor',
      href: '#',
    },
  ];

  useEffect(() => {
    isLarge ? setIsOpen(true) : setIsOpen(false);
  }, [isLarge]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black text-gray-100 selection:bg-blue-500 selection:text-white">
      <main className="container mx-auto flex flex-col items-center min-h-screen p-4">
        <nav className="flex flex-col w-full justify-between text-2xl lg:flex-row">
          <div className="flex flex-row justify-between">
            <div className="flex flex-row">
              <Icon icon="SHOUTIFY_LOGO" p={0} size={26} className="mx-2" />
              <h1 className="font-bold">Shoutify</h1>
            </div>
            <div className="lg:hidden">
              <Button
                aria-label="toggle menu"
                title="toggle menu"
                className="rounded-md h-10 hover:bg-white/10 transition-colors"
                onClick={() => setIsOpen(!isOpen)}
              >
                <Icon icon="MENU" />
              </Button>
            </div>
          </div>
          <div className="flex">
            <ul
              className={`${
                isOpen ? '' : 'hidden'
              } flex flex-col lg:flex-row lg:items-center lg:space-x-8`}
            >
              {navItems.map((item, i) => {
                return (
                  <Link href={item.href} key={i}>
                    <a className="hover:text-blue-400 transition-colors tracking-wide">
                      {item.name}
                    </a>
                  </Link>
                );
              })}
              <li className="text-sm">
                {!session && (
                  <>
                    <Button
                      onClick={() => {
                        signIn('twitter');
                      }}
                      title={'sign in'}
                      variant="primary"
                      className="mx-2 my-2 lg:my-0"
                    >
                      Sign in
                    </Button>
                  </>
                )}
                {session && (
                  <>
                    <Button href="/app" title="App" variant="primary">
                      App
                    </Button>
                    <Button
                      onClick={() => signOut()}
                      title={'sign in'}
                      variant="primary"
                      className="mx-2"
                    >
                      Sign out
                    </Button>
                  </>
                )}
              </li>
            </ul>
          </div>
        </nav>
        <section className="w-full mt-20 mb-10 flex-1 flex flex-col justify-center">
          <div className="flex flex-col lg:flex-row items-center gap-12">
            <div className="flex flex-1 justify-center items-center relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-cyan-500 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
              <div className="relative rounded-2xl overflow-hidden shadow-2xl shadow-black/50 border border-white/10">
                <Image
                  src="/assets/shoutify-preview.png"
                  layout="intrinsic"
                  width={600}
                  height={533}
                  alt="Shoutify preview screenshot of the app homepage."
                  className="rounded-2xl"
                />
              </div>
            </div>
            <div className="flex-1 text-center lg:text-left space-y-6">
              <h1 className="text-5xl lg:text-7xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-cyan-300 to-white">
                Schedule and manage social media posts
              </h1>
              <p className="text-xl text-gray-400 max-w-2xl mx-auto lg:mx-0">
                Take control and ownership of your social media presence.
                Open-source, self-hosted, and entirely free forever.
              </p>
              <div className="pt-4 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                <Button
                  href="/app"
                  title="Get Started"
                  variant="primary"
                  className="text-lg px-8 py-3 w-full sm:w-auto hover:scale-105 transition-transform shadow-lg shadow-blue-500/30"
                >
                  Join the Beta
                </Button>
                <Button
                  href="https://github.com"
                  title="View Source"
                  variant="secondary"
                  className="text-lg px-8 py-3 w-full sm:w-auto bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 transition-all text-gray-200"
                >
                  View Source
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};
Home.getLayout = (page: ReactNode) => <>{page}</>;

export default Home;
