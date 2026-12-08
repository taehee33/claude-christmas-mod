export type Limit = { kind: string; percentUsed: number; resetsAt?: string }

declare module 'claude-code' {
  interface PluginState {
    'christmas-night': { limits: Shaped<Limit[]>; now: number; level: number }
  }
}
