'use client';

import { useRef, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { Type, Square, Circle, Image as ImageIcon, Trash2, Save } from 'lucide-react';

interface CanvasObject {
  id: string;
  type: 'text' | 'rect' | 'circle' | 'image';
  x: number;
  y: number;
  width?: number;
  height?: number;
  radius?: number;
  text?: string;
  fill?: string;
  stroke?: string;
}

interface CanvasEditorProps {
  width: number;
  height: number;
  objects: CanvasObject[];
  onObjectsChange: (objects: CanvasObject[]) => void;
  onSave: () => void;
}

export function CanvasEditor({ width, height, objects, onObjectsChange, onSave }: CanvasEditorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [selectedTool, setSelectedTool] = useState<'select' | 'text' | 'rect' | 'circle' | 'image'>('select');
  const [selectedObject, setSelectedObject] = useState<string | null>(null);
  const [editingText, setEditingText] = useState<{ id: string; value: string } | null>(null);
  const [textInputPosition, setTextInputPosition] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    renderCanvas();
  }, [objects, width, height]);

  const renderCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);

    objects.forEach((obj) => {
      if (obj.type === 'rect' && obj.width && obj.height) {
        ctx.fillStyle = obj.fill || '#3b82f6';
        ctx.fillRect(obj.x, obj.y, obj.width, obj.height);
        if (obj.stroke) {
          ctx.strokeStyle = obj.stroke;
          ctx.strokeRect(obj.x, obj.y, obj.width, obj.height);
        }
      } else if (obj.type === 'circle' && obj.radius) {
        ctx.fillStyle = obj.fill || '#10b981';
        ctx.beginPath();
        ctx.arc(obj.x, obj.y, obj.radius, 0, Math.PI * 2);
        ctx.fill();
        if (obj.stroke) {
          ctx.strokeStyle = obj.stroke;
          ctx.stroke();
        }
      } else if (obj.type === 'text' && obj.text) {
        ctx.fillStyle = obj.fill || '#1e293b';
        ctx.font = '16px Arial';
        ctx.fillText(obj.text, obj.x, obj.y);
      }

      if (selectedObject === obj.id) {
        ctx.strokeStyle = '#3b82f6';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        if (obj.type === 'rect' && obj.width && obj.height) {
          ctx.strokeRect(obj.x - 2, obj.y - 2, obj.width + 4, obj.height + 4);
        } else if (obj.type === 'circle' && obj.radius) {
          ctx.beginPath();
          ctx.arc(obj.x, obj.y, obj.radius + 2, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.setLineDash([]);
      }
    });
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (selectedTool === 'rect') {
      const newObject: CanvasObject = {
        id: Date.now().toString(),
        type: 'rect',
        x: x - 50,
        y: y - 50,
        width: 100,
        height: 100,
        fill: '#3b82f6',
      };
      onObjectsChange([...objects, newObject]);
    } else if (selectedTool === 'circle') {
      const newObject: CanvasObject = {
        id: Date.now().toString(),
        type: 'circle',
        x,
        y,
        radius: 50,
        fill: '#10b981',
      };
      onObjectsChange([...objects, newObject]);
    } else if (selectedTool === 'text') {
      const newObject: CanvasObject = {
        id: Date.now().toString(),
        type: 'text',
        x,
        y,
        text: 'Double-click to edit',
        fill: '#1e293b',
      };
      onObjectsChange([...objects, newObject]);
      setSelectedObject(newObject.id);
    } else if (selectedTool === 'select') {
      const clickedObject = objects.find((obj) => {
        if (obj.type === 'rect' && obj.width && obj.height) {
          return x >= obj.x && x <= obj.x + obj.width && y >= obj.y && y <= obj.y + obj.height;
        } else if (obj.type === 'circle' && obj.radius) {
          const distance = Math.sqrt(Math.pow(x - obj.x, 2) + Math.pow(y - obj.y, 2));
          return distance <= obj.radius;
        } else if (obj.type === 'text' && obj.text) {
          const textWidth = obj.text.length * 9;
          return x >= obj.x && x <= obj.x + textWidth && y >= obj.y - 16 && y <= obj.y;
        }
        return false;
      });
      setSelectedObject(clickedObject ? clickedObject.id : null);
    }
  };

  const handleCanvasDoubleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const clickedText = objects.find((obj) => {
      if (obj.type === 'text' && obj.text) {
        const textWidth = obj.text.length * 9;
        return x >= obj.x && x <= obj.x + textWidth && y >= obj.y - 16 && y <= obj.y;
      }
      return false;
    });

    if (clickedText && clickedText.type === 'text') {
      setEditingText({ id: clickedText.id, value: clickedText.text || '' });
      setTextInputPosition({ x: clickedText.x, y: clickedText.y });
    }
  };

  const handleTextSubmit = () => {
    if (editingText) {
      onObjectsChange(
        objects.map((obj) =>
          obj.id === editingText.id ? { ...obj, text: editingText.value } : obj
        )
      );
      setEditingText(null);
      setTextInputPosition(null);
    }
  };

  const handleTextKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleTextSubmit();
    } else if (e.key === 'Escape') {
      setEditingText(null);
      setTextInputPosition(null);
    }
  };

  const deleteSelected = () => {
    if (selectedObject) {
      onObjectsChange(objects.filter((obj) => obj.id !== selectedObject));
      setSelectedObject(null);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-2 p-3 border-b bg-white">
        <Button
          variant={selectedTool === 'select' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setSelectedTool('select')}
        >
          Select
        </Button>
        <Separator orientation="vertical" className="h-6" />
        <Button
          variant={selectedTool === 'text' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setSelectedTool('text')}
        >
          <Type className="h-4 w-4" />
        </Button>
        <Button
          variant={selectedTool === 'rect' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setSelectedTool('rect')}
        >
          <Square className="h-4 w-4" />
        </Button>
        <Button
          variant={selectedTool === 'circle' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setSelectedTool('circle')}
        >
          <Circle className="h-4 w-4" />
        </Button>
        <Separator orientation="vertical" className="h-6" />
        <Button
          variant="outline"
          size="sm"
          onClick={deleteSelected}
          disabled={!selectedObject}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
        <div className="ml-auto">
          <Button onClick={onSave} size="sm">
            <Save className="h-4 w-4 mr-2" />
            Save
          </Button>
        </div>
      </div>
      <div className="flex-1 overflow-auto bg-slate-100 p-8">
        <div className="inline-block shadow-lg">
          <div className="relative inline-block">
            <canvas
              ref={canvasRef}
              width={width}
              height={height}
              onClick={handleCanvasClick}
              onDoubleClick={handleCanvasDoubleClick}
              className="bg-white cursor-crosshair"
            />
            {editingText && textInputPosition && (
              <Input
                value={editingText.value}
                onChange={(e) => setEditingText({ ...editingText, value: e.target.value })}
                onBlur={handleTextSubmit}
                onKeyDown={handleTextKeyDown}
                autoFocus
                className="absolute border-2 border-blue-500 bg-white"
                style={{
                  left: `${textInputPosition.x}px`,
                  top: `${textInputPosition.y - 20}px`,
                  width: '200px',
                  fontSize: '16px',
                }}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
