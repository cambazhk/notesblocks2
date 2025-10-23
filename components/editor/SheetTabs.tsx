'use client';

import { useState } from 'react';
import { Sheet } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, X, Pencil, Check } from 'lucide-react';
import { Input } from '@/components/ui/input';
import {
  Sheet as SheetComponent,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';

interface SheetTabsProps {
  sheets: Sheet[];
  activeSheetId: string;
  onSheetChange: (sheetId: string) => void;
  onSheetAdd: () => void;
  onSheetDelete: (sheetId: string) => void;
  onSheetRename?: (sheetId: string, newTitle: string) => void;
}

export function SheetTabs({
  sheets,
  activeSheetId,
  onSheetChange,
  onSheetAdd,
  onSheetDelete,
  onSheetRename,
}: SheetTabsProps) {
  const [editingSheetId, setEditingSheetId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');

  const startEditing = (sheet: Sheet, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingSheetId(sheet.id);
    setEditingTitle(sheet.title);
  };

  const finishEditing = () => {
    if (editingSheetId && editingTitle.trim() && onSheetRename) {
      onSheetRename(editingSheetId, editingTitle.trim());
    }
    setEditingSheetId(null);
    setEditingTitle('');
  };

  const cancelEditing = () => {
    setEditingSheetId(null);
    setEditingTitle('');
  };

  return (
    <div className="border-b border-slate-800 bg-slate-900 px-4 flex items-center justify-between gap-2">
      <Tabs value={activeSheetId} onValueChange={onSheetChange} className="flex-1">
        <TabsList className="h-9 bg-transparent p-0 gap-1">
          {sheets.map((sheet) => (
            <TabsTrigger
              key={sheet.id}
              value={sheet.id}
              className="relative group data-[state=active]:bg-slate-800 data-[state=active]:border-b-2 data-[state=active]:border-b-blue-600 data-[state=inactive]:bg-transparent hover:bg-slate-800/50 px-4 py-2 transition-all duration-300 ease-in-out text-slate-300 data-[state=active]:text-white"
            >
              {editingSheetId === sheet.id ? (
                <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                  <Input
                    value={editingTitle}
                    onChange={(e) => setEditingTitle(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        finishEditing();
                      } else if (e.key === 'Escape') {
                        cancelEditing();
                      }
                    }}
                    className="h-6 w-32 text-xs bg-slate-700 border-slate-600 text-white"
                    autoFocus
                    onBlur={finishEditing}
                  />
                  <button
                    onClick={finishEditing}
                    className="hover:text-green-400"
                  >
                    <Check className="h-3 w-3" />
                  </button>
                </div>
              ) : (
                <>
                  {sheet.title}
                  <div className="ml-2 flex items-center gap-1">
                    {onSheetRename && (
                      <button
                        onClick={(e) => startEditing(sheet, e)}
                        className="opacity-0 group-hover:opacity-100 transition-all duration-200 hover:text-[#6b8a95] hover:scale-110"
                      >
                        <Pencil className="h-3 w-3" />
                      </button>
                    )}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onSheetDelete(sheet.id);
                      }}
                      className="opacity-0 group-hover:opacity-100 transition-all duration-200 hover:text-red-400 hover:scale-110"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                </>
              )}
            </TabsTrigger>
          ))}
          <Button
            onClick={onSheetAdd}
            size="sm"
            variant="ghost"
            className="h-8 w-8 p-0 hover:bg-slate-800 rounded-md transition-all duration-300 ease-in-out hover:scale-105"
          >
            <Plus className="h-4 w-4 text-slate-400" />
          </Button>
        </TabsList>
      </Tabs>
    </div>
  );
}
