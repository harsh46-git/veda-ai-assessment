"use client";

import { useRef, useState } from "react";
import { UploadIcon, XIcon } from "@/components/ui/icons";

interface Props {
  onFileChange: (file: File | null) => void;
}

export function FileUpload({ onFileChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const f = files[0];
    if (f.size > 10 * 1024 * 1024) {
      alert("File must be under 10MB");
      return;
    }
    setFile(f);
    onFileChange(f);
  };

  const clear = () => {
    setFile(null);
    onFileChange(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  if (file) {
    return (
      <div className="border-[1.75px] border-surface-off3 rounded-card24 bg-white p-4
                      flex items-center gap-3 animate-fade-in">
        <div className="w-10 h-10 rounded-lg bg-brand/10 text-brand flex items-center justify-center shrink-0">
          <UploadIcon size={18} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[14px] font-medium text-ink-900 tracking-figma truncate">
            {file.name}
          </p>
          <p className="text-[12px] text-ink-400 tracking-figma">
            {(file.size / 1024).toFixed(1)} KB
          </p>
        </div>
        <button
          onClick={clear}
          className="w-8 h-8 rounded-full hover:bg-surface-off1 text-ink-700
                     flex items-center justify-center transition-colors"
          aria-label="Remove file"
        >
          <XIcon size={16} />
        </button>
      </div>
    );
  }

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        handleFiles(e.dataTransfer.files);
      }}
      onClick={() => inputRef.current?.click()}
      className={`bg-white border-[1.75px] border-dashed rounded-card24 px-8 py-6 text-center
                  transition-all cursor-pointer flex flex-col items-center gap-4
                  ${dragOver ? "border-brand bg-brand/5" : "border-ink-900/20 hover:border-ink-900/40"}`}
      style={{ borderColor: dragOver ? "#FF5623" : "rgba(0,0,0,0.2)" }}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.txt,.png,.jpg,.jpeg"
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
      <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center">
        <UploadIcon size={24} className="text-ink-900" />
      </div>
      <div>
        <p className="text-[16px] font-medium text-ink-900 tracking-figma">
          Choose a file or drag &amp; drop it here
        </p>
        <p className="text-[14px] text-ink-400 tracking-figma mt-1">
          JPEG, PNG, upto 10MB
        </p>
      </div>
      <button type="button" className="btn-pill-sm">
        Browse Files
      </button>
    </div>
  );
}
