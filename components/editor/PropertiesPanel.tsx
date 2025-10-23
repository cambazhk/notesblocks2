'use client';

import { Sheet, PageSize, PAGE_SIZE_PRESETS } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { FileDown } from 'lucide-react';

interface PropertiesPanelProps {
  sheet: Sheet;
  onPageSizeChange: (pageSize: PageSize, width: number, height: number) => void;
  onExportPDF: () => void;
  onExportText: () => void;
}

export function PropertiesPanel({
  sheet,
  onPageSizeChange,
  onExportPDF,
  onExportText,
}: PropertiesPanelProps) {
  const handlePageSizeChange = (value: string) => {
    const preset = PAGE_SIZE_PRESETS.find((p) => p.name === value);
    if (preset) {
      onPageSizeChange(preset.name, preset.width, preset.height);
    }
  };

  return (
    <div className="w-80 border-l border-slate-800 bg-slate-900 p-4 space-y-6 overflow-y-auto">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Page Size</CardTitle>
          <CardDescription>Set the canvas dimensions</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Preset</Label>
            <Select value={sheet.page_size} onValueChange={handlePageSizeChange}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PAGE_SIZE_PRESETS.map((preset) => (
                  <SelectItem key={preset.name} value={preset.name}>
                    {preset.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-2">
              <Label>Width</Label>
              <Input type="number" value={sheet.page_width} disabled />
            </div>
            <div className="space-y-2">
              <Label>Height</Label>
              <Input type="number" value={sheet.page_height} disabled />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Export</CardTitle>
          <CardDescription>Download this sheet</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          <Button onClick={onExportPDF} variant="outline" className="w-full" size="sm">
            <FileDown className="h-4 w-4 mr-2" />
            Export as PDF
          </Button>
          <Button onClick={onExportText} variant="outline" className="w-full" size="sm">
            <FileDown className="h-4 w-4 mr-2" />
            Export as Text
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
