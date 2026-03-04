import { GridView } from "../Grid/types";

export interface GridToolbarProps {
    currentView: GridView | null;
    availableViews: GridView[];
    isDirty: boolean;
    visibleColumns: string[];
    defaultColumns: string[];
    columnDefs: any[];
    onSelectView: (id: string) => void;
    onSave: (asNew?: boolean) => void;
    onReset: () => void;
    onToggleColumn: (field: string) => void;
  };