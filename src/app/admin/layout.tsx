// Removed unused import

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex-1 bg-slate-50 min-h-screen">
      {children}
    </div>
  );
}