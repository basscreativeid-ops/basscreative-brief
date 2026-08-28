"use client";

import Image from "next/image";
import { useId, useState } from "react";
import { formatBytes } from "@/lib/brief/format";
import { removeStoredBriefFile, storeBriefFile } from "@/lib/brief/browser-storage";
import type { AttachmentBucket, BriefFileMeta } from "@/lib/brief/types";
import { useFilePreview } from "@/hooks/use-file-preview";

interface UploadFieldProps {
  title: string;
  hint: string;
  bucket: AttachmentBucket;
  files: BriefFileMeta[];
  onFilesChange: (files: BriefFileMeta[]) => void;
  accept?: string;
}

export function UploadField({ title, hint, bucket, files, onFilesChange, accept }: UploadFieldProps) {
  const inputId = useId();
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");

  async function addFiles(fileList: FileList | null) {
    if (!fileList?.length) return;
    setError("");

    try {
      const added: BriefFileMeta[] = [];
      for (const file of Array.from(fileList)) {
        added.push(await storeBriefFile(file, bucket));
      }
      onFilesChange([...files, ...added]);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "The file could not be added.");
    }
  }

  async function removeFile(file: BriefFileMeta) {
    await removeStoredBriefFile(file.id);
    onFilesChange(files.filter((item) => item.id !== file.id));
  }

  return (
    <div className="upload-stack">
      <label
        className={`dropzone${dragging ? " drag" : ""}`}
        htmlFor={inputId}
        onDragEnter={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          void addFiles(event.dataTransfer.files);
        }}
      >
        <strong>{title}</strong>
        <span>{hint}</span>
        <input
          id={inputId}
          type="file"
          multiple
          accept={accept}
          onChange={(event) => {
            void addFiles(event.target.files);
            event.currentTarget.value = "";
          }}
        />
      </label>

      {error ? <div className="error" role="alert">{error}</div> : null}

      {files.length > 0 ? (
        <div className="file-list">
          {files.map((file) => (
            <AttachmentRow key={file.id} file={file} onRemove={() => void removeFile(file)} />
          ))}
        </div>
      ) : null}
    </div>
  );
}

function AttachmentRow({ file, onRemove }: { file: BriefFileMeta; onRemove: () => void }) {
  const isImage = file.type.startsWith("image/");
  const previewUrl = useFilePreview(file.id, isImage);
  const extension = file.name.includes(".") ? file.name.split(".").pop()?.toUpperCase() : "FILE";

  return (
    <div className="file-item">
      <div className="thumb">
        {previewUrl ? <Image src={previewUrl} alt="" width={48} height={48} unoptimized /> : <span>{extension}</span>}
      </div>
      <div className="file-meta">
        <div className="file-name">{file.name}</div>
        <div className="file-sub">{file.type || "file"} · {formatBytes(file.size)}</div>
      </div>
      <button className="file-remove" type="button" onClick={onRemove} aria-label={`Remove ${file.name}`}>
        ×
      </button>
    </div>
  );
}
