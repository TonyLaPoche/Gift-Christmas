type InstallPrompt = {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

let deferred: InstallPrompt | null = null;
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

export function stashInstallPrompt(event: InstallPrompt) {
  deferred = event;
  notify();
}

export function currentInstallPrompt() {
  return deferred;
}

export function clearInstallPrompt() {
  deferred = null;
  notify();
}

export function subscribeInstallPrompt(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
