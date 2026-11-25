/** Mueve una hora "HH:MM" en `minutos` (puede ser negativo), dando la vuelta a las 24 h. */
export function moverHora(hora: string, minutos: number): string {
  const [h, m] = hora.split(':').map(Number);
  const total = (((h * 60 + m + minutos) % 1440) + 1440) % 1440;
  const dos = (n: number) => String(n).padStart(2, '0');
  return `${dos(Math.floor(total / 60))}:${dos(total % 60)}`;
}

const dos = (n: number) => String(n).padStart(2, '0');

/** "HH:MM" de la hora local de una fecha (lo que devuelve el selector de hora de Android). */
export function horaDeFecha(d: Date): string {
  return `${dos(d.getHours())}:${dos(d.getMinutes())}`;
}

/** Fecha de hoy a la hora "HH:MM" (valor inicial del selector). Una hora inválida queda en 19:00. */
export function fechaDeHora(hora: string, base: Date = new Date()): Date {
  const m = /^(\d{2}):(\d{2})$/.exec(hora);
  const h = m ? Number(m[1]) : 19;
  const min = m ? Number(m[2]) : 0;
  const d = new Date(base);
  d.setHours(h < 24 ? h : 19, min < 60 ? min : 0, 0, 0);
  return d;
}
