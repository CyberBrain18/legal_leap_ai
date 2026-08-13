/**
 * LegalLeap AI — API Service Layer
 *
 * Provides strongly-typed, reusable Axios methods for every backend endpoint.
 * Real endpoint mapping (do NOT change endpoint names):
 *   GET  /db-status
 *   POST /ocr                  (multipart)
 *   POST /upload-document      (JSON)
 *   POST /summarize/{doc_id}
 *   POST /analyze-legal-case   (?query=...)
 */

import axios, { AxiosError } from 'axios'

// ---------------------------------------------------------------------------
// Axios instance
// ---------------------------------------------------------------------------

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8000'

export const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 300_000, // 5 min base — Ollama on CPU can be slow
})

// ---------------------------------------------------------------------------
// Backend response shapes (raw, as the server returns them)
// ---------------------------------------------------------------------------

export interface BackendDbStatusResponse {
  status: string
  error?: string
}

export interface BackendOcrResponse {
  text: string
}

export interface BackendUploadResponse {
  message: string
  /** The new database row ID returned by the backend after our fix */
  doc_id: number
  data: {
    title: string
    content: string
    category: string
    summary?: string | null
  }
}

export interface BackendSummarizeResponse {
  doc_id: number
  summary: string
}

export interface BackendAnalyzeResponse {
  summary: string
}

// ---------------------------------------------------------------------------
// Frontend-friendly shapes (what components consume)
// ---------------------------------------------------------------------------

export interface UploadResult {
  /** Numeric row-id of the persisted document in PostgreSQL */
  documentId: number
  title: string
  content: string
}

export interface SummaryResult {
  documentId: number
  /** Raw text returned by the LLM summariser / synthesis agent */
  summary: string
  /** The original user query that triggered the analysis (optional) */
  answer?: string
  /** Extracted references (parsed from summary if present) */
  references?: string[]
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Extracts a human-readable error message from any thrown value.
 */
export function extractErrorMessage(err: unknown): string {
  if (err instanceof AxiosError) {
    if (!err.response) {
      if (err.code === 'ECONNABORTED') return 'Timeout: The server took too long to respond.'
      if (err.message === 'Network Error') return 'Network Connection refused: Unable to reach the backend.'
      return err.message
    }
    const status = err.response.status
    const detail = err.response.data?.detail
    
    let msg = ''
    if (Array.isArray(detail)) {
      msg = detail.map((d: any) => `${d.loc?.join('.')} ${d.msg}`).join(', ')
    } else if (typeof detail === 'string') {
      msg = detail
    }
    
    if (msg) return `Error ${status}: ${msg}`
    return `Error ${status}: ${err.message}`
  }
  if (err instanceof Error) return err.message
  return 'An unexpected error occurred.'
}

// ---------------------------------------------------------------------------
// API Methods
// ---------------------------------------------------------------------------

/**
 * STEP 1 — Health check: verifies the backend & DB are reachable.
 */
export async function checkBackend(): Promise<BackendDbStatusResponse> {
  const { data } = await apiClient.get<BackendDbStatusResponse>('/db-status')
  return data
}

/**
 * STEP 2a — OCR: extract plain text from a PDF or image file.
 * POST /ocr  (multipart/form-data)
 */
export async function ocrDocument(file: File): Promise<string> {
  const form = new FormData()
  form.append('file', file)
  const { data } = await apiClient.post<BackendOcrResponse>('/ocr', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return data.text
}

/**
 * STEP 2b — Persist document: save extracted text to PostgreSQL + ChromaDB.
 * POST /upload-document  (JSON body)
 *
 * Backend now returns doc_id (the RETURNING id from the INSERT statement).
 */
export async function uploadDocumentText(
  title: string,
  content: string,
  category: string,
): Promise<BackendUploadResponse> {
  const { data } = await apiClient.post<BackendUploadResponse>('/upload-document', {
    title,
    content,
    category,
  })
  return data
}

/**
 * Full upload pipeline:
 *   1. OCR the file       → extract text via Tesseract
 *   2. Persist text       → PostgreSQL + ChromaDB vector store
 *   3. Summarise document → LLM via /summarize/{doc_id}
 *
 * Returns a unified UploadResult with the real documentId from the DB.
 */
export async function uploadDocument(file: File): Promise<UploadResult> {
  // Step 1: Extract text via OCR
  const content = await ocrDocument(file)

  // Step 2: Persist to DB — backend now returns the real doc_id
  const uploadResponse = await uploadDocumentText(
    file.name,
    content,
    file.type === 'application/pdf' ? 'PDF' : 'Image',
  )

  const docId = uploadResponse.doc_id
  if (!docId || docId <= 0) {
    throw new Error(
      'Backend did not return a valid document ID after upload. ' +
      'Cannot proceed to summarization.'
    )
  }

  return {
    documentId: docId,
    title: file.name,
    content,
  }
}

/**
 * STEP 3 — Summarise a stored document.
 * POST /summarize/{doc_id}
 */
export async function summarizeDocument(docId: number): Promise<SummaryResult> {
  const { data } = await apiClient.post<BackendSummarizeResponse>(
    `/summarize/${docId}`,
    null,
    { timeout: 600_000 }, // 10 min — LLM on CPU is slow
  )
  return adaptSummaryResponse(data)
}

/**
 * STEP 4 — Chat / follow-up: invoke the full agentic pipeline.
 * POST /analyze-legal-case?query=<user_query>
 *
 * The backend reads `query` as a query-string parameter (not a JSON body).
 */
export async function analyzeLegalCase(
  _documentId: number,
  userQuery: string,
): Promise<SummaryResult> {
  const { data } = await apiClient.post<BackendAnalyzeResponse>(
    '/analyze-legal-case',
    null, // no body
    {
      params: { query: userQuery },
      timeout: 600_000, // 10 min — gemma3:4b on CPU can take several minutes
    },
  )
  return {
    documentId: _documentId,
    summary: data.summary,
    answer: data.summary,
  }
}

// ---------------------------------------------------------------------------
// Adapter — normalise raw backend response to frontend SummaryResult
// ---------------------------------------------------------------------------

function adaptSummaryResponse(raw: BackendSummarizeResponse): SummaryResult {
  const references = extractReferences(raw.summary)
  return {
    documentId: raw.doc_id,
    summary: raw.summary,
    references: references.length > 0 ? references : undefined,
  }
}

/**
 * Heuristically pull reference-like lines from raw LLM text.
 * Lines that start with a bullet, dash, number, or contain "Act §" / "Section"
 * are treated as references.
 */
function extractReferences(text: string): string[] {
  if (!text) return []
  const lines = text.split('\n')
  return lines
    .map((l) => l.trim())
    .filter(
      (l) =>
        l.length > 10 &&
        (/^[-•*\d]+[\.\)]\s/.test(l) ||
          /Act\s+§/.test(l) ||
          /Section\s+\d+/i.test(l) ||
          /BNS\s+§/.test(l) ||
          /IPC\s+§/.test(l)),
    )
    .slice(0, 6)
}
