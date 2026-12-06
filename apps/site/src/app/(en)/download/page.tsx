import { DownloadScreen } from '@/features/download';
import { PageShell } from '@/features/shell';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata('en', 'download');

export default function DownloadPage() {
  return (
    <PageShell locale="en" year={new Date().getUTCFullYear()}>
      <DownloadScreen locale="en" />
    </PageShell>
  );
}
