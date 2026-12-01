export default function LoadingProduct() {
  return (
    <main className="mx-auto grid max-w-6xl animate-pulse gap-10 px-6 py-10 sm:px-10 lg:grid-cols-[1.05fr_.95fr]" aria-busy="true" aria-label="Carregando produto">
      <div>
        <div className="min-h-[28rem] rounded-[2rem] bg-[var(--brown)]/10" />
        <div className="mt-8 h-32 rounded-3xl bg-[var(--brown)]/10" />
      </div>
      <div>
        <div className="h-4 w-28 rounded bg-[var(--brown)]/10" />
        <div className="mt-4 h-12 max-w-md rounded bg-[var(--brown)]/10" />
        <div className="mt-4 h-4 max-w-sm rounded bg-[var(--brown)]/10" />
        <div className="mt-7 h-[30rem] rounded-3xl bg-[var(--brown)]/10" />
      </div>
    </main>
  );
}
