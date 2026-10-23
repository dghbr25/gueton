export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6 py-16 text-slate-100">
      <section aria-labelledby="page-title" className="w-full max-w-2xl rounded-2xl border border-slate-800 bg-slate-900 p-8 shadow-2xl sm:p-12">
        <p className="mb-4 text-sm font-medium uppercase tracking-[0.2em] text-cyan-400">Gueton</p>
        <h1 id="page-title" className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Fundação pronta
        </h1>
        <p className="mt-5 max-w-xl text-lg leading-8 text-slate-300">
          O projeto Next.js está configurado com TypeScript, App Router, Tailwind CSS e ESLint.
        </p>
        <p className="mt-4 text-sm leading-6 text-slate-400">
          Loja, autenticação e integrações serão implementadas em etapas futuras.
        </p>
      </section>
    </main>
  );
}
