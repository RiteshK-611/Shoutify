import { Container } from '../../components/atoms/Container';
import { Composer } from '../../components/composer';
import { AppLayout } from '../../layouts/AppLayout';
import { PageWithLayout } from '../../types/NextExtensions';
import { useRouter } from 'next/router';

const AppHomePage: PageWithLayout = () => {
  const router = useRouter();
  const editId = router.query.edit as string | undefined;

  return (
    <div>
      <Container className="mx-auto">
        <Composer editThreadId={editId} />
      </Container>
    </div>
  );
};
AppHomePage.getLayout = (page) => <AppLayout>{page}</AppLayout>;
export default AppHomePage;
