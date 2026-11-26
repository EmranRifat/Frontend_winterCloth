import AdminSidebar from "./AdminSidebar";


export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-50">
      <AdminSidebar />

      <div className="ml-64 min-h-screen">
        {/* <AdminHeader /> */}

        <main className="p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
