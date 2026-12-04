export function SkipLink({ label }: { label: string }) {
  return (
    <a
      href="#conteudo"
      className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-(--z-toast) focus:inline-flex focus:min-h-11 focus:items-center focus:rounded-control focus:bg-papel-50 focus:px-4 focus:text-sm focus:font-semibold focus:text-rio-950"
    >
      {label}
    </a>
  );
}
