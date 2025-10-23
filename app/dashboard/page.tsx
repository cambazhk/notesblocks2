'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase/client';
import { DashboardHeader } from '@/components/DashboardHeader';
import { Document } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Plus, FileText, Clock, Zap, Search, Trash2, Grid3x3, List, LayoutGrid } from 'lucide-react';
import { toast } from 'sonner';
import { formatDistanceToNow } from 'date-fns';

export default function DashboardPage() {
  const { user, profile, loading: authLoading, isTrialActive } = useAuth();
  const router = useRouter();
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'squares' | 'list' | 'rectangles'>('squares');

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth/sign-in');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user) {
      fetchDocuments();
    }
  }, [user]);

  const fetchDocuments = async () => {
    try {
      const { data, error } = await supabase
        .from('documents')
        .select('*')
        .order('last_accessed_at', { ascending: false });

      if (error) throw error;
      setDocuments(data || []);
    } catch (error) {
      console.error('Error fetching documents:', error);
      toast.error('Failed to load documents');
    } finally {
      setLoading(false);
    }
  };

  const deleteDocument = async (docId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!confirm('Are you sure you want to delete this document? This action cannot be undone.')) {
      return;
    }

    try {
      const { error } = await supabase
        .from('documents')
        .delete()
        .eq('id', docId);

      if (error) throw error;

      toast.success('Document deleted');
      setDocuments(documents.filter((doc) => doc.id !== docId));
    } catch (error) {
      console.error('Error deleting document:', error);
      toast.error('Failed to delete document');
    }
  };

  const createDocument = async () => {
    if (!user) return;

    try {
      const { data: doc, error: docError } = await supabase
        .from('documents')
        .insert({
          user_id: user.id,
          title: 'Untitled Document',
        })
        .select()
        .single();

      if (docError) throw docError;

      const { error: sheetError } = await supabase
        .from('sheets')
        .insert({
          document_id: doc.id,
          title: 'Sheet 1',
          content: { version: '1.0', objects: [] },
          order_index: 0,
        });

      if (sheetError) throw sheetError;

      toast.success('Document created');
      router.push(`/document/${doc.id}`);
    } catch (error) {
      console.error('Error creating document:', error);
      toast.error('Failed to create document');
    }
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

  return (
    <div className="min-h-screen bg-slate-950">
      <DashboardHeader />
      <div className="container mx-auto p-6">
        <div className="mb-6 space-y-4">
          <div className="flex items-center justify-between animate-slide-in-down">
            <div>
              <h1 className="text-3xl font-bold mb-2 text-white">My Documents</h1>
              <p className="text-slate-400">
                {documents.length} document{documents.length !== 1 ? 's' : ''}
              </p>
            </div>
            <Button
              onClick={createDocument}
              size="lg"
              className="bg-[#364a51] hover:bg-[#2d3d43] text-white transition-all duration-300 hover:scale-105"
            >
              <Plus className="mr-2 h-5 w-5" />
              New Document
            </Button>
          </div>
          <div className="flex items-center gap-4 animate-slide-in-up">
            <div className="relative max-w-md flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                type="text"
                placeholder="Search documents..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-1 bg-slate-900 rounded-lg border border-slate-800 p-1">
              <Button
                variant={viewMode === 'squares' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('squares')}
                className="h-8 w-8 p-0"
              >
                <Grid3x3 className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('list')}
                className="h-8 w-8 p-0"
              >
                <List className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === 'rectangles' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('rectangles')}
                className="h-8 w-8 p-0"
              >
                <LayoutGrid className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        {isTrialActive && profile?.trial_ends_at && (
          <Card className="mb-6 bg-slate-900 border-[#364a51] animate-scale-in">
            <CardContent className="flex items-center gap-3 py-4">
              <Zap className="h-5 w-5 text-[#6b8a95]" />
              <div>
                <p className="font-semibold text-[#6b8a95]">Trial Active</p>
                <p className="text-sm text-slate-300">
                  Your trial ends{' '}
                  {formatDistanceToNow(new Date(profile.trial_ends_at), { addSuffix: true })}
                </p>
              </div>
              <Link href="/account" className="ml-auto">
                <Button
                  size="sm"
                  className="bg-[#364a51] hover:bg-[#2d3d43] text-white transition-all duration-300 hover:scale-105"
                >
                  Upgrade
                </Button>
              </Link>
            </CardContent>
          </Card>
        )}

        {documents.length === 0 ? (
          <Card className="text-center py-12 shadow-soft animate-scale-in bg-slate-900 border-slate-800">
            <CardHeader>
              <FileText className="h-12 w-12 mx-auto text-[#6b8a95] mb-4" />
              <CardTitle className="text-white">No documents yet</CardTitle>
              <CardDescription className="text-slate-400">Create your first document to get started</CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                onClick={createDocument}
                className="bg-[#364a51] hover:bg-[#2d3d43] text-white transition-all duration-300 hover:scale-105"
              >
                <Plus className="mr-2 h-4 w-4" />
                Create Document
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className={`grid gap-4 ${
            viewMode === 'squares' ? 'md:grid-cols-2 lg:grid-cols-3' :
            viewMode === 'list' ? 'grid-cols-1' :
            'md:grid-cols-2'
          }`}>
            {documents
              .filter((doc) =>
                doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                doc.description?.toLowerCase().includes(searchQuery.toLowerCase())
              )
              .map((doc, index) => (
              <Link key={doc.id} href={`/document/${doc.id}`}>
                <Card
                  className={`hover:shadow-glow transition-all duration-300 cursor-pointer hover:scale-105 animate-scale-in bg-slate-900 border-slate-800 hover:border-[#364a51] ${
                    viewMode === 'list' ? 'flex items-center' : 'h-full'
                  }`}
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <CardHeader className={viewMode === 'list' ? 'flex-1' : ''}>
                    <div className={`flex items-start justify-between ${viewMode === 'list' ? 'gap-4' : ''}`}>
                      <div className="p-2 rounded-lg bg-[#364a51]/20">
                        <FileText className="h-6 w-6 text-[#6b8a95]" />
                      </div>
                      <div className={`flex items-center gap-2 ${viewMode === 'list' ? 'ml-auto' : ''}`}>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => deleteDocument(doc.id, e)}
                          className="h-8 w-8 p-0 hover:bg-red-900/20 hover:text-red-400"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <CardTitle className="line-clamp-1 text-white">{doc.title}</CardTitle>
                    {doc.description && (
                      <CardDescription className="line-clamp-2">
                        {doc.description}
                      </CardDescription>
                    )}
                  </CardHeader>
                  <CardContent className={viewMode === 'list' ? 'flex-shrink-0' : ''}>
                    <div className="flex items-center text-sm text-slate-400">
                      <Clock className="h-4 w-4 mr-1" />
                      {formatDistanceToNow(new Date(doc.last_accessed_at), {
                        addSuffix: true,
                      })}
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
