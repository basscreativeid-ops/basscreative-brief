"use client";

import { useEffect, useState } from "react";
import { getStoredBriefFile } from "@/lib/brief/browser-storage";

export function useFilePreview(fileId: string, isImage: boolean) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!isImage) return;
    let active = true;
    let objectUrl: string | null = null;

    void getStoredBriefFile(fileId).then((record) => {
      if (!active || !record) return;
      objectUrl = URL.createObjectURL(record.blob);
      setPreviewUrl(objectUrl);
    });

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [fileId, isImage]);

  return previewUrl;
}
