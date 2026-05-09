'use client';

import dynamic from 'next/dynamic';
import { useCreateBlockNote, createReactBlockSpec } from '@blocknote/react';
import { BlockNoteView } from '@blocknote/mantine';
import { BlockNoteSchema, defaultBlockSpecs } from '@blocknote/core';
import '@blocknote/core/fonts/inter.css';
import '@blocknote/mantine/style.css';

const Excalidraw = dynamic(
  () => import('@excalidraw/excalidraw').then((mod) => mod.Excalidraw),
  { ssr: false }
);

const ExcalidrawBlock = createReactBlockSpec(
  {
    type: 'excalidraw',
    propSchema: { data: { default: '{}' } },
    content: 'none',
  },
  {
    render: () => (
      <div
        contentEditable={false}
        style={{
          position: 'relative',
          width: '100%',
          height: '600px',
          borderRadius: '12px',
          overflow: 'hidden',
          border: '1px solid rgba(255,255,255,0.1)',
          boxShadow: '0 25px 50px -12px rgba(0,0,0,0.8)',
          margin: '2rem 0',
          background: '#fff',
        }}
      >
        <Excalidraw />
      </div>
    ),
  }
);

const schema = BlockNoteSchema.create({
  blockSpecs: { ...defaultBlockSpecs, excalidraw: ExcalidrawBlock() },
});

function BlockNoteView2({ parsed }: { parsed: any[] }) {
  const editor = useCreateBlockNote({ schema, initialContent: parsed });
  return <BlockNoteView editor={editor} theme="dark" editable={false} />;
}

export default function BlockNoteRenderer({ content }: { content: string }) {
  let parsed: any[] | null = null;

  try {
    const result = JSON.parse(content);
    if (Array.isArray(result)) parsed = result;
  } catch {
    // legacy HTML
  }

  if (!parsed) {
    // Legacy HTML content from old Tiptap posts
    return (
      <div
        className="editor-prose max-w-none"
        dangerouslySetInnerHTML={{ __html: content }}
      />
    );
  }

  return <BlockNoteView2 parsed={parsed} />;
}
