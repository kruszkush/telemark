type PageCall = "tmZamknij" | "tmSzczytStan" | "tmSzczytBilet";

/** Woła funkcję, którą strona wystawia grze w oknie (d2jsp/strona.js, szczyt.js); poza stroną nic nie robi. */
export function callPage(name: PageCall, ...args: unknown[]): void {
  try {
    const fn: unknown = Reflect.get(window.parent, name);
    if (typeof fn === "function") Reflect.apply(fn, undefined, args);
  } catch {
    // Gra otwarta poza stroną licznika: nie ma komu powiedzieć.
  }
}
