'use client';

import { useState, useMemo, useRef, useCallback } from 'react';
import { AgGridReact } from 'ag-grid-react';
import { createClient as createSupabaseClient } from '@/lib/supabase/client';
import { GridView, GridViewProps } from './types';
import { AllCommunityModule, ColDef } from "ag-grid-community";
import { AgGridProvider } from 'ag-grid-react';
import GridToolbar from '../Toolbar';

const supabase = createSupabaseClient();

export const GenericGrid = ({
    tableId,
    columnDefs,
    rowData,
    views,
    defaultColumns,
}: GridViewProps) => {
    const gridRef = useRef<AgGridReact>(null);
    const [currentView, setCurrentView] = useState<GridView | null>(null);
    const [isDirty, setIsDirty] = useState(false);
    const [availableViews, setAvailableViews] = useState<GridView[]>(views);
    const [visibleColumns, setVisibleColumns] = useState<string[]>(() =>
        defaultColumns.length > 0
            ? defaultColumns
            : columnDefs.map((c: any) => String(c.field))
    );

    const effectiveColumnDefs: ColDef[] = useMemo(() => {
        const visibleSet = new Set(visibleColumns);
        return columnDefs.map((col: any) => ({
            ...col,
            hide: !visibleSet.has(String(col.field)),
        }));
    }, [columnDefs, visibleColumns]);

    const applyView = useCallback((view: GridView) => {
        setCurrentView(view);
        const api = gridRef.current?.api;
        if (!api) return;

        api.applyColumnState({
            state: view.state.columnState,
            applyOrder: true,
        });
        api.setFilterModel(view.state.filterModel);
        setIsDirty(false);

        const colState = api.getColumnState();
        setVisibleColumns(
            colState
                .filter((cs) => !cs.hide)
                .map((cs) => cs.colId)
        );
    }, []);

    const onGridChanged = useCallback(() => {
        if (!currentView) return;
        const api = gridRef.current?.api;
        if (!api) return;

        const currentState = {
            columnState: api.getColumnState(),
            filterModel: api.getFilterModel(),
        };

        const hasChanged = JSON.stringify(currentState) !== JSON.stringify(currentView.state);
        setIsDirty(hasChanged);
    }, [currentView]);

    const toggleColumn = useCallback((field: string) => {
        setVisibleColumns((prev) =>
            prev.includes(field)
                ? prev.filter((f) => f !== field)
                : [...prev, field]
        );
        setIsDirty(true);
    }, []);

    const handleSave = async (asNew = false) => {
        const api = gridRef.current?.api;
        if (!api) return;

        const {
            data: { user },
            error: userError,
        } = await supabase.auth.getUser();

        if (userError || !user) {
            console.error('No authenticated user, cannot save view');
            return;
        }

        const name =
            asNew || !currentView
                ? window.prompt('Введите название нового вида') || undefined
                : currentView.view_name;

        if (!name) return;

        const newState = {
            columnState: api.getColumnState(),
            filterModel: api.getFilterModel(),
        };

        const payload: Partial<GridView> & { user_id: string; table_id: string } = {
            ...(asNew || !currentView?.id ? {} : { id: currentView.id }),
            user_id: user.id,
            table_id: tableId,
            view_name: name,
            state: newState,
            is_default: currentView?.is_default ?? false,
        };

        const { data, error } = await supabase
            .from('views')
            .upsert(payload)
            .select()
            .single();

        if (!error && data) {
            const savedView = data as GridView;
            setAvailableViews((prev) => {
                const index = prev.findIndex((v) => v.id === savedView.id);
                if (index === -1) return [...prev, savedView];
                const updated = [...prev];
                updated[index] = savedView;
                return updated;
            });
            setCurrentView(savedView);
            setIsDirty(false);
        }
    };

    const handleReset = useCallback(() => {
        setVisibleColumns(
            defaultColumns.length > 0
                ? defaultColumns
                : columnDefs.map((c: any) => String(c.field))
        );
        const api = gridRef.current?.api;
        if (api) {
            api.resetColumnState();
            api.setFilterModel(null);
        }
        setCurrentView(null);
        setIsDirty(false);
    }, [defaultColumns, columnDefs]);

    return (
        <AgGridProvider modules={[AllCommunityModule]}>
            <div className="flex flex-col gap-4">
                <GridToolbar
                    currentView={currentView}
                    availableViews={availableViews}
                    isDirty={isDirty}
                    visibleColumns={visibleColumns}
                    defaultColumns={defaultColumns}
                    columnDefs={columnDefs}
                    onSelectView={(value) => {
                        const view = availableViews.find((v) => v.id === value);
                        if (view) applyView(view);
                    }}
                    onSave={handleSave}
                    onReset={handleReset}
                    onToggleColumn={toggleColumn}
                />

                <div className="h-[80vh] w-full">
                    <AgGridReact
                        ref={gridRef}
                        rowData={rowData}
                        columnDefs={effectiveColumnDefs}
                        onColumnMoved={onGridChanged}
                        onColumnResized={onGridChanged}
                        onSortChanged={onGridChanged}
                        onFilterChanged={onGridChanged}
                    />
                </div>
            </div>
        </AgGridProvider>
    );
};
