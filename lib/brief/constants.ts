import type { BriefData } from "./types";

export const TOTAL_STEPS = 6;
export const LOCAL_STORAGE_KEY = "basscreative-project-brief-v2";
export const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024;
export const MAX_EMAIL_UPLOAD_BYTES = 1.5 * 1024 * 1024;

export const DELIVERABLE_TYPES = [
  "Product launch video",
  "Feature launch",
  "SaaS / product explainer",
  "Product demo",
  "Motion ad",
  "Brand / showcase film",
  "Event / presentation film",
  "Social content",
  "Not sure yet",
  "Other",
] as const;

export const DELIVERABLE_COUNTS = ["1", "2–3", "4–6", "Ongoing", "Not sure yet"] as const;

export const GOALS = [
  "Launch something new",
  "Drive sign-ups / sales",
  "Explain the product clearly",
  "Introduce a specific feature",
  "Build awareness",
  "Make the product feel premium",
  "Support an event / presentation",
  "Other",
] as const;

export const STORYBOARD_TREATMENTS = [
  "Follow it closely",
  "Keep the core direction, improve details",
  "Use it only as reference",
  "Help reshape it",
] as const;

export const CREATIVE_INVOLVEMENT = [
  "Direction is locked — execute it",
  "Direction is clear — improve where useful",
  "Help me shape the direction",
] as const;

export const REFERENCE_LIKES = [
  "Pacing",
  "Storytelling",
  "Motion",
  "Transitions",
  "Typography",
  "UI presentation",
  "Visual style",
  "Copy",
  "Overall feel",
] as const;

export const DURATIONS = ["15–20 sec", "30 sec", "45 sec", "60 sec", "60–90 sec", "Custom"] as const;

export const USAGE_OPTIONS = [
  "Website",
  "Instagram",
  "TikTok",
  "LinkedIn",
  "YouTube",
  "Paid ads",
  "Product Hunt",
  "App Store / Play Store",
  "Event / exhibition",
  "Sales deck",
  "Other",
] as const;

export const RATIOS = ["16:9", "9:16", "1:1", "4:5", "Custom", "Not sure yet"] as const;
export const FLEXIBILITY = ["Yes", "No", "A little"] as const;

export const DEFAULT_BRIEF: BriefData = {
  project: {
    name: "",
    company: "",
    email: "",
    website: "",
    making: "",
    makingOther: "",
    deliverables: "",
  },
  goal: {
    main: "",
    mainOther: "",
    audience: "",
    outcome: "",
    message: "",
  },
  product: {
    description: "",
    wow: "",
    different: "",
    features: [],
    avoid: "",
  },
  materials: {
    briefStatus: "",
    briefPaste: "",
    scriptStatus: "",
    scriptPaste: "",
    storyboardStatus: "",
    storyboardLink: "",
    storyboardTreatment: "",
    assetsLinks: "",
    files: [],
  },
  creative: {
    references: [],
    involvement: "",
    avoid: "",
    files: [],
  },
  production: {
    duration: "",
    customDuration: "",
    usage: [],
    usageOther: "",
    ratio: "",
    customRatio: "",
    deadline: "",
    flexible: "",
    budget: "",
    cta: "",
    else: "",
  },
  alignment: false,
  companyFax: "",
};
