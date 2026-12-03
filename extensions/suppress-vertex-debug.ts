import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";

const VERTEX_PRECEDENCE_DEBUG =
  /^The (?:user provided |project\/location ).* will take precedence over the .* from the environment variables?\.$/;

const PATCHED = Symbol.for("pi.suppressVertexDebug");

function patchConsoleDebug(): void {
  const current = console.debug as typeof console.debug & { [PATCHED]?: boolean };
  if (current[PATCHED]) return;

  const original = console.debug.bind(console);
  const wrapped = ((...args: unknown[]) => {
    if (typeof args[0] === "string" && VERTEX_PRECEDENCE_DEBUG.test(args[0])) {
      return;
    }
    original(...args);
  }) as typeof console.debug & { [PATCHED]?: boolean };
  wrapped[PATCHED] = true;
  console.debug = wrapped;
}

export default function suppressVertexDebug(_pi: ExtensionAPI): void {
  patchConsoleDebug();
}
