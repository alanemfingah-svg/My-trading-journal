export function createLoadGate(): { start: () => number; isCurrent: (token: number) => boolean } {
  let current = 0;
  return {
    start() {
      current += 1;
      return current;
    },
    isCurrent(token: number) {
      return token === current;
    },
  };
}
