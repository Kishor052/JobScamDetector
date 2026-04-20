import { useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { motion, AnimatePresence } from 'framer-motion'
import { Upload, FileText, X, CheckCircle } from 'lucide-react'

/**
 * FileUpload — Drag-and-drop PDF uploader.
 *
 * @param {File|null}   file       — Current file
 * @param {Function}    onChange   — Called with File or null
 */
export default function FileUpload({ file, onChange }) {
  const onDrop = useCallback((accepted) => {
    if (accepted.length > 0) onChange(accepted[0])
  }, [onChange])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept:   { 'application/pdf': ['.pdf'] },
    maxFiles: 1,
    maxSize:  10 * 1024 * 1024, // 10 MB
  })

  const formatSize = (bytes) =>
    bytes < 1024 * 1024
      ? `${(bytes / 1024).toFixed(1)} KB`
      : `${(bytes / (1024 * 1024)).toFixed(1)} MB`

  return (
    <div className="w-full">
      <AnimatePresence mode="wait">
        {!file ? (
          <motion.div
            key="dropzone"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            {...getRootProps()}
            id="pdf-upload-zone"
            className={`
              relative cursor-pointer rounded-2xl border-2 border-dashed
              p-8 text-center transition-all duration-200
              ${isDragActive
                ? 'border-brand-500 bg-brand-500/10'
                : 'border-white/10 hover:border-brand-500/50 hover:bg-brand-500/5'
              }
            `}
          >
            <input {...getInputProps()} id="pdf-file-input" />
            <div className="flex flex-col items-center gap-3">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors ${
                isDragActive ? 'bg-brand-500/20' : 'bg-white/5'
              }`}>
                <Upload className={`w-6 h-6 ${isDragActive ? 'text-brand-400' : 'text-slate-500'}`} />
              </div>
              <div>
                <p className="text-sm text-slate-300 font-medium">
                  {isDragActive ? 'Drop your PDF here' : 'Drag & drop offer letter'}
                </p>
                <p className="text-xs text-slate-600 mt-1">
                  PDF only · Max 10 MB · <span className="text-brand-400">Browse</span>
                </p>
              </div>
            </div>
            {isDragActive && (
              <motion.div
                className="absolute inset-0 rounded-2xl border-2 border-brand-500"
                animate={{ scale: [1, 1.02, 1] }}
                transition={{ repeat: Infinity, duration: 0.8 }}
              />
            )}
          </motion.div>
        ) : (
          <motion.div
            key="file-preview"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="flex items-center justify-between gap-3 p-4 rounded-2xl glass
                       border border-safe-500/20"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-safe-500/10 flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5 text-safe-400" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-200 truncate">{file.name}</p>
                <p className="text-xs text-slate-500">{formatSize(file.size)}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <CheckCircle className="w-4 h-4 text-safe-400" />
              <button
                id="remove-pdf-btn"
                onClick={(e) => { e.stopPropagation(); onChange(null) }}
                className="p-1.5 rounded-lg hover:bg-white/10 text-slate-500 hover:text-slate-300
                           transition-colors"
                aria-label="Remove file"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
