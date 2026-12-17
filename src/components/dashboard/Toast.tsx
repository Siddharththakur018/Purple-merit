export default function Toast({ message }: { message: string }) {
  return (
    <div
      role="status"
      className="fixed right-6 bottom-6 z-50 rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white shadow-xl"
    >
      {message}
    </div>
  );
}
