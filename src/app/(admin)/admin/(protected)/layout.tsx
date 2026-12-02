import { Suspense, type ReactNode } from "react";
import { AdminAccessGate } from "@/modules/admin/components/admin-access-gate";
import { AdminFrame } from "@/modules/admin/components/admin-frame";
export default function ProtectedAdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <p role="status" className="sr-only">
          Checking your sign-in
        </p>
      }
    >
      <AdminAccessGate>
        <AdminFrame>{children}</AdminFrame>
      </AdminAccessGate>
    </Suspense>
  );
}
