export const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function withBase(path: string) {
  const suffix = path.startsWith("/") ? path : `/${path}`;
  return `${basePath}${suffix}`;
}

export function listHref(listId: string, section?: "profil" | "tirage" | "demandes") {
  const path = section ? `/liste/${section}` : "/liste";
  return `${path}?id=${encodeURIComponent(listId)}`;
}
