export default function Loading() {
  return (
    <main className="bg-white">
      <section className="border-b border-[#ededed] bg-[#f8f5f2] py-10">
        <div className="mx-auto max-w-7xl px-4 lg:px-6">
          <div className="h-4 w-72 animate-pulse bg-[#e7ddd6]" />
        </div>
      </section>
      <section className="py-12 md:py-16">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 lg:grid-cols-2 lg:px-6">
          <div className="aspect-[1.2/1] animate-pulse bg-[#f1f1f1]" />
          <div className="space-y-5">
            <div className="h-4 w-32 animate-pulse bg-[#f1f1f1]" />
            <div className="h-12 w-3/4 animate-pulse bg-[#f1f1f1]" />
            <div className="h-28 w-full animate-pulse bg-[#f1f1f1]" />
          </div>
        </div>
      </section>
    </main>
  );
}
