'use client';

import { useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface TextEditorProps {
  content: string;
  onContentChange: (content: string) => void;
  onSave: () => void;
}

interface ImageInDocument {
  id: string;
  src: string;
  alt: string;
  markdown: string;
}

const IMAGE_MARKER = '___IMAGES_START___';

export function TextEditor({ content, onContentChange, onSave }: TextEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const imageCounterRef = useRef(0);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  }, []);

  const extractImagesFromContent = (text: string): ImageInDocument[] => {
    const imageRegex = /!\[([^\]]*)\]\(([^)]+)\)/g;
    const images: ImageInDocument[] = [];
    let match;

    while ((match = imageRegex.exec(text)) !== null) {
      images.push({
        id: `img-${match.index}`,
        alt: match[1],
        src: match[2],
        markdown: match[0],
      });
    }

    return images;
  };

  const splitContentAndImages = (text: string): { text: string; images: string } => {
    if (text.includes(IMAGE_MARKER)) {
      const parts = text.split(IMAGE_MARKER);
      return { text: parts[0], images: parts[1] || '' };
    }

    const imageRegex = /!\[([^\]]*)\]\(([^)]+)\)/g;
    const textWithoutImages = text.replace(imageRegex, '');
    const imageMatches = text.match(imageRegex);
    const images = imageMatches ? imageMatches.join('\n') : '';

    return { text: textWithoutImages, images };
  };

  const { text: displayText, images: imageSection } = splitContentAndImages(content);
  const currentImages = extractImagesFromContent(imageSection);


  const insertImageAtCursor = (src: string, alt: string) => {
    const imageMarkdown = `![${alt}](${src})`;
    const newImageSection = imageSection ? imageSection + '\n' + imageMarkdown : imageMarkdown;
    const newContent = displayText + IMAGE_MARKER + newImageSection;
    onContentChange(newContent);
    toast.success('Image inserted');
  };

  const handlePaste = async (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const items = e.clipboardData?.items;
    if (!items) return;

    let hasImage = false;
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (item.type.indexOf('image') !== -1) {
        hasImage = true;
        break;
      }
    }

    if (hasImage) {
      e.preventDefault();
      toast.info('Processing image...');

      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        if (item.type.indexOf('image') !== -1) {
          const file = item.getAsFile();

          if (!file) {
            toast.error('Could not read image from clipboard');
            continue;
          }

          const reader = new FileReader();

          reader.onload = (event) => {
            const base64String = event.target?.result as string;
            imageCounterRef.current += 1;
            const alt = `Image ${imageCounterRef.current}`;


            const imageMarkdown = `![${alt}](${base64String})`;
            const newImageSection = imageSection ? imageSection + '\n' + imageMarkdown : imageMarkdown;
            const newContent = displayText + IMAGE_MARKER + newImageSection;
            onContentChange(newContent);

            toast.success('Image added!');
          };

          reader.onerror = () => {
            toast.error('Failed to read image');
          };

          reader.readAsDataURL(file);
        }
      }
    }
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newText = e.target.value;
    const newContent = newText + (imageSection ? IMAGE_MARKER + imageSection : '');
    onContentChange(newContent);
  };

  const removeImage = (imageToRemove: ImageInDocument) => {
    const newImageSection = imageSection.replace(imageToRemove.markdown, '').replace(/\n\n+/g, '\n').trim();
    const newContent = displayText + (newImageSection ? IMAGE_MARKER + newImageSection : '');
    onContentChange(newContent);
    toast.success('Image removed from document');
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 animate-fade-in">
      <div className="flex-1 overflow-auto px-6 py-6">
        <textarea
          ref={textareaRef}
          value={displayText}
          onChange={handleTextChange}
          onPaste={handlePaste}
          className="w-full h-full min-h-[calc(100vh-300px)] resize-none focus:outline-none text-slate-100 text-base leading-relaxed bg-transparent border-none block placeholder:text-slate-600"
          style={{ whiteSpace: 'pre-wrap', wordWrap: 'break-word' }}
          placeholder="Start typing your text here... (You can paste images too!)"
          spellCheck={false}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
        />

        {currentImages.length > 0 && (
          <div className="mt-6 space-y-4">
            <h3 className="text-sm font-semibold text-slate-300 mb-2">Images in Document</h3>
            {currentImages.map((image) => (
              <div key={image.id} className="relative inline-block max-w-full group">
                <img
                  src={image.src}
                  alt={image.alt}
                  className="max-w-full h-auto rounded-lg shadow-md border border-slate-700"
                />
                <Button
                  variant="destructive"
                  size="sm"
                  className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={() => removeImage(image)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
