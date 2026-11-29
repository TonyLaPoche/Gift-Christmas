const KEY = "ssg-pending-code";

export function rememberCode(code: string) {
  if (code.length < 6) return;
  sessionStorage.setItem(KEY, code);
}

export function peekCode() {
  return sessionStorage.getItem(KEY) ?? "";
}

export function clearCode() {
  sessionStorage.removeItem(KEY);
}
