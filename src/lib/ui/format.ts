/** Formats d'affichage en français (les dates sont des clés AAAA-MM-JJ, lues à midi UTC). */
const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function monthLabel(month: string, withYear = true): string {
  return capitalize(
    new Date(`${month}-15T12:00:00Z`).toLocaleDateString('fr-FR', {
      month: 'long',
      ...(withYear ? { year: 'numeric' } : {}),
      timeZone: 'UTC',
    }),
  );
}

export function longDate(date: string): string {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  });
}
