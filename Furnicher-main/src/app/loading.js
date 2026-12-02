export default function Loading() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-[#f8f6f3] px-4 py-16">
      <div className="w-full max-w-[540px] text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-[#d9c3b1] bg-white shadow-[0_10px_30px_rgba(0,0,0,0.08)]">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#ead9cb] border-t-[#c09578]" />
        </div>

        <h2 className="mt-8 text-[34px] font-semibold text-[#171717]">
          Loading
        </h2>
        <p className="mt-3 text-[17px] text-[#5c6773]">
          Please wait while we prepare the furniture collection for you.
        </p>

        <div className="mx-auto mt-10 h-2 w-full max-w-[360px] overflow-hidden rounded-full bg-[#efe6df]">
          <div className="h-full w-1/2 animate-pulse rounded-full bg-[#c09578]" />
        </div>
      </div>
    </div>
  );
}
