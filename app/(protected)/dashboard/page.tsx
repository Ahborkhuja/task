import { GridView } from '@/components/Grid/types';
import { createClient } from '@/lib/supabase/server';
import { ProtectedHeader } from '@/components/ProtectedHeader';
import { ViewsTable } from '@/components/ViewsTable';

export default async function DashboardPage() {
  const supabase = await createClient();

  const { data: rawsData } = await supabase
    .from('views')
    .select('*');

  const views: GridView[] = (rawsData as GridView[]) ?? [];

  return (
    <div className="space-y-6">
      <ProtectedHeader />
      <main className="px-6 pb-6 space-y-4">
        <ViewsTable views={views} />
      </main>
    </div>
  );
}