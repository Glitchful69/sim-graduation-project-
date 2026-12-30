// OWNER: P4. Server-side PDF validation & text extraction using unpdf.
// Never calls Gemini; never logs raw student document bytes or extracted text.
import { extractText } from "unpdf";
import { MAX_PDF_BYTES, MIN_EXTRACTED_PDF_CHARS } from "@/lib/p4/constants";
import { getServerUserId } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const maxDuration = 30;

const EXTRACT_TIMEOUT_MS = 15_000;

type ExtractFailureReason =
  | "unauthorized"
  | "not_pdf"
  | "too_large"
  | "scanned"
  | "password_protected"
  | "timeout"
  | "unreadable";

class ExtractTimeoutError extends Error {
  constructor() {
    super("PDF text extraction timed out");
    this.name = "ExtractTimeoutError";
  }
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new ExtractTimeoutError()), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      },
    );
  });
}

function fail(reason: ExtractFailureReason, message: string, status = 400) {
  return Response.json({ ok: false, reason, message }, { status });
}

function hasPdfHeader(bytes: Uint8Array): boolean {
  if (bytes.length < 5) return false;
  return (
    bytes[0] === 0x25 && // %
    bytes[1] === 0x50 && // P
    bytes[2] === 0x44 && // D
    bytes[3] === 0x46 && // F
    bytes[4] === 0x2d // -
  );
}

function isPasswordError(err: unknown): boolean {
  if (!(err instanceof Error)) return false;
  return err.name === "PasswordException" || /password|encrypted/i.test(err.message);
}

export async function POST(request: Request) {
  try {
    const userId = await getServerUserId();
    if (!userId) {
      return fail("unauthorized", "Please sign in to upload and extract PDFs.", 401);
    }

    let formData: FormData;
    try {
      formData = await request.formData();
    } catch {
      return fail("not_pdf", "Expected multipart form data containing a PDF file.");
    }

    const file = formData.get("file");
    if (!file || !(file instanceof File)) {
      return fail("not_pdf", "Please select a PDF file to upload.");
    }

    const hasPdfExtension = file.name.toLowerCase().endsWith(".pdf");
    const isAllowedMime =
      file.type === "application/pdf" || (file.type === "" && hasPdfExtension);
    if (!isAllowedMime) {
      return fail("not_pdf", "Only PDF files are supported. Please upload a .pdf file.");
    }

    if (file.size > MAX_PDF_BYTES) {
      return fail("too_large", "PDF file exceeds the 5 MB size limit.");
    }

    if (file.size === 0) {
      return fail("not_pdf", "The uploaded PDF file is empty.");
    }

    const bytes = new Uint8Array(await file.arrayBuffer());
    if (!hasPdfHeader(bytes)) {
      return fail("not_pdf", "This file does not appear to be a valid PDF.");
    }

    try {
      const { text } = await withTimeout(extractText(bytes, { mergePages: true }), EXTRACT_TIMEOUT_MS);
      const cleaned = (typeof text === "string" ? text : "").trim();
      const nonWhitespaceChars = cleaned.replace(/\s+/g, "").length;

      if (nonWhitespaceChars < MIN_EXTRACTED_PDF_CHARS) {
        return fail("scanned", "Please upload a text-based PDF", 422);
      }

      return Response.json({ ok: true, text: cleaned }, { status: 200 });
    } catch (err) {
      if (err instanceof ExtractTimeoutError) {
        return fail(
          "timeout",
          "PDF text extraction timed out. Please try a smaller or simpler PDF.",
          504,
        );
      }
      if (isPasswordError(err)) {
        return fail(
          "password_protected",
          "This PDF is password-protected. Please remove the password and upload an unlocked, text-based PDF.",
          422,
        );
      }
      return fail(
        "unreadable",
        "Could not extract text from this PDF. Please upload a valid, unlocked text-based PDF.",
        422,
      );
    }
  } catch {
    return fail("unreadable", "Something went wrong while processing this PDF. Please try again.", 500);
  }
}
