import { AlertCircle } from 'lucide-react'

type Toast = { id: number; text: string; type?: 'info' | 'success' | 'error' }

type Props = {
  toasts: Toast[]
}

export default function Toasts({ toasts }: Props) {
  return (
    <div className="fixed right-4 top-16 space-y-2 z-50">
      {toasts.map(t => (
        <div
          key={t.id}
          className={`flex items-center gap-2 px-4 py-2 rounded shadow-lg text-sm backdrop-blur bg-black/50 border ${
            t.type === 'success'
              ? 'border-green-500 text-green-300'
              : t.type === 'error'
              ? 'border-red-500 text-red-300'
              : 'border-amber-500 text-amber-200'
          }`}
        >
          <AlertCircle className="w-4 h-4" />
          <span>{t.text}</span>
        </div>
      ))}
    </div>
  )
}
