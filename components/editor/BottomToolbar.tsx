'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Sheet } from '@/lib/types';
import {
  Info,
  FileDown,
  RectangleHorizontal,
  Image as ImageIcon,
} from 'lucide-react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface BottomToolbarProps {
  activeSheet: Sheet | undefined;
  sheets: Sheet[];
  onExportPDF: () => void;
  onExportText: () => void;
  onPageSizeClick: () => void;
  onImagesClick: () => void;
}

export function BottomToolbar({
  activeSheet,
  sheets,
  onExportPDF,
  onExportText,
  onPageSizeClick,
  onImagesClick,
}: BottomToolbarProps) {
  return (
    <div className="h-14 border-t border-slate-700 bg-slate-900/95 backdrop-blur-md flex items-center justify-center px-4 shadow-lg">
      <div className="flex items-center gap-3">
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="h-11 gap-2 hover:bg-slate-800 text-white hover:text-white transition-all"
            >
              <Info className="h-5 w-5" />
              <span className="text-sm font-normal">Info</span>
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-64 mb-2 bg-slate-800 border-slate-700" side="top">
            <div className="space-y-3">
              <h4 className="font-semibold text-sm text-white">Document Info</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-400">Characters:</span>
                  <span className="font-medium text-white">
                    {activeSheet?.content?.text?.length || 0}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Words:</span>
                  <span className="font-medium text-white">
                    {activeSheet?.content?.text
                      ? activeSheet.content.text.trim().split(/\s+/).filter(w => w.length > 0).length
                      : 0}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Lines:</span>
                  <span className="font-medium text-white">
                    {activeSheet?.content?.text?.split('\n').length || 0}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Sheets:</span>
                  <span className="font-medium text-white">{sheets.length}</span>
                </div>
              </div>
            </div>
          </PopoverContent>
        </Popover>

        <Button
          variant="ghost"
          size="sm"
          onClick={onPageSizeClick}
          className="h-11 gap-2 hover:bg-slate-800 text-white hover:text-white transition-all"
        >
          <RectangleHorizontal className="h-5 w-5" />
          <span className="text-sm font-normal">Page Size</span>
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="h-11 gap-2 hover:bg-slate-800 text-white hover:text-white transition-all"
            >
              <FileDown className="h-5 w-5" />
              <span className="text-sm font-normal">Export</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="bg-slate-800 border-slate-700" side="top">
            <DropdownMenuItem
              onClick={onExportPDF}
              className="text-slate-300 hover:text-white hover:bg-slate-700 cursor-pointer"
            >
              Export as PDF
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={onExportText}
              className="text-slate-300 hover:text-white hover:bg-slate-700 cursor-pointer"
            >
              Export as Text
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Button
          variant="ghost"
          size="sm"
          onClick={onImagesClick}
          className="h-11 gap-2 hover:bg-slate-800 text-white hover:text-white transition-all"
        >
          <ImageIcon className="h-5 w-5" />
          <span className="text-sm font-normal">Images</span>
        </Button>
      </div>
    </div>
  );
}
