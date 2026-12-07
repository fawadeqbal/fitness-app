import { ProReturnScreen } from '@/features/pro-return';
import { PageShell } from '@/features/shell';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata('ur', 'proReturn');

export default function ProReturnPage() {
  return (
    <PageShell locale="ur" year={new Date().getUTCFullYear()}>
      <ProReturnScreen locale="ur" />
    </PageShell>
  );
}
