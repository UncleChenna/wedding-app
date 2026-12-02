/** Shell for admin and sign-in pages; protected content checks access itself. */
export default function AdminLayout({ children }: LayoutProps<"/">) {
  return <div className="flex min-h-dvh flex-col">{children}</div>;
}
