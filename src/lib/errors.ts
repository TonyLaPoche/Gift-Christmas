const AUTH_MESSAGES: Record<string, string> = {
  "auth/invalid-email": "Cette adresse e-mail n’est pas valide.",
  "auth/user-disabled": "Ce compte a été désactivé.",
  "auth/user-not-found": "E-mail ou mot de passe incorrect.",
  "auth/wrong-password": "E-mail ou mot de passe incorrect.",
  "auth/invalid-credential": "E-mail ou mot de passe incorrect.",
  "auth/email-already-in-use": "Un compte existe déjà avec cet e-mail.",
  "auth/weak-password": "Choisis un mot de passe d’au moins 8 caractères.",
  "auth/too-many-requests": "Trop de tentatives. Réessaie dans quelques minutes.",
  "auth/network-request-failed": "Pas de réseau. Réessaie dans un instant.",
};

export function appError(error: unknown, fallback: string) {
  if (typeof error === "object" && error && "code" in error) {
    const code = String(error.code);
    if (AUTH_MESSAGES[code]) return AUTH_MESSAGES[code];
    if (code === "permission-denied") return "Cette action n’est pas autorisée.";
    if (code === "unavailable" || code === "deadline-exceeded") {
      return "La connexion a lâché. Réessaie dans un instant.";
    }
  }

  if (error instanceof Error && error.message && !error.message.startsWith("Firebase")) {
    return error.message;
  }

  return fallback;
}
