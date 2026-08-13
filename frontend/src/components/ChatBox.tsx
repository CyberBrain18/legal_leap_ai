import { useRef, useState } from 'react'
import { Paperclip, Send } from 'lucide-react'

interface ChatBoxProps {
  onSend: (message: string) => void
  onAttach?: () => void
  disabled?: boolean
  placeholder?: string
  loading?: boolean
}

export default function ChatBox({
  onSend,
  onAttach,
  disabled = false,
  placeholder = 'Upload a legal notice or ask about Indian law...',
  loading = false,
}: ChatBoxProps) {
  const [value, setValue] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const isSendBlocked = !value.trim() || disabled || loading

  const handleSend = () => {
    if (isSendBlocked) return
    onSend(value.trim())
    setValue('')
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleInput = () => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`
  }

  return (
    <div className="relative w-full bg-white rounded-xl border border-slate-200 hover:border-slate-300 focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-100 transition-all duration-150 shadow-sm">
      <div className="flex items-end gap-2 px-3 py-2.5">
        {/* Attach */}
        <button
          onClick={onAttach}
          disabled={disabled || loading}
          className="flex-shrink-0 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          title="Attach document"
        >
          <Paperclip className="w-4 h-4" />
        </button>

        {/* Textarea */}
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          onInput={handleInput}
          rows={1}
          disabled={disabled || loading}
          placeholder={loading ? 'Processing…' : placeholder}
          className="flex-1 bg-transparent text-slate-800 placeholder:text-slate-400 text-sm leading-relaxed outline-none py-1 max-h-44 disabled:cursor-not-allowed"
        />

        {/* Send */}
        <button
          onClick={handleSend}
          disabled={isSendBlocked}
          className={`flex-shrink-0 p-1.5 rounded-lg transition-colors ${
            !isSendBlocked
              ? 'bg-blue-600 text-white hover:bg-blue-700'
              : 'bg-slate-100 text-slate-300 cursor-not-allowed'
          }`}
        >
          <Send className="w-4 h-4" />
        </button>
      </div>

      {/* Footer hint */}
      <div className="px-12 pb-2">
        <p className="text-[10px] text-slate-400">
          <kbd className="px-1 py-px rounded bg-slate-50 border border-slate-200 text-slate-400 font-sans">Enter</kbd>{' '}
          to send ·{' '}
          <kbd className="px-1 py-px rounded bg-slate-50 border border-slate-200 text-slate-400 font-sans">Shift+Enter</kbd>{' '}
          for new line
        </p>
      </div>
    </div>
  )
}
