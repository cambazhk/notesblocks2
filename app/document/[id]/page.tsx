'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase/client';
import { Document, Sheet, PageSize } from '@/lib/types';
import { DashboardHeader } from '@/components/DashboardHeader';
import { TextEditor } from '@/components/editor/TextEditor';
import { SheetTabs } from '@/components/editor/SheetTabs';
import { BottomToolbar } from '@/components/editor/BottomToolbar';
import { ImageLibraryPanel } from '@/components/editor/ImageLibraryPanel';
import { PageSizePanel } from '@/components/editor/PageSizePanel';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Save } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const documentId = params.id as string;

  const [doc, setDoc] = useState<Document | null>(null);
  const [sheets, setSheets] = useState<Sheet[]>([]);
  const [activeSheetId, setActiveSheetId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [imageLibraryOpen, setImageLibraryOpen] = useState(false);
  const [pageSizeOpen, setPageSizeOpen] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth/sign-in');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user && documentId) {
      fetchDocument();
    }
  }, [user, documentId]);

  const fetchDocument = async () => {
    try {
      const { data: doc, error: docError } = await supabase
        .from('documents')
        .select('*')
        .eq('id', documentId)
        .single();

      if (docError) throw docError;
      setDoc(doc);
      setTitle(doc.title);

      const { data: sheetsData, error: sheetsError } = await supabase
        .from('sheets')
        .select('*')
        .eq('document_id', documentId)
        .order('order_index');

      if (sheetsError) throw sheetsError;
      setSheets(sheetsData || []);
      if (sheetsData && sheetsData.length > 0) {
        setActiveSheetId(sheetsData[0].id);
      }

      await supabase
        .from('documents')
        .update({ last_accessed_at: new Date().toISOString() })
        .eq('id', documentId);
    } catch (error) {
      console.error('Error fetching document:', error);
      toast.error('Failed to load document');
    } finally {
      setLoading(false);
    }
  };

  const updateTitle = async () => {
    if (!doc) return;

    try {
      const { error } = await supabase
        .from('documents')
        .update({ title })
        .eq('id', doc.id);

      if (error) throw error;
      toast.success('Title updated');
    } catch (error) {
      console.error('Error updating title:', error);
      toast.error('Failed to update title');
    }
  };

  const saveSheet = async () => {
    const activeSheet = sheets.find((s) => s.id === activeSheetId);
    if (!activeSheet) return;

    try {
      const { error } = await supabase
        .from('sheets')
        .update({
          content: activeSheet.content,
          updated_at: new Date().toISOString(),
        })
        .eq('id', activeSheet.id);

      if (error) throw error;
      toast.success('Sheet saved');
    } catch (error) {
      console.error('Error saving sheet:', error);
      toast.error('Failed to save sheet');
    }
  };

  const addSheet = async () => {
    if (!doc) return;

    const nextOrder = sheets.length;
    try {
      const { data, error } = await supabase
        .from('sheets')
        .insert({
          document_id: doc.id,
          title: `Sheet ${nextOrder + 1}`,
          content: { version: '1.0', text: '' },
          order_index: nextOrder,
        })
        .select()
        .single();

      if (error) throw error;
      setSheets([...sheets, data]);
      setActiveSheetId(data.id);
      toast.success('Sheet added');
    } catch (error) {
      console.error('Error adding sheet:', error);
      toast.error('Failed to add sheet');
    }
  };

  const deleteSheet = async (sheetId: string) => {
    if (sheets.length <= 1) {
      toast.error('Cannot delete the last sheet');
      return;
    }

    try {
      const { error } = await supabase.from('sheets').delete().eq('id', sheetId);

      if (error) throw error;

      const updatedSheets = sheets.filter((s) => s.id !== sheetId);
      setSheets(updatedSheets);
      if (activeSheetId === sheetId && updatedSheets.length > 0) {
        setActiveSheetId(updatedSheets[0].id);
      }
      toast.success('Sheet deleted');
    } catch (error) {
      console.error('Error deleting sheet:', error);
      toast.error('Failed to delete sheet');
    }
  };

  const renameSheet = async (sheetId: string, newTitle: string) => {
    try {
      const { error } = await supabase
        .from('sheets')
        .update({ title: newTitle })
        .eq('id', sheetId);

      if (error) throw error;

      setSheets((prev) =>
        prev.map((sheet) =>
          sheet.id === sheetId ? { ...sheet, title: newTitle } : sheet
        )
      );
      toast.success('Sheet renamed');
    } catch (error) {
      console.error('Error renaming sheet:', error);
      toast.error('Failed to rename sheet');
    }
  };

  const updateSheetContent = (text: string) => {
    setSheets((prev) =>
      prev.map((sheet) =>
        sheet.id === activeSheetId
          ? { ...sheet, content: { ...sheet.content, text } }
          : sheet
      )
    );
  };

  const updatePageSize = async (pageSize: PageSize, width: number, height: number) => {
    const activeSheet = sheets.find((s) => s.id === activeSheetId);
    if (!activeSheet) return;

    try {
      const { error } = await supabase
        .from('sheets')
        .update({
          page_size: pageSize,
          page_width: width,
          page_height: height,
        })
        .eq('id', activeSheet.id);

      if (error) throw error;

      setSheets((prev) =>
        prev.map((sheet) =>
          sheet.id === activeSheetId
            ? { ...sheet, page_size: pageSize, page_width: width, page_height: height }
            : sheet
        )
      );
      toast.success('Page size updated');
    } catch (error) {
      console.error('Error updating page size:', error);
      toast.error('Failed to update page size');
    }
  };

  const exportPDF = () => {
    const activeSheet = sheets.find((s) => s.id === activeSheetId);
    if (!activeSheet) return;

    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      toast.error('Please allow popups for PDF export');
      return;
    }

    const content = activeSheet.content.text || '';
    const lines = content.split('\n');
    const formattedContent = lines.map(line => `<p>${line || '&nbsp;'}</p>`).join('');

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>${activeSheet.title}</title>
          <style>
            @media print {
              body { margin: 0; }
            }
            body {
              font-family: Arial, sans-serif;
              padding: 40px;
              max-width: ${activeSheet.page_width || 794}px;
              margin: 0 auto;
            }
            p {
              margin: 0;
              line-height: 1.6;
            }
          </style>
        </head>
        <body>
          ${formattedContent}
        </body>
      </html>
    `);
    printWindow.document.close();

    printWindow.onload = () => {
      printWindow.print();
      printWindow.onafterprint = () => printWindow.close();
    };

    toast.success('PDF export started');
  };

  const exportText = () => {
    const activeSheet = sheets.find((s) => s.id === activeSheetId);
    if (!activeSheet) return;

    const textContent = activeSheet.content.text || '';

    const blob = new Blob([textContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = globalThis.document.createElement('a');
    link.href = url;
    link.download = `${activeSheet.title}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('Text exported');
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-slate-950">
        <DashboardHeader />
        <div className="container mx-auto p-6">
          <p className="text-slate-400">Loading...</p>
        </div>
      </div>
    );
  }

  const activeSheet = sheets.find((s) => s.id === activeSheetId);

  return (
    <div className="min-h-screen flex flex-col bg-slate-950">
      <DashboardHeader />
      <div className="border-b border-slate-800 bg-slate-900 px-6 py-3 flex items-center gap-4">
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onBlur={updateTitle}
          className="text-xl font-semibold border-none shadow-none focus-visible:ring-0 max-w-md bg-transparent text-white"
        />
        <Button
          onClick={saveSheet}
          size="sm"
          className="ml-auto bg-[#364a51] hover:bg-[#2d3d43] text-white transition-all duration-300 hover:scale-105"
        >
          <Save className="h-4 w-4 mr-2" />
          Save
        </Button>
      </div>
      <div className="flex-1 flex overflow-hidden relative">
        <div className="flex-1 flex flex-col">
          <SheetTabs
            sheets={sheets}
            activeSheetId={activeSheetId}
            onSheetChange={setActiveSheetId}
            onSheetAdd={addSheet}
            onSheetDelete={deleteSheet}
            onSheetRename={renameSheet}
          />
          {activeSheet && (
            <TextEditor
              content={activeSheet.content.text || ''}
              onContentChange={updateSheetContent}
              onSave={saveSheet}
            />
          )}
          <BottomToolbar
            activeSheet={activeSheet}
            sheets={sheets}
            onExportPDF={exportPDF}
            onExportText={exportText}
            onPageSizeClick={() => {
              setPageSizeOpen(true);
              setImageLibraryOpen(false);
            }}
            onImagesClick={() => {
              setImageLibraryOpen(true);
              setPageSizeOpen(false);
            }}
          />
        </div>
        {user && (
          <ImageLibraryPanel
            isOpen={imageLibraryOpen}
            onClose={() => setImageLibraryOpen(false)}
            userId={user.id}
          />
        )}
        {activeSheet && (
          <PageSizePanel
            isOpen={pageSizeOpen}
            onClose={() => setPageSizeOpen(false)}
            currentPageSize={activeSheet.page_size || 'A4'}
            currentWidth={activeSheet.page_width || 794}
            currentHeight={activeSheet.page_height || 1123}
            onPageSizeChange={updatePageSize}
          />
        )}
      </div>
    </div>
  );
}
