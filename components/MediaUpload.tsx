'use client';

import { useState, useRef } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Upload, X, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface MediaUploadProps {
  documentId: string;
  sheetId: string;
  onUploadComplete: (asset: any) => void;
  acceptedTypes?: string;
}

export function MediaUpload({
  documentId,
  sheetId,
  onUploadComplete,
  acceptedTypes = 'image/*,audio/*',
}: MediaUploadProps) {
  const { user } = useAuth();
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      await uploadFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      await uploadFile(e.target.files[0]);
    }
  };

  const uploadFile = async (file: File) => {
    if (!user) {
      toast.error('You must be logged in to upload files');
      return;
    }

    setUploading(true);
    setProgress(0);

    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;

      const { data: uploadData, error: uploadError} = await supabase.storage
        .from('user-assets')
        .upload(fileName, file);

      setProgress(100);

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from('user-assets')
        .getPublicUrl(uploadData.path);

      const assetType = file.type.startsWith('image/')
        ? 'image'
        : file.type.startsWith('audio/')
        ? 'audio'
        : 'video';

      const { data: asset, error: assetError } = await supabase
        .from('assets')
        .insert({
          user_id: user.id,
          document_id: documentId,
          sheet_id: sheetId,
          filename: file.name,
          storage_path: uploadData.path,
          mime_type: file.type,
          size_bytes: file.size,
          asset_type: assetType,
          metadata: {},
        })
        .select()
        .single();

      if (assetError) throw assetError;

      const { data: profileData } = await supabase
        .from('user_profiles')
        .select('storage_used_mb')
        .eq('id', user.id)
        .single();

      const currentUsage = profileData?.storage_used_mb || 0;
      const newUsage = currentUsage + file.size / (1024 * 1024);

      await supabase
        .from('user_profiles')
        .update({ storage_used_mb: newUsage })
        .eq('id', user.id);

      toast.success('File uploaded successfully');
      onUploadComplete({ ...asset, url: urlData.publicUrl });
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Failed to upload file');
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  return (
    <div className="space-y-4">
      <div
        className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
          dragActive
            ? 'border-slate-900 bg-slate-50'
            : 'border-slate-300 hover:border-slate-400'
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept={acceptedTypes}
          onChange={handleChange}
          disabled={uploading}
        />

        {uploading ? (
          <div className="space-y-3">
            <Loader2 className="h-10 w-10 mx-auto animate-spin text-slate-600" />
            <p className="text-sm text-slate-600">Uploading... {Math.round(progress)}%</p>
            <Progress value={progress} className="w-full" />
          </div>
        ) : (
          <>
            <Upload className="h-10 w-10 mx-auto text-slate-400 mb-3" />
            <p className="text-sm text-slate-600 mb-2">
              Drag and drop your files here, or
            </p>
            <Button
              onClick={() => fileInputRef.current?.click()}
              variant="outline"
            >
              Browse Files
            </Button>
            <p className="text-xs text-slate-500 mt-2">
              Supports images and audio files
            </p>
          </>
        )}
      </div>
    </div>
  );
}
