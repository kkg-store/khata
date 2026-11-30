"use client";

import { OwnerShell, type OwnerShellProps } from "@/components/shell/OwnerShell";
import { CustomerShell } from "@/components/shell/CustomerShell";
import { AdminShell } from "@/components/shell/AdminShell";
import { useShellContext } from "@/components/shell/ShellContext";

export function AppShell(props: OwnerShellProps) {
  const { hasShell } = useShellContext();
  if (hasShell) {
    return <>{props.children}</>;
  }

  // Automatic role-based shell dispatch
  if (props.user.role === "CUSTOMER") {
    return (
      <CustomerShell
        branding={props.branding}
        lang={props.lang}
        urduFont={props.urduFont}
        user={{
          name: props.user.name,
          email: props.user.email,
        }}
        pageTitle={props.pageTitle}
      >
        {props.children}
      </CustomerShell>
    );
  }

  if (props.user.role === "SUPER_ADMIN") {
    return (
      <AdminShell
        user={props.user}
        lang={props.lang}
        pageTitle={props.pageTitle}
      >
        {props.children}
      </AdminShell>
    );
  }

  return <OwnerShell {...props} />;
}

export { OwnerShell, CustomerShell, AdminShell };
export default AppShell;
