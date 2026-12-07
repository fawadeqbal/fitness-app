import { ProReturnScreen } from '@/features/pro-return';
import { PageShell } from '@/features/shell';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata('en', 'proReturn');

export default function ProReturnPage() {
  return (
    <PageShell locale="en" year={new Date().getUTCFullYear()}>
      <ProReturnScreen locale="en" />
    </PageShell>
  );
}
