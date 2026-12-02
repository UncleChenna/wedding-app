import type { ReactNode } from "react";
import { appRoutes } from "@/modules/shared/lib/routes";
import { AdminNavLink } from "./admin-nav-link";

/** Sections that have a page. */
export const adminSections = [
  { href: appRoutes.admin.path, label: "Control room", exact: true },
  { href: appRoutes.adminGuests.path, label: appRoutes.adminGuests.label, exact: false },
  {
    href: appRoutes.adminLinkRequests.path,
    label: appRoutes.adminLinkRequests.label,
    exact: false,
  },
  { href: appRoutes.adminSharing.path, label: appRoutes.adminSharing.label, exact: false },
  { href: appRoutes.adminDesign.path, label: appRoutes.adminDesign.label, exact: false },
  { href: appRoutes.adminMenu.path, label: appRoutes.adminMenu.label, exact: false },
  { href: appRoutes.adminStaff.path, label: appRoutes.adminStaff.label, exact: false },
  { href: appRoutes.adminScans.path, label: appRoutes.adminScans.label, exact: false },
  { href: appRoutes.adminHealth.path, label: appRoutes.adminHealth.label, exact: false },
  { href: appRoutes.adminSettings.path, label: appRoutes.adminSettings.label, exact: false },
] as const;

/**
 * Protected admin frame: event name, section nav and sign-out. Bottom bar on phones, sidebar from `md`.
 * Access is checked by the layout.
 */
export function AdminShell({
  eventName,
  children,
  currentPath,
}: {
  eventName: string;
  children: ReactNode;
  /** Preview only: the section to mark current. */
  currentPath?: string;
}) {
  return (
    <div className="flex min-h-dvh flex-col md:flex-row [&_.text-base]:text-lg [&_.text-sm]:text-lg [&_.type-label]:text-lg [&_:is(input,select,textarea,button,a)]:scroll-mb-56 md:[&_:is(input,select,textarea,button,a)]:scroll-mb-0 [&_label]:text-lg">
      {/* Keep the 18px operational minimum. */}
      <header
        data-admin-chrome
        className="flex items-start justify-between gap-4 border-b border-border px-6 py-4 md:hidden"
      >
        <div className="min-w-0">
          <p className="type-label text-primary">Wedding control room</p>
          <p className="mt-1 font-display text-2xl leading-tight">{eventName}</p>
        </div>
        {/* On phones sign-out sits here, away from the bottom bar. */}
        <div className="shrink-0">
          <AdminNavLink
            href={appRoutes.adminSignOut.path}
            label={appRoutes.adminSignOut.label}
            exact
            currentPath={currentPath}
          />
        </div>
      </header>
      <nav
        data-admin-chrome
        aria-label="Admin"
        className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-background px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] md:sticky md:top-0 md:h-dvh md:w-64 md:shrink-0 md:border-t-0 md:border-r md:px-4 md:py-8"
      >
        <div className="hidden md:block md:px-3">
          <p className="type-label text-primary">Wedding control room</p>
          <p className="mt-2 font-display text-2xl leading-tight">{eventName}</p>
        </div>
        <ul className="flex gap-1 overflow-x-auto md:mt-10 md:grid md:grid-cols-1 md:gap-2 md:overflow-visible">
          {adminSections.map((section) => (
            <li key={section.href} className="shrink-0 whitespace-nowrap md:whitespace-normal">
              <AdminNavLink
                href={section.href}
                label={section.label}
                exact={section.exact}
                currentPath={currentPath}
              />
            </li>
          ))}
          <li className="hidden md:mt-8 md:block">
            <AdminNavLink
              href={appRoutes.adminSignOut.path}
              label={appRoutes.adminSignOut.label}
              exact
              currentPath={currentPath}
            />
          </li>
        </ul>
      </nav>
      {/* Leave room for the compact phone navigation and safe area. */}
      <div className="min-w-0 flex-1 pb-[calc(5rem+env(safe-area-inset-bottom))] md:pb-0">
        {children}
      </div>
    </div>
  );
}
