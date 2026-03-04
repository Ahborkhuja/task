import { GridToolbarProps } from "./types";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Combobox, ComboboxItem, ComboboxTrigger, ComboboxValue, ComboboxList, ComboboxContent } from "@/components/ui/combobox";

const GridToolbar = ({
    currentView,
    availableViews,
    isDirty,
    visibleColumns,
    defaultColumns,
    columnDefs,
    onSelectView,
    onSave,
    onReset,
    onToggleColumn,
}: GridToolbarProps) => {
    const defaultSet = new Set(defaultColumns);

    const onValueChange = (value: string[]) => {
        const values = Array.isArray(value) ? value : value ? [value] : [];
        const prevSet = new Set(visibleColumns);
        const nextSet = new Set(values);
        let changed: string | null = null;
        for (const v of values) {
            if (!prevSet.has(v)) {
                changed = v;
                break;
            }
        }
        if (!changed) {
            for (const v of visibleColumns) {
                if (!nextSet.has(v)) {
                    changed = v;
                    break;
                }
            }
        }

        if (changed) {
            onToggleColumn(changed);
        }
    }

    return (
        <div className="flex flex-wrap items-center gap-2 p-2 bg-dark-100 rounded shadow-sm relative ">
            <Select
                onValueChange={onSelectView}
                value={currentView?.id}
            >
                <SelectTrigger>
                    <SelectValue placeholder="Select a view" />
                </SelectTrigger>
                <SelectContent className="bg-background dark:bg-zinc-900">
                    <SelectGroup>
                    {availableViews.map((v, i) => (
                        <SelectItem key={i} value={v.id ?? ''}>
                                {v.view_name}
                            </SelectItem>
                        ))}
                    </SelectGroup>
                </SelectContent>
            </Select>

            {isDirty && (

                <span className="-bottom-3 absolute text-orange-500 text-xs animate-pulse">
                    ● Несохранено
                </span>
            )}

            <Button variant="outline" disabled={!isDirty || !currentView} onClick={() => onSave(false)}>
                Save View
            </Button>
            <Button variant="outline" disabled={!currentView} onClick={() => onSave(true)}>
                Save As New View
            </Button>
            <Button variant="outline" disabled={!isDirty || !currentView} onClick={onReset}>
                Reset to Default
            </Button>

            <div className="flex items-center gap-2 ml-4 text-xs">
                <Combobox
                    multiple
                    value={visibleColumns}
                    onValueChange={(value) => onValueChange(value)}
                >
                    <ComboboxTrigger className="w-[220px]">
                        <div className="block max-w-[180px] truncate text-left">
                            <ComboboxValue placeholder="Select columns" />
                        </div>
                    </ComboboxTrigger>
                    <ComboboxContent className="bg-background dark:bg-zinc-900">
                        <ComboboxList>
                            {columnDefs.map((col: any) => {
                                const field = String(col.field);
                                const label = col.headerName ?? field;
                                const isDefault = defaultSet.has(field);

                                return (
                                    <ComboboxItem key={field} value={field}>
                                        <div className="flex items-center gap-2">
                                            <span>{label}</span>
                                            {isDefault && (
                                                <span className="text-[10px] text-muted-foreground">
                                                    (default)
                                                </span>
                                            )}
                                        </div>
                                    </ComboboxItem>
                                );
                            })}
                        </ComboboxList>
                    </ComboboxContent>
                </Combobox>
            </div>
        </div>
    );
};

export default GridToolbar;