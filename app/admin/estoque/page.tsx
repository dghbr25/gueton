const rows = [
  ["Caneca Afeto", "SKU-CANECA-AFETO", "24", "10", "14", "Disponível"],
  ["Quadro Memória", "SKU-QUADRO-MEMORIA", "8", "10", "-2", "Repor estoque"],
  ["Chaveiro Seu Jeito", "SKU-CHAVEIRO-NOME", "6", "5", "1", "Disponível"],
];

export default function Estoque() {
  return (
    <>
      <Head title="Estoque" intro="Visão demonstrativa de itens disponíveis e reservas." />
      <div className="mb-5 rounded-xl border border-[#c8923e]/40 bg-[#fff8e9] p-4 text-sm">
        Os saldos abaixo são fictícios. Movimentações reais e integrações ainda não estão habilitadas.
      </div>
      <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
        <table className="w-full min-w-[650px] text-left text-sm">
          <thead>
            <tr className="border-b text-xs uppercase text-[var(--brown-soft)]">
              <th className="p-4">Produto</th>
              <th className="p-4">Disponível</th>
              <th className="p-4">Mínimo</th>
              <th className="p-4">Reservado</th>
              <th className="p-4">Situação</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr className="border-b last:border-0" key={row[1]}>
                <td className="p-4 font-bold">
                  {row[0]}
                  <div className="text-xs font-normal text-[var(--brown-soft)]">{row[1]}</div>
                </td>
                <td className="p-4">{row[2]}</td>
                <td className="p-4">{row[3]}</td>
                <td className="p-4">{row[4]}</td>
                <td className="p-4">
                  <span
                    className={
                      row[5] === "Disponível"
                        ? "rounded-full bg-[#e8f0ee] px-2 py-1 text-xs"
                        : "rounded-full bg-[#fff0d2] px-2 py-1 text-xs"
                    }
                  >
                    {row[5]}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function Head({ title, intro }: { title: string; intro: string }) {
  return (
    <header className="mb-7">
      <p className="mb-2 text-xs font-bold uppercase tracking-[.2em] text-[var(--gold)]">Operação</p>
      <h1 className="text-3xl font-bold">{title}</h1>
      <p className="mt-2 text-[var(--brown-soft)]">{intro}</p>
    </header>
  );
}
