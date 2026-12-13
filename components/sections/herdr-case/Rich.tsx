/**
 * Texto do content com trechos entre crases (`hh done`, `hc`): cada trecho vira <code> em mono.
 * Só formata; o texto é o do dicionário, sem mudar nada.
 */
export function Rich({ text }: { text: string }) {
  const parts = text.split("`");
  return (
    <>
      {parts.map((p, i) =>
        i % 2 ? (
          <code key={i} className="font-mono text-[0.9em] text-papel-50">
            {p}
          </code>
        ) : (
          p
        ),
      )}
    </>
  );
}
