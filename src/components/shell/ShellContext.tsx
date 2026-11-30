"use client";

import React, { createContext, useContext } from "react";

interface ShellContextValue {
  hasShell: boolean;
  shellType?: "owner" | "customer" | "admin";
}

const ShellContext = createContext<ShellContextValue>({ hasShell: false });

export function ShellProvider({
  shellType,
  children,
}: {
  shellType?: "owner" | "customer" | "admin";
  children: React.ReactNode;
}) {
  return (
    <ShellContext.Provider value={{ hasShell: true, shellType }}>
      {children}
    </ShellContext.Provider>
  );
}

export function useShellContext() {
  return useContext(ShellContext);
}
