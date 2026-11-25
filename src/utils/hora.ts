/** Mueve una hora "HH:MM" en `minutos` (puede ser negativo), dando la vuelta a las 24 h. */
export function moverHora(hora: string, minutos: number): string {
  const [h, m] = hora.split(':').map(Number);
  const total = (((h * 60 + m + minutos) % 1440) + 1440) % 1440;
  const dos = (n: number) => String(n).padStart(2, '0');
  return `${dos(Math.floor(total / 60))}:${dos(total % 60)}`;
}
