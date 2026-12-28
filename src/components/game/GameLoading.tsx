export default function GameLoading() {
  return (
    <div role="status" className="fixed inset-0 z-[90] grid place-items-center bg-red-950/60 text-amber-100">
      <p className="rounded-xl border border-amber-400 bg-red-950 px-5 py-3">Đang tải màn chơi…</p>
    </div>
  );
}
