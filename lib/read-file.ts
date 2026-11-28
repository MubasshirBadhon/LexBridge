import JSZip from "jszip";
import { extractText, getDocumentProxy } from "unpdf";

const IMAGE_PATTERN = /\.(png|jpe?g|webp|gif|bmp)$/i;
const OCR_PATTERN = /\.(pdf|png|jpe?g|webp|gif|bmp)$/i;

export const ACCEPTED_FILES =
  ".pdf,.docx,.txt,.md,.markdown,.csv,.json,.log,.yaml,.yml,.png,.jpg,.jpeg,.webp,.gif,.bmp";

async function ocr(file: File): Promise<string> {
  try {
    const form = new FormData();
    form.append("file", file, file.name);
    const response = await fetch("/api/ocr", { method: "POST", body: form });
    if (!response.ok) return "";
    const data = (await response.json()) as { text?: string };
    return typeof data.text === "string" ? data.text.trim() : "";
  } catch {
    return "";
  }
}

export async function extractFileText(file: File): Promise<string> {
  const extension = file.name.split(".").pop()?.toLowerCase();
  let content = "";

  if (extension === "pdf") {
    try {
      const pdf = await getDocumentProxy(new Uint8Array(await file.arrayBuffer()));
      const { text } = await extractText(pdf, { mergePages: true });
      content = Array.isArray(text) ? text.join("\n\n") : text;
    } catch {
      content = "";
    }
  } else if (extension === "docx") {
    const zip = await JSZip.loadAsync(file);
    const xml = await zip.file("word/document.xml")?.async("string");
    if (!xml) throw new Error("No readable text was found in this document.");
    const parsed = new DOMParser().parseFromString(xml, "application/xml");
    content = Array.from(parsed.getElementsByTagName("w:p"))
      .map((paragraph) =>
        Array.from(paragraph.getElementsByTagName("w:t"))
          .map((node) => node.textContent ?? "")
          .join(""),
      )
      .join("\n");
  } else if (!IMAGE_PATTERN.test(file.name)) {
    content = await file.text();
  }

  // Scanned PDFs and images have no embedded text — use OCR as a fallback.
  if (content.trim().length < 40 && OCR_PATTERN.test(file.name)) {
    const recognised = await ocr(file);
    if (recognised) return recognised;
  }

  return content;
}
