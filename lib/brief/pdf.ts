import { formatBytes } from "./format";
import { getStoredBriefFile } from "./browser-storage";
import type { BriefData, BriefFileMeta, StoredBriefFile } from "./types";

const PAGE_WIDTH = 1240;
const PAGE_HEIGHT = 1754;
const MARGIN = 108;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2;
const FOOTER_Y = PAGE_HEIGHT - 55;
const CONTENT_BOTTOM = PAGE_HEIGHT - 130;

interface PdfPage {
  canvas: HTMLCanvasElement;
  context: CanvasRenderingContext2D;
}

class BriefPdfBuilder {
  private pages: PdfPage[] = [];
  private current!: PdfPage;
  private y = 105;
  private readonly fontFamily: string;

  constructor() {
    const cssFont = getComputedStyle(document.documentElement)
      .getPropertyValue("--font-montserrat")
      .trim();
    this.fontFamily = cssFont || "Montserrat, Arial, sans-serif";
    this.addPage();
  }

  private addPage() {
    const canvas = document.createElement("canvas");
    canvas.width = PAGE_WIDTH;
    canvas.height = PAGE_HEIGHT;

    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas is unavailable in this browser.");

    context.fillStyle = "#fbfaf7";
    context.fillRect(0, 0, PAGE_WIDTH, PAGE_HEIGHT);

    this.current = { canvas, context };
    this.pages.push(this.current);
    this.y = 105;
  }

  private font(weight: number, size: number) {
    return `${weight} ${size}px ${this.fontFamily}`;
  }

  private ensureSpace(height: number) {
    if (this.y + height <= CONTENT_BOTTOM) return;
    this.drawFooter();
    this.addPage();
  }

  private drawFooter() {
    const { context } = this.current;
    context.font = this.font(500, 16);
    context.fillStyle = "#8a8981";
    context.textAlign = "left";
    context.fillText("BassCreative · Project Brief", MARGIN, FOOTER_Y);
    context.textAlign = "right";
    context.fillText(String(this.pages.length), PAGE_WIDTH - MARGIN, FOOTER_Y);
    context.textAlign = "left";
  }

  private divider() {
    const { context } = this.current;
    context.strokeStyle = "#d8d5cc";
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(MARGIN, this.y);
    context.lineTo(PAGE_WIDTH - MARGIN, this.y);
    context.stroke();
    this.y += 26;
  }

  private writeWrapped(
    value: string,
    options: { size?: number; weight?: number; color?: string; lineHeight?: number; maxWidth?: number } = {},
  ) {
    let context = this.current.context;
    const size = options.size ?? 23;
    const weight = options.weight ?? 450;
    const color = options.color ?? "#1c1d1a";
    const lineHeight = options.lineHeight ?? Math.round(size * 1.48);
    const maxWidth = options.maxWidth ?? CONTENT_WIDTH;

    context.font = this.font(weight, size);
    context.fillStyle = color;

    for (const line of wrapText(context, value, maxWidth)) {
      if (this.y + lineHeight > CONTENT_BOTTOM) {
        this.drawFooter();
        this.addPage();
        context = this.current.context;
        context.font = this.font(weight, size);
        context.fillStyle = color;
      }

      context.fillText(line, MARGIN, this.y);
      this.y += lineHeight;
    }
  }

  addHeader(brief: BriefData) {
    const { context } = this.current;

    context.font = this.font(700, 25);
    context.fillStyle = "#1c1d1a";
    context.fillText("BassCreative", MARGIN, this.y);

    context.font = this.font(500, 17);
    context.fillStyle = "#77766f";
    context.fillText("Project Brief", MARGIN, this.y + 31);
    this.y += 112;

    this.writeWrapped(brief.project.company || "Project brief", {
      size: 52,
      weight: 650,
      lineHeight: 64,
    });

    this.y += 18;
    context.font = this.font(500, 17);
    context.fillStyle = "#77766f";
    context.fillText(
      `Generated ${new Date().toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })}`,
      MARGIN,
      this.y,
    );
    this.y += 75;

    this.divider();
    context.font = this.font(650, 16);
    context.fillStyle = "#77766f";
    context.fillText("CLIENT", MARGIN, this.y);
    this.y += 36;

    this.writeWrapped(brief.project.name, { size: 25, weight: 600 });
    this.writeWrapped(brief.project.company, { size: 22, color: "#55564f" });
    this.writeWrapped(brief.project.email, { size: 19, color: "#55564f" });
    this.y += 42;
  }

  addSection(number: string, title: string, items: Array<[string, string]>) {
    this.ensureSpace(120);
    let context = this.current.context;

    context.font = this.font(650, 18);
    context.fillStyle = "#2457df";
    context.fillText(number, MARGIN, this.y);

    context.font = this.font(650, 30);
    context.fillStyle = "#1c1d1a";
    context.fillText(title, MARGIN + 58, this.y);
    this.y += 38;
    this.divider();

    for (const [label, value] of items) {
      if (!value.trim()) continue;
      this.ensureSpace(100);
      context = this.current.context;

      context.font = this.font(650, 15);
      context.fillStyle = "#77766f";
      context.fillText(label.toUpperCase(), MARGIN, this.y);
      this.y += 27;

      this.writeWrapped(value);
      this.y += 18;
    }

    this.y += 20;
  }

  async addImageThumbnails(files: BriefFileMeta[], label: string) {
    const records = await loadImageRecords(files);
    if (records.length === 0) return;

    this.ensureSpace(190);
    let context = this.current.context;
    context.font = this.font(650, 15);
    context.fillStyle = "#77766f";
    context.fillText(label.toUpperCase(), MARGIN, this.y);
    this.y += 26;

    const gap = 18;
    const thumbWidth = (CONTENT_WIDTH - gap * 2) / 3;
    const thumbHeight = 112;

    for (let index = 0; index < records.length; index += 1) {
      if (index > 0 && index % 3 === 0) this.y += 154;
      this.ensureSpace(155);
      context = this.current.context;

      const record = records[index];
      const column = index % 3;
      const x = MARGIN + column * (thumbWidth + gap);

      context.fillStyle = "#f0eee8";
      context.fillRect(x, this.y, thumbWidth, thumbHeight);

      try {
        const image = await imageFromBlob(record.blob);
        const scale = Math.min(thumbWidth / image.width, thumbHeight / image.height);
        const drawWidth = image.width * scale;
        const drawHeight = image.height * scale;
        context.drawImage(
          image,
          x + (thumbWidth - drawWidth) / 2,
          this.y + (thumbHeight - drawHeight) / 2,
          drawWidth,
          drawHeight,
        );
        if ("close" in image && typeof image.close === "function") image.close();
      } catch {
        // The filename still appears even if the browser cannot decode the image.
      }

      context.strokeStyle = "#d8d5cc";
      context.strokeRect(x, this.y, thumbWidth, thumbHeight);
      context.font = this.font(500, 13);
      context.fillStyle = "#55564f";
      context.fillText(truncate(record.name, 28), x, this.y + 132);
    }

    this.y += 154;
  }

  addAlignmentNote() {
    this.ensureSpace(180);
    this.divider();
    const { context } = this.current;

    context.font = this.font(650, 22);
    context.fillStyle = "#1c1d1a";
    context.fillText("Before we start", MARGIN, this.y);
    this.y += 38;

    this.writeWrapped(
      "The approved storyboard becomes the production blueprint. Major changes to the concept, messaging, or scene structure after approval may change the scope or timeline.",
      { size: 19, color: "#55564f", lineHeight: 30 },
    );

    this.y += 14;
    context.font = this.font(600, 18);
    context.fillStyle = "#207a52";
    context.fillText("✓ Client acknowledged", MARGIN, this.y);
  }

  finish() {
    this.drawFooter();
    return canvasesToPdf(this.pages.map((page) => page.canvas));
  }
}

export async function buildBriefPdf(brief: BriefData) {
  await document.fonts?.ready;
  const builder = new BriefPdfBuilder();

  builder.addHeader(brief);
  builder.addSection("01", "Project", [
    ["Deliverable type", brief.project.making === "Other" ? brief.project.makingOther : brief.project.making],
    ["Deliverables", brief.project.deliverables],
    ["Website / product link", brief.project.website],
  ]);

  builder.addSection("02", "Goal & Audience", [
    ["Main goal", brief.goal.main === "Other" ? brief.goal.mainOther : brief.goal.main],
    ["Audience", brief.goal.audience],
    ["Desired outcome", brief.goal.outcome],
    ["Message to land", brief.goal.message],
  ]);

  builder.addSection("03", "Product", [
    ["Product", brief.product.description],
    ["Best proof of value", brief.product.wow],
    ["What makes it different", brief.product.different],
    ["Features", brief.product.features.join(", ")],
    ["Avoid focusing on", brief.product.avoid],
  ]);

  builder.addSection("04", "Existing Materials", [
    ["Creative brief", brief.materials.briefStatus],
    ["Brief / link", brief.materials.briefPaste],
    ["Script", brief.materials.scriptStatus],
    ["Script / link", brief.materials.scriptPaste],
    ["Storyboard / treatment", brief.materials.storyboardStatus],
    ["Storyboard link", brief.materials.storyboardLink],
    ["Storyboard direction", brief.materials.storyboardTreatment],
    ["Product / UI links", brief.materials.assetsLinks],
    ["Attachments", attachmentSummary(brief.materials.files)],
  ]);
  await builder.addImageThumbnails(brief.materials.files, "Image attachments");

  const references = brief.creative.references
    .map((reference, index) => {
      const lines = [`${index + 1}. ${reference.url || "Uploaded reference"}`];
      if (reference.likes.length) lines.push(`   Like: ${reference.likes.join(", ")}`);
      if (reference.note.trim()) lines.push(`   Note: ${reference.note.trim()}`);
      return lines.join("\n");
    })
    .join("\n");

  builder.addSection("05", "Creative Direction", [
    ["Creative role", brief.creative.involvement],
    ["References", references],
    ["Avoid", brief.creative.avoid],
    ["Uploaded references", attachmentSummary(brief.creative.files)],
  ]);
  await builder.addImageThumbnails(brief.creative.files, "Reference thumbnails");

  builder.addSection("06", "Production", [
    ["Duration", brief.production.duration === "Custom" ? brief.production.customDuration : brief.production.duration],
    [
      "Where it will be used",
      brief.production.usage.map((item) => (item === "Other" ? brief.production.usageOther : item)).join(", "),
    ],
    ["Format / aspect ratio", brief.production.ratio === "Custom" ? brief.production.customRatio : brief.production.ratio],
    ["Ideal deadline", brief.production.deadline],
    ["Deadline flexible", brief.production.flexible],
    ["Budget", brief.production.budget],
    ["Viewer CTA", brief.production.cta],
    ["Anything else", brief.production.else],
  ]);

  builder.addAlignmentNote();
  return builder.finish();
}

function attachmentSummary(files: BriefFileMeta[]) {
  return files
    .map((file) => `${file.name} · ${(file.type || "file").split("/").pop()} · ${formatBytes(file.size)}`)
    .join("\n");
}

async function loadImageRecords(files: BriefFileMeta[]) {
  const imageFiles = files.filter((file) => file.type.startsWith("image/")).slice(0, 6);
  const records: StoredBriefFile[] = [];

  for (const file of imageFiles) {
    const record = await getStoredBriefFile(file.id);
    if (record) records.push(record);
  }

  return records;
}

function truncate(value: string, length: number) {
  return value.length > length ? `${value.slice(0, length - 3)}...` : value;
}

async function imageFromBlob(blob: Blob): Promise<ImageBitmap | HTMLImageElement> {
  if ("createImageBitmap" in window) return createImageBitmap(blob);

  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = (error) => {
      URL.revokeObjectURL(url);
      reject(error);
    };
    image.src = url;
  });
}

function wrapText(context: CanvasRenderingContext2D, value: string, maxWidth: number) {
  const lines: string[] = [];

  for (const paragraph of value.split(/\n/)) {
    if (!paragraph) {
      lines.push("");
      continue;
    }

    const words = paragraph.split(/\s+/);
    let line = "";

    for (const word of words) {
      const candidate = line ? `${line} ${word}` : word;
      if (context.measureText(candidate).width > maxWidth && line) {
        lines.push(line);
        line = word;
      } else {
        line = candidate;
      }
    }

    if (line) lines.push(line);
  }

  return lines;
}

function canvasesToPdf(canvases: HTMLCanvasElement[]) {
  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const offsets: number[] = [0];
  let byteLength = 0;

  const push = (value: string | Uint8Array) => {
    const bytes = typeof value === "string" ? encoder.encode(value) : value;
    chunks.push(bytes);
    byteLength += bytes.length;
  };

  const writeObject = (id: number, body: string | Uint8Array) => {
    offsets[id] = byteLength;
    push(`${id} 0 obj\n`);
    push(body);
    push("\nendobj\n");
  };

  push("%PDF-1.4\n%âãÏÓ\n");

  const pageIds: number[] = [];
  const imageIds: number[] = [];
  let nextId = 3;

  canvases.forEach(() => {
    pageIds.push(nextId++);
    imageIds.push(nextId++);
  });

  writeObject(1, "<< /Type /Catalog /Pages 2 0 R >>");
  writeObject(2, `<< /Type /Pages /Count ${canvases.length} /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] >>`);

  canvases.forEach((canvas, index) => {
    const jpeg = dataUrlToBytes(canvas.toDataURL("image/jpeg", 0.91));
    const content = `q\n595.28 0 0 841.89 0 0 cm\n/Im${index + 1} Do\nQ`;
    const contentId = nextId++;

    writeObject(
      pageIds[index],
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im${index + 1} ${imageIds[index]} 0 R >> >> /Contents ${contentId} 0 R >>`,
    );

    const imageHeader = encoder.encode(
      `<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`,
    );
    const imageTail = encoder.encode("\nendstream");
    const imageObject = new Uint8Array(imageHeader.length + jpeg.length + imageTail.length);
    imageObject.set(imageHeader, 0);
    imageObject.set(jpeg, imageHeader.length);
    imageObject.set(imageTail, imageHeader.length + jpeg.length);

    writeObject(imageIds[index], imageObject);
    writeObject(contentId, `<< /Length ${content.length} >>\nstream\n${content}\nendstream`);
  });

  const maxObjectId = nextId - 1;
  const xrefOffset = byteLength;

  push(`xref\n0 ${maxObjectId + 1}\n0000000000 65535 f \n`);
  for (let id = 1; id <= maxObjectId; id += 1) {
    push(`${String(offsets[id] || 0).padStart(10, "0")} 00000 n \n`);
  }

  push(`trailer\n<< /Size ${maxObjectId + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`);

  const pdfBytes = new Uint8Array(byteLength);
  let offset = 0;

  for (const chunk of chunks) {
    pdfBytes.set(chunk, offset);
    offset += chunk.length;
  }

  return new Blob([pdfBytes.buffer], { type: "application/pdf" });
}

function dataUrlToBytes(url: string) {
  const binary = atob(url.split(",")[1]);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return bytes;
}
