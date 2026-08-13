import { useState, useRef, useEffect, useCallback } from 'react'
import Navbar from '../components/Navbar'
import UploadBox from '../components/UploadBox'
import ChatBox from '../components/ChatBox'
import Message from '../components/Message'
import AssistantMessage from '../components/AssistantMessage'
import ThinkingIndicator from '../components/ThinkingIndicator'
import ProcessingLoader, { type LoadingStage } from '../components/ProcessingLoader'
import SuggestedPrompts from '../components/SuggestedPrompts'
import { Scale, AlertCircle, RefreshCw } from 'lucide-react'
import {
  uploadDocument,
  analyzeLegalCase,
  summarizeDocument,
  extractErrorMessage,
  type SummaryResult,
} from '../services/api'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type ConversationEntry =
  | { type: 'user'; content: string }
  | { type: 'assistant'; content: string; result?: SummaryResult; isError?: boolean }

type ViewState = 'idle' | 'processing' | 'conversation'

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function Workspace() {
  const [viewState, setViewState] = useState<ViewState>('idle')
  const [conversation, setConversation] = useState<ConversationEntry[]>([])
  const [documentId, setDocumentId] = useState<number | null>(null)
  const [loadingStage, setLoadingStage] = useState<LoadingStage>(0)
  const [isUploading, setIsUploading] = useState(false)
  const [isChatLoading, setIsChatLoading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [backendError, setBackendError] = useState<string | null>(null)

  const bottomRef = useRef<HTMLDivElement>(null)
  const uploadBoxRef = useRef<HTMLDivElement>(null)

  // Scroll to bottom on new messages or loading state change
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [conversation, isChatLoading])

  // ---------------------------------------------------------------------------
  // Upload flow: OCR → store → summarize
  // ---------------------------------------------------------------------------

  const handleUpload = useCallback(async (file: File) => {
    if (isUploading) return
    setIsUploading(true)
    setUploadError(null)
    setBackendError(null)
    setLoadingStage(0) // Stage 0: Uploading Document
    setViewState('processing')
    setConversation([{ type: 'user', content: `Analyze this legal document: ${file.name}` }])

    try {
      // Stage 1: OCR — extract text from PDF/image
      setLoadingStage(1)
      const uploadResult = await uploadDocument(file) // OCR + persist to DB + ChromaDB
      setDocumentId(uploadResult.documentId)

      // Stage 2: Vector search is done inside uploadDocument (add_document_to_vector_db)
      setLoadingStage(2)

      // Stage 3: LLM summarization using the real doc_id
      setLoadingStage(3)
      const summaryResult = await summarizeDocument(uploadResult.documentId)

      // Stage 4: Completed
      setLoadingStage(4)

      setConversation((prev) => [
        ...prev,
        {
          type: 'assistant',
          content: summaryResult.summary,
          result: summaryResult,
        },
      ])
    } catch (err) {
      const msg = extractErrorMessage(err)
      const isOffline =
        msg.toLowerCase().includes('network') ||
        msg.toLowerCase().includes('econnrefused') ||
        msg.toLowerCase().includes('timeout')

      if (isOffline) {
        setBackendError('Unable to connect to LegalLeap AI. Please ensure the backend is running.')
      } else {
        setUploadError(msg)
      }
      setViewState('idle')
      setLoadingStage(0)
    } finally {
      setIsUploading(false)
    }
  }, [isUploading])

  // Called by ProcessingLoader when stage 4 animation finishes
  const handleProcessingComplete = useCallback(() => {
    setViewState('conversation')
  }, [])

  // ---------------------------------------------------------------------------
  // Chat / follow-up flow
  // ---------------------------------------------------------------------------

  const handleSend = useCallback(async (message: string) => {
    if (viewState === 'idle') {
      // Text-only query: show conversation immediately with thinking indicator
      setIsChatLoading(true)
      setBackendError(null)
      setViewState('conversation')
      setConversation([{ type: 'user', content: message }])

      try {
        const result = await analyzeLegalCase(documentId ?? 0, message)
        setConversation((prev) => [
          ...prev,
          {
            type: 'assistant',
            content: result.summary,
            result,
          },
        ])
      } catch (err) {
        const msg = extractErrorMessage(err)
        setConversation((prev) => [
          ...prev,
          { type: 'assistant', content: msg, isError: true },
        ])
      } finally {
        setIsChatLoading(false)
      }
      return
    }

    if (viewState === 'conversation') {
      // Follow-up question
      if (isChatLoading) return
      setIsChatLoading(true)
      setConversation((prev) => [...prev, { type: 'user', content: message }])

      try {
        const result = await analyzeLegalCase(documentId ?? 0, message)
        setConversation((prev) => [
          ...prev,
          { type: 'assistant', content: result.summary, result },
        ])
      } catch (err) {
        const msg = extractErrorMessage(err)
        setConversation((prev) => [
          ...prev,
          { type: 'assistant', content: msg, isError: true },
        ])
      } finally {
        setIsChatLoading(false)
      }
    }
  }, [viewState, documentId, isChatLoading])

  const handlePromptSelect = useCallback((prompt: string) => {
    if (viewState === 'idle') {
      handleSend(prompt)
    }
  }, [viewState, handleSend])

  const handleRetry = useCallback(() => {
    // Reset to idle so the user can try again
    setViewState('idle')
    setConversation([])
    setUploadError(null)
    setBackendError(null)
    setDocumentId(null)
    setLoadingStage(0)
  }, [])

  const scrollToUpload = () => {
    uploadBoxRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Navbar />

      {/* Processing overlay — only for document uploads */}
      {viewState === 'processing' && (
        <ProcessingLoader stage={loadingStage} onComplete={handleProcessingComplete} />
      )}

      {/* Backend connectivity error banner */}
      {backendError && viewState === 'idle' && (
        <div className="fixed top-16 left-0 right-0 z-40 px-5 pt-3">
          <div className="max-w-xl mx-auto flex items-start gap-3 px-4 py-3 rounded-xl bg-red-50 border border-red-100 shadow-sm">
            <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
            <p className="flex-1 text-sm text-red-700 leading-relaxed">{backendError}</p>
            <button
              onClick={() => setBackendError(null)}
              className="text-red-400 hover:text-red-600 text-xs underline flex-shrink-0"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Main workspace */}
      <main className="flex-1 flex flex-col pt-14">
        {/* Conversation view */}
        {viewState === 'conversation' && (
          <div className="flex-1 max-w-2xl w-full mx-auto px-5 py-10 space-y-6 pb-32">
            {conversation.map((entry, idx) =>
              entry.type === 'user' ? (
                <Message key={idx} role="user" content={entry.content} />
              ) : (
                <Message key={idx} role="assistant" content="">
                  {entry.isError ? (
                    <div className="flex items-start gap-2.5 p-3 rounded-lg bg-red-50 border border-red-100">
                      <AlertCircle className="w-3.5 h-3.5 text-red-500 flex-shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <p className="text-xs text-red-700 leading-relaxed">{entry.content}</p>
                        <button
                          onClick={handleRetry}
                          className="mt-2 inline-flex items-center gap-1.5 text-xs text-red-600 hover:text-red-800 font-medium"
                        >
                          <RefreshCw className="w-3 h-3" />
                          Try again
                        </button>
                      </div>
                    </div>
                  ) : (
                    <AssistantMessage
                      content={entry.content}
                      result={entry.result}
                      animate={idx === conversation.length - 1}
                    />
                  )}
                </Message>
              )
            )}

            {/* Inline thinking indicator */}
            {isChatLoading && (
              <Message role="assistant" content="">
                <ThinkingIndicator />
              </Message>
            )}

            <div ref={bottomRef} />
          </div>
        )}

        {/* Idle state — centered */}
        {viewState === 'idle' && (
          <div className="flex-1 flex flex-col items-center justify-center px-5 py-16 space-y-8">
            {/* Brand mark */}
            <div className="text-center space-y-2">
              <div className="flex justify-center mb-3">
                <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center">
                  <Scale className="w-5 h-5 text-white" strokeWidth={1.5} />
                </div>
              </div>
              <h1 className="text-xl font-semibold text-slate-900 tracking-tight">
                LegalLeap <span className="text-blue-600">AI</span>
              </h1>
              <p className="text-sm text-slate-400">AI-powered Legal Intelligence</p>
            </div>

            {/* Upload box */}
            <div ref={uploadBoxRef} className="w-full max-w-xl">
              <UploadBox
                onUpload={handleUpload}
                disabled={isUploading}
                error={uploadError}
              />
            </div>

            {/* Divider */}
            <div className="divider-text w-full max-w-xl">
              or ask a question
            </div>

            {/* Chat input */}
            <div className="w-full max-w-xl">
              <ChatBox
                onSend={handleSend}
                onAttach={scrollToUpload}
                disabled={isUploading}
                loading={isChatLoading}
              />
            </div>

            {/* Suggested prompts */}
            <SuggestedPrompts onSelect={handlePromptSelect} />
          </div>
        )}

        {/* Sticky input bar in conversation mode */}
        {viewState === 'conversation' && (
          <div className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-sm border-t border-slate-100 py-3 px-5">
            <div className="max-w-2xl mx-auto">
              <ChatBox
                onSend={handleSend}
                onAttach={scrollToUpload}
                placeholder="Ask a follow-up question…"
                loading={isChatLoading}
                disabled={isChatLoading}
              />
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
