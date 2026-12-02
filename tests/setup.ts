import { AsyncLocalStorage } from "node:async_hooks";
(globalThis as any).AsyncLocalStorage = AsyncLocalStorage;
(process.env as Record<string, string | undefined>).NODE_ENV = "test";
