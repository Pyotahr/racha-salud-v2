/** Números con separador de miles de Chile (12.345). */
export const miles = (n: number) => n.toLocaleString('es-CL');

/** Texto amable y sin culpa, uno solo por hábito (Ghose 2021: los avisos insistentes bajaron la adherencia). */
export const textoRecordatorio = (nombre: string) => `¿Te acomoda ahora «${nombre}»? Si hoy no se puede, mañana sigue.`;
