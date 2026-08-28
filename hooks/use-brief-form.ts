"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  clearPersistedBrief,
  clearStoredBriefFiles,
  cloneDefaultBrief,
  loadPersistedBrief,
  savePersistedBrief,
} from "@/lib/brief/browser-storage";
import type {
  BriefData,
  BriefFileMeta,
  BriefView,
  FieldErrors,
  SubmissionStatus,
} from "@/lib/brief/types";

export type BriefSectionKey =
  | "project"
  | "goal"
  | "product"
  | "materials"
  | "creative"
  | "production";

export function useBriefForm() {
  const [brief, setBrief] = useState<BriefData>(() => cloneDefaultBrief());
  const [view, setView] = useState<BriefView>("intro");
  const [currentStep, setCurrentStep] = useState(1);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [saveLabel, setSaveLabel] = useState("Ready");
  const [submissionStatus, setSubmissionStatus] = useState<SubmissionStatus>("idle");
  const [pdfBlob, setPdfBlob] = useState<Blob | null>(null);
  const hydrated = useRef(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const persisted = loadPersistedBrief();

      if (persisted) {
        setBrief(persisted.brief);
        setCurrentStep(persisted.currentStep);
        setView(persisted.started ? "form" : "intro");
        setSaveLabel("Saved locally");
      }

      hydrated.current = true;
    });

    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!hydrated.current) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);

    setSaveLabel("Saving…");
    saveTimer.current = setTimeout(() => {
      savePersistedBrief({ brief, currentStep, started: view !== "intro" });
      setSaveLabel("Saved locally");
    }, 250);

    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, [brief, currentStep, view]);

  const updateSection = useCallback(<K extends BriefSectionKey>(section: K, patch: Partial<BriefData[K]>) => {
    setBrief((current) => ({
      ...current,
      [section]: { ...current[section], ...patch },
    }));
    setErrors({});
  }, []);

  const setAlignment = useCallback((alignment: boolean) => {
    setBrief((current) => ({ ...current, alignment }));
    setErrors({});
  }, []);

  const reset = useCallback(async () => {
    const files: BriefFileMeta[] = [...brief.materials.files, ...brief.creative.files];
    await clearStoredBriefFiles(files);
    clearPersistedBrief();
    setBrief(cloneDefaultBrief());
    setCurrentStep(1);
    setView("intro");
    setErrors({});
    setPdfBlob(null);
    setSubmissionStatus("idle");
    setSaveLabel("Ready");
  }, [brief.creative.files, brief.materials.files]);

  return {
    brief,
    setBrief,
    view,
    setView,
    currentStep,
    setCurrentStep,
    errors,
    setErrors,
    saveLabel,
    submissionStatus,
    setSubmissionStatus,
    pdfBlob,
    setPdfBlob,
    updateSection,
    setAlignment,
    reset,
  };
}
