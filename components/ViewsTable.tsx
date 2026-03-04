'use client';

import { useRouter } from 'next/navigation';
import { AgGridReact } from 'ag-grid-react';
import { AllCommunityModule, ColDef } from 'ag-grid-community';
import { AgGridProvider } from 'ag-grid-react';
import { createClient } from '@/lib/supabase/client';
import type { GridView } from '@/components/Grid/types';
import { Button } from '@/components/ui/button';

interface ViewsTableProps {
  views: GridView[];
}

export function ViewsTable({ views }: ViewsTableProps) {
  const router = useRouter();
  const supabase = createClient();

  const handleRename = async (view: GridView) => {
    const nextName = window.prompt('Rename view', view.view_name)?.trim();
    if (!nextName || nextName === view.view_name) return;

    await supabase
      .from('views')
      .update({ view_name: nextName })
      .eq('id', view.id);

    router.refresh();
  };

  const handleToggleDefault = async (view: GridView) => {
    await supabase
      .from('views')
      .update({ is_default: !view.is_default })
      .eq('id', view.id);

    router.refresh();
  };

  const handleDelete = async (view: GridView) => {
    await supabase.from('views').delete().eq('id', view.id);
    router.refresh();
  };

  const columnDefs: ColDef[] = [
    { field: 'view_name', headerName: 'Name', flex: 1 },
    { field: 'table_id', headerName: 'Table' },
    {
      field: 'is_default',
      headerName: 'Default',
      width: 100,
      valueFormatter: (params) => (params.value ? 'Yes' : ''),
    },
    {
      headerName: 'Actions',
      field: 'actions',
      width: 320,
      cellRenderer: (params: any) => {
        const view: GridView = params.data;
        return (
          <div className="flex gap-4">
            <Button
              variant="ghost"
              className='bg-blue-200'
              size="sm"
              onClick={() => handleToggleDefault(view)}
            >
              {view.is_default ? 'Unset default' : 'Set default'}
            </Button>
            <Button
              variant="ghost"              
              className='bg-blue-200'
              size="sm"
              onClick={() => handleRename(view)}
            >
              Rename
            </Button>
            
            <Button
              variant="ghost"
              className='bg-red-200'
              size="sm"
              onClick={() => handleDelete(view)}
            >
              Delete
            </Button>
          </div>
        );
      },
    },
  ];

  return (
    <AgGridProvider modules={[AllCommunityModule]}>
        <AgGridReact
          rowData={views}
          columnDefs={columnDefs}
          domLayout="autoHeight"
        />
    </AgGridProvider>
  );
}


