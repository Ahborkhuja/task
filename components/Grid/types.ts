import { ColDef } from 'ag-grid-community';

export interface GridView {
  id?: string;
  user_id: string;
  table_id: string;
  view_name: string;
  state: {
    columnState: any[];
    filterModel: any;
  };
  is_default: boolean;
}


export interface GridViewProps {
  tableId: string;
  columnDefs: ColDef[];
  rowData: any[];
  views: GridView[];
  /**
   * List of column field names that should be visible by default.
   * Other columns will be offered as optional add/remove in the UI.
   */
  defaultColumns: string[];
}
