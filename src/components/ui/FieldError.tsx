export default function FieldError({ id, message }: { id: string; message: string }) {
  return (
    <p id={id} role="alert" className="flex items-start gap-1.5 text-left text-[11px] leading-4 text-red-600">
      <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor"
        className="mt-0.5 size-3 shrink-0 text-zinc-700" strokeLinecap="round">
        <path d="M7 2.5a1.15 1.15 0 0 1 2 0l6 10.4a1 1 0 0 1-.9 1.5H1.9a1 1 0 0 1-.9-1.5Z" />
        <path d="M8 6v3.5M8 12v.2" />
      </svg>
      {message}
    </p>
  );
}
