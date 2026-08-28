export type BriefView = "intro" | "form" | "review" | "success";
export type SubmissionStatus = "idle" | "sending" | "sent" | "fallback";
export type AttachmentBucket = "brief" | "script" | "storyboard" | "assets" | "reference";

export type FieldErrors = Record<string, string>;

export interface BriefFileMeta {
  id: string;
  name: string;
  type: string;
  size: number;
  bucket: AttachmentBucket;
}

export interface StoredBriefFile extends BriefFileMeta {
  blob: Blob;
  createdAt: number;
}

export interface CreativeReference {
  id: string;
  url: string;
  likes: string[];
  note: string;
}

export interface ProjectSection {
  name: string;
  company: string;
  email: string;
  website: string;
  making: string;
  makingOther: string;
  deliverables: string;
}

export interface GoalSection {
  main: string;
  mainOther: string;
  audience: string;
  outcome: string;
  message: string;
}

export interface ProductSection {
  description: string;
  wow: string;
  different: string;
  features: string[];
  avoid: string;
}

export interface MaterialsSection {
  briefStatus: string;
  briefPaste: string;
  scriptStatus: string;
  scriptPaste: string;
  storyboardStatus: string;
  storyboardLink: string;
  storyboardTreatment: string;
  assetsLinks: string;
  files: BriefFileMeta[];
}

export interface CreativeSection {
  references: CreativeReference[];
  involvement: string;
  avoid: string;
  files: BriefFileMeta[];
}

export interface ProductionSection {
  duration: string;
  customDuration: string;
  usage: string[];
  usageOther: string;
  ratio: string;
  customRatio: string;
  deadline: string;
  flexible: string;
  budget: string;
  cta: string;
  else: string;
}

export interface BriefData {
  project: ProjectSection;
  goal: GoalSection;
  product: ProductSection;
  materials: MaterialsSection;
  creative: CreativeSection;
  production: ProductionSection;
  alignment: boolean;
  companyFax: string;
}

export interface PersistedBriefState {
  brief: BriefData;
  currentStep: number;
  started: boolean;
}

export interface SubmissionPayload {
  brief: BriefData;
  pdf: {
    name: string;
    type: "application/pdf";
    base64: string;
  };
  uploads: Array<{
    name: string;
    type: string;
    base64: string;
  }>;
}
