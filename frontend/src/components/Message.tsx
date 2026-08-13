import { Scale } from 'lucide-react'

interface MessageProps {
  role: 'user' | 'assistant'
  content: string
  children?: React.ReactNode
}

export default function Message({ role, content, children }: MessageProps) {
  const isUser = role === 'user'

  return (
    <div className={`flex items-start gap-3 fade-in-up ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
      {/* Avatar */}
      <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${
        isUser
          ? 'bg-slate-900 text-white'
          : 'bg-white border border-slate-200 text-slate-500'
      }`}>
        {isUser ? (
          <span className="text-[10px] font-semibold">U</span>
        ) : (
          <Scale className="w-3.5 h-3.5" strokeWidth={1.5} />
        )}
      </div>

      {/* Content */}
      <div className={`flex flex-col gap-0.5 ${isUser ? 'items-end max-w-[80%]' : 'items-start flex-1 min-w-0'}`}>
        <span className="text-[10px] font-medium text-slate-400 px-1">
          {isUser ? 'You' : 'LegalLeap AI'}
        </span>

        {isUser ? (
          <div className="message-user px-4 py-2.5 rounded-2xl rounded-tr-sm text-sm leading-relaxed">
            {content}
          </div>
        ) : (
          <div className="message-ai-clean">
            {children ?? <p className="text-sm text-slate-700 leading-relaxed">{content}</p>}
          </div>
        )}
      </div>
    </div>
  )
}
