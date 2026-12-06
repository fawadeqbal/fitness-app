import { DownloadScreen } from '@/features/download';
import { PageShell } from '@/features/shell';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata('ur', 'download');

export default function DownloadPage() {
  return (
    <PageShell locale="ur" year={new Date().getUTCFullYear()}>
      <DownloadScreen locale="ur" />
    </PageShell>
  );
}
