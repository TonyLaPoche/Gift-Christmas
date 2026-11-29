export function displayName(member: { firstName: string; lastName: string }) {
  const full = `${member.firstName} ${member.lastName}`.trim();
  return full || "Profil à compléter";
}

export function initials(member: { firstName: string; lastName: string }) {
  const first = member.firstName.trim().charAt(0);
  const last = member.lastName.trim().charAt(0);
  const letters = `${first}${last}`.toLocaleUpperCase("fr");
  return letters || "?";
}

export function formatBudget(amount: number) {
  if (!amount) return "Budget non défini";
  return `${new Intl.NumberFormat("fr-FR").format(amount)}\u00a0€ / personne`;
}

export function delay(ms: number) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}
