export default function AdminLoading() {
  return (
    <div className="flex-1 p-6 md:p-8 max-w-7xl mx-auto w-full animate-pulse space-y-6">
      <div className="h-8 bg-gray-200 rounded w-1/4 mb-8"></div>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-24 bg-gray-100 rounded-xl border border-gray-200 p-4"></div>
        ))}
      </div>
      <div className="h-96 bg-gray-100 rounded-xl border border-gray-200 p-4"></div>
    </div>
  )
}
