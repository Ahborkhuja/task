import { ColDef } from 'ag-grid-community';
import { GenericGrid } from '@/components/Grid/index';
import { GridView } from '@/components/Grid/types';
import { ProtectedHeader } from '@/components/ProtectedHeader';
import { createClient } from '@/lib/supabase/server';
import { defaultColumns } from '@/lib/constant';

export default async function InvoicesPage() {
  const supabase = await createClient();

  const { data: viewsData } = await supabase
    .from('views')
    .select('*')
    .eq('table_id', 'invoices');

  const { data: rowsData } = await supabase.from('invoices').select('*');

  const rows: any[] = rowsData ?? [];
  const views: GridView[] = (viewsData as GridView[]) ?? [];

  const columnDefs: ColDef[] =
    rows.length > 0
      ? Object.keys(rows[0]).map((field) => ({ field }))
      : [];

  return (
    <div className="space-y-6">
      <ProtectedHeader />

      <main className="px-6 pb-6 space-y-4">
        <GenericGrid
          tableId="invoices"
          columnDefs={columnDefs}
          rowData={rows}
          views={views}
          defaultColumns={defaultColumns.invoices}
        />
      </main>
    </div>
  );
}