import { useRef, useState } from 'react'
import { Upload, FileText, Image, X, AlertCircle } from 'lucide-react'

interface UploadBoxProps {
  onUpload: (file: File) => void
  disabled?: boolean
  error?: string | null
}

export default function UploadBox({ onUpload, disabled = false, error = null }: UploadBoxProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragOver, setDragOver] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)

  const handleFile = (file: File) => {
    setSelectedFile(file)
    onUpload(file)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    if (disabled) return
    setDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
    // Reset input so the same file can be re-uploaded after clear
    e.target.value = ''
  }

  const getFileIcon = (file: File) => {
    if (file.type === 'application/pdf') return <FileText className="w-4 h-4 text-slate-500" />
    return <Image className="w-4 h-4 text-slate-500" />
  }

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation()
    setSelectedFile(null)
  }

  return (
    <div className="w-full">
      <div
        onDragOver={(e) => { e.preventDefault(); if (!disabled) setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => !disabled && inputRef.current?.click()}
        className={`relative rounded-xl border-2 border-dashed p-10 text-center transition-all duration-150 ${
          disabled
            ? 'cursor-not-allowed opacity-60 border-slate-200 bg-slate-50'
            : dragOver
            ? 'cursor-pointer border-blue-400 bg-blue-50'
            : 'cursor-pointer border-slate-200 bg-[#F8FAFC] hover:border-slate-300 hover:bg-slate-50'
        }`}
      >
        {/* Upload icon */}
        <div className="flex justify-center mb-4">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
            dragOver ? 'bg-blue-100' : 'bg-white border border-slate-200'
          }`}>
            <Upload className={`w-5 h-5 transition-colors ${dragOver ? 'text-blue-600' : 'text-slate-400'}`} />
          </div>
        </div>

        <p className="text-sm font-medium text-slate-700 mb-1">
          {dragOver ? 'Drop your document here' : 'Upload legal document'}
        </p>
        <p className="text-xs text-slate-400 mb-5">
          Drag &amp; drop or click to browse
        </p>

        {/* Supported formats */}
        <div className="flex items-center justify-center gap-2 flex-wrap">
          {['PDF', 'PNG', 'JPG'].map((fmt) => (
            <span
              key={fmt}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-slate-200 text-slate-500 text-xs font-medium"
            >
              {fmt}
            </span>
          ))}
        </div>

        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.png,.jpg,.jpeg"
          className="hidden"
          onChange={handleChange}
          disabled={disabled}
        />
      </div>

      {/* Inline error */}
      {error && (
        <div className="mt-2 flex items-start gap-2 px-3 py-2.5 rounded-lg bg-red-50 border border-red-100">
          <AlertCircle className="w-3.5 h-3.5 text-red-500 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-red-600 leading-relaxed">{error}</p>
        </div>
      )}

      {/* Selected file preview */}
      {selectedFile && !error && (
        <div className="mt-2 flex items-center gap-2.5 px-3 py-2.5 rounded-lg bg-white border border-slate-200">
          {getFileIcon(selectedFile)}
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-slate-700 truncate">{selectedFile.name}</p>
            <p className="text-xs text-slate-400">{(selectedFile.size / 1024).toFixed(1)} KB</p>
          </div>
          {!disabled && (
            <button
              onClick={handleClear}
              className="p-1 rounded hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}
    </div>
  )
}
