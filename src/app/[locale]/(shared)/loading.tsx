export default function SharedLoading() {
  return (
    <div className="flex-1 p-6 md:p-8 max-w-5xl mx-auto w-full animate-pulse space-y-6">
      <div className="h-8 bg-gray-200 rounded w-1/3"></div>
      <div className="h-4 bg-gray-200 rounded w-2/3"></div>
      <div className="space-y-4 mt-8">
        {[1, 2].map((i) => (
          <div key={i} className="h-40 bg-gray-100 rounded-xl border border-gray-200 p-4"></div>
        ))}
      </div>
    </div>
  )
}
