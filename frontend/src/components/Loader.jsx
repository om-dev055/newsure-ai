export default function Loader({ text = 'Loading…' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-20">
      <div className="relative w-12 h-12">
        <div className="absolute inset-0 rounded-full border-2 border-primary-500/20" />
        <div className="absolute inset-0 rounded-full border-2 border-transparent
                        border-t-primary-500 animate-spin" />
      </div>
      <p className="text-gray-400 text-sm">{text}</p>
    </div>
  )
}
