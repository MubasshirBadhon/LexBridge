import JSZip from "jszip";
import { extractText, getDocumentProxy } from "unpdf";

export async function extractFileText(file: File): Promise<string> {
  const extension = file.name.split(".").pop()?.toLowerCase();

  if (extension === "pdf") {
    const pdf = await getDocumentProxy(new Uint8Array(await file.arrayBuffer()));
    const { text } = await extractText(pdf, { mergePages: true });
    return Array.isArray(text) ? text.join("\n\n") : text;
  }

  if (extension === "docx") {
    const zip = await JSZip.loadAsync(file);
    const xml = await zip.file("word/document.xml")?.async("string");
    if (!xml) throw new Error("No readable text was found in this document.");
    const parsed = new DOMParser().parseFromString(xml, "application/xml");
    return Array.from(parsed.getElementsByTagName("w:p"))
      .map((paragraph) =>
        Array.from(paragraph.getElementsByTagName("w:t"))
          .map((node) => node.textContent ?? "")
          .join(""),
      )
      .join("\n");
  }

  return file.text();
}
