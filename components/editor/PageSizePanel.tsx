'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { X } from 'lucide-react';
import { PageSize } from '@/lib/types';

interface PageSizePanelProps {
  isOpen: boolean;
  onClose: () => void;
  currentPageSize: PageSize;
  currentWidth: number;
  currentHeight: number;
  onPageSizeChange: (pageSize: PageSize, width: number, height: number) => void;
}

const PAGE_SIZES = {
  A4: { width: 794, height: 1123 },
  Letter: { width: 816, height: 1056 },
  '16:9': { width: 1280, height: 720 },
  Custom: { width: 800, height: 600 },
};

export function PageSizePanel({
  isOpen,
  onClose,
  currentPageSize,
  currentWidth,
  currentHeight,
  onPageSizeChange,
}: PageSizePanelProps) {
  const [customWidth, setCustomWidth] = useState(currentWidth);
  const [customHeight, setCustomHeight] = useState(currentHeight);
  const [selectedSize, setSelectedSize] = useState<PageSize>(currentPageSize);

  const handlePresetChange = (size: PageSize) => {
    setSelectedSize(size);
    const dimensions = PAGE_SIZES[size];
    setCustomWidth(dimensions.width);
    setCustomHeight(dimensions.height);
    onPageSizeChange(size, dimensions.width, dimensions.height);
  };

  const handleCustomApply = () => {
    onPageSizeChange('Custom', customWidth, customHeight);
    setSelectedSize('Custom');
  };

  if (!isOpen) return null;

  return (
    <div className="absolute right-0 top-0 bottom-0 w-80 bg-slate-900 border-l border-slate-800 shadow-2xl z-50 flex flex-col">
      <div className="flex items-center justify-between p-4 border-b border-slate-800">
        <h2 className="font-semibold text-white">Page Size</h2>
        <Button
          variant="ghost"
          size="sm"
          onClick={onClose}
          className="h-8 w-8 p-0 hover:bg-slate-800"
        >
          <X className="h-4 w-4 text-slate-400" />
        </Button>
      </div>

      <div className="p-4 space-y-4">
        <div className="space-y-2">
          <Label className="text-slate-300">Preset Sizes</Label>
          <div className="grid grid-cols-2 gap-2">
            {(Object.keys(PAGE_SIZES) as PageSize[]).filter(s => s !== 'Custom').map((size) => (
              <Button
                key={size}
                variant={selectedSize === size ? 'default' : 'outline'}
                className={
                  selectedSize === size
                    ? 'bg-[#364a51] hover:bg-[#2d3d43] text-white'
                    : 'border-slate-700 text-slate-300 hover:bg-slate-800'
                }
                onClick={() => handlePresetChange(size)}
              >
                {size}
              </Button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <Label className="text-slate-300">Custom Size</Label>
          <div className="space-y-2">
            <div>
              <Label className="text-xs text-slate-400">Width (px)</Label>
              <Input
                type="number"
                value={customWidth}
                onChange={(e) => setCustomWidth(Number(e.target.value))}
                className="bg-slate-800 border-slate-700 text-white"
              />
            </div>
            <div>
              <Label className="text-xs text-slate-400">Height (px)</Label>
              <Input
                type="number"
                value={customHeight}
                onChange={(e) => setCustomHeight(Number(e.target.value))}
                className="bg-slate-800 border-slate-700 text-white"
              />
            </div>
            <Button
              onClick={handleCustomApply}
              className="w-full bg-[#364a51] hover:bg-[#2d3d43] text-white"
            >
              Apply Custom Size
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
