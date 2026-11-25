/**
 * Tamaño de letra elegido en la app (onboarding y Perfil). Se multiplica con la letra del sistema,
 * que se topa en TOPE_SISTEMA: así nadie llega a tamaños que rompen la interfaz, y "Muy grande"
 * con la letra del sistema al tope da 1,35 × 1,5 ≈ 2,0 (el 200 % de WCAG 1.4.4). Ver DECISIONES.
 */
export type EscalaLetra = 'normal' | 'grande' | 'muy-grande';

export const ESCALAS_LETRA: readonly { id: EscalaLetra; nombre: string; factor: number }[] = [
  { id: 'normal', nombre: 'Normal', factor: 1 },
  { id: 'grande', nombre: 'Grande', factor: 1.2 },
  { id: 'muy-grande', nombre: 'Muy grande', factor: 1.35 },
];

/** Tope de la letra del sistema (Ajustes → Pantalla → Tamaño de fuente). */
export const TOPE_SISTEMA = 1.5;

export function normalizarEscala(v: unknown): EscalaLetra {
  return ESCALAS_LETRA.some(e => e.id === v) ? (v as EscalaLetra) : 'normal';
}

export function factorDe(e: EscalaLetra): number {
  return ESCALAS_LETRA.find(x => x.id === e)?.factor ?? 1;
}

/** Tamaño y alto de línea escalados de un estilo ya aplanado; null si no hay nada que escalar. */
export function escalarFuente(estilo: { fontSize?: number; lineHeight?: number } | undefined, factor: number):
  { fontSize: number; lineHeight?: number } | null {
  if (factor === 1 || !estilo?.fontSize) return null;
  const r: { fontSize: number; lineHeight?: number } = { fontSize: Math.round(estilo.fontSize * factor) };
  if (estilo.lineHeight) r.lineHeight = Math.round(estilo.lineHeight * factor);
  return r;
}
