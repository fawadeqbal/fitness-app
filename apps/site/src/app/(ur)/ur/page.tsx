import { LandingScreen } from '@/features/landing';
import { PageShell } from '@/features/shell';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata('ur', 'home');

export default function HomePage() {
  return (
    <PageShell locale="ur" year={new Date().getUTCFullYear()}>
      <LandingScreen locale="ur" />
    </PageShell>
  );
}
