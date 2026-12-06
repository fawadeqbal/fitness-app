import { LandingScreen } from '@/features/landing';
import { PageShell } from '@/features/shell';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata('en', 'home');

export default function HomePage() {
  return (
    <PageShell locale="en" year={new Date().getUTCFullYear()}>
      <LandingScreen locale="en" />
    </PageShell>
  );
}
