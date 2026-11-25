import type {
  Condicion, CondicionId, Evidencia, HabitoRecomendado, PrincipioDiseno,
} from '../types/catalogo.ts';

/**
 * Catálogo de evidencia de Racha Salud.
 *
 * Única fuente: docs/investigacion/notebooklm-respuestas.md (cifras) y bibliografia.md (referencias).
 * Toda cifra es "dato del estudio" y está listada en docs/estado/VERIFICAR.md para confirmarla en el PDF.
 *
 * Es un módulo estático: se carga con el paquete, no lee disco ni red y no se copia por pantalla.
 * Reglas aplicadas:
 * - Seguridad clínica: insulina, déficit calórico y proteína van como "conversar", sin meta numérica.
 * - Eficiencia: solo el podómetro del sistema, con la app abierta (usePasos); los hábitos se marcan a mano.
 */

export const AVISO_MEDICO = 'No reemplaza la indicación de tu equipo de salud.';

export const AVISO_DATOS =
  'Tu condición de salud se guarda solo en este teléfono y se usa únicamente para elegir recomendaciones. ' +
  'Puedes cambiarla o borrarla cuando quieras.';

export const META_CONVERSAR = 'Conversa esto con tu equipo de salud';

/** Todas las fuentes son preprints (medRxiv o arXiv). Se muestra en cada ficha. */
export const AVISO_PREPRINT = 'Preprint: el estudio todavía no tiene revisión de pares.';

/** Meta semanal sugerida cuando el estudio no fija una frecuencia (rachas flexibles, conclusión transversal 1). */
export const DIAS_SEMANA_POR_DEFECTO = 5;

export const CONDICIONES: readonly Condicion[] = [
  { id: 'dm1', nombre: 'Diabetes tipo 1', descripcion: 'Monitoreo de glucosa y registro diario.' },
  { id: 'dm2', nombre: 'Diabetes tipo 2', descripcion: 'Actividad física y alimentación.' },
  { id: 'hipertension', nombre: 'Hipertensión', descripcion: 'Presión arterial alta.' },
  { id: 'movilidad', nombre: 'Movilidad reducida o discapacidad', descripcion: 'Incluye uso de silla de ruedas y baja visión.' },
  { id: 'adultos-mayores', nombre: 'Persona mayor', descripcion: 'Prevención de caídas y fragilidad.' },
  { id: 'obesidad', nombre: 'Sobrepeso u obesidad', descripcion: 'Alimentación y actividad física.' },
  { id: 'epoc', nombre: 'EPOC', descripcion: 'Enfermedad pulmonar obstructiva crónica.' },
  { id: 'salud-mental', nombre: 'Salud mental', descripcion: 'Síntomas de depresión o ansiedad.' },
  { id: 'general', nombre: 'Ninguna o prefiero no decirlo', descripcion: 'Hábitos para cualquier adulto. Se muestran siempre.' },
];

export const CONDICION_POR_ID: ReadonlyMap<CondicionId, Condicion> = new Map(CONDICIONES.map(c => [c.id, c]));

// Evidencias que se citan en más de un hábito.
const CHONG_VILPA: Evidencia = {
  refId: 'chong-2026', autorAnio: 'Chong 2026', tipoEstudio: 'Cohorte prospectiva (UK Biobank)',
  muestra: 'adultos de 40 a 69 años, sin diabetes, que no hacían ejercicio',
  hallazgo: 'Una mediana de 3,9 min al día de actividad intensa en ráfagas de hasta 1 min se asoció a 36 % menos riesgo de diabetes tipo 2 (HR 0,64), frente a no hacerla.',
};
const ZHANG_VILPA: Evidencia = {
  refId: 'zhang-2026', autorAnio: 'Zhang 2026', tipoEstudio: 'Cohorte prospectiva (UK Biobank)',
  muestra: 'n = 19.962, adultos que no hacían ejercicio',
  hallazgo: '4,1 min al día en ráfagas de 1 min se asociaron a 30 % menos riesgo de desarrollar depresión (HR 0,70) y 21 % menos de ansiedad (HR 0,79).',
};
const CHALISE_SUENO: Evidencia = {
  refId: 'chalise-2026', autorAnio: 'Chalise 2026', tipoEstudio: 'Transversal', muestra: 'n = 3.556, adultos de 46 años, Finlandia',
  hallazgo: 'Un horario de sueño más irregular se asoció a más síntomas de ansiedad; con la depresión, solo al considerar el tiempo sedentario.',
};

const h = (x: Omit<HabitoRecomendado, 'tipo' | 'diasSemana' | 'semanalDelEstudio'> &
  Partial<Pick<HabitoRecomendado, 'diasSemana' | 'semanalDelEstudio'>>): HabitoRecomendado => ({
  tipo: 'habito',
  diasSemana: DIAS_SEMANA_POR_DEFECTO,
  semanalDelEstudio: false,
  ...x,
});

const conversar = (x: Omit<HabitoRecomendado, 'tipo' | 'meta' | 'diasSemana' | 'semanalDelEstudio'>): HabitoRecomendado => ({
  tipo: 'conversar',
  meta: META_CONVERSAR,
  diasSemana: 0,
  semanalDelEstudio: false,
  ...x,
});

export const CATALOGO: readonly HabitoRecomendado[] = [
  // ── Población general ──────────────────────────────────────────────
  h({
    id: 'rafagas-intensas', condiciones: ['general', 'salud-mental'],
    comoSeLogra: {
      refId: 'zhang-2026', paginas: "Zhang p. 3, 8, 17-18; Chong p. 3, 8", otrasRefIds: ['chong-2026'],
      pasos: [
        "Busca momentos del día para subir el ritmo: escaleras, subida o paso rápido.",
        "Hazlo en ráfagas cortas, de hasta 1 minuto cada una.",
        "Suma de a poco, hasta unos 4 minutos en total en el día.",
        "Elige una señal fija de tu rutina, como las escaleras al llegar, para repetirlo.",
        "Mantenlo día a día, partiendo a tu ritmo.",
      ],
    },
    nombre: 'Ráfagas de actividad intensa', meta: '4 min al día, en ráfagas de hasta 1 min', unidad: 'min',
    descripcion: 'Un minuto de esfuerzo, como subir escaleras a buen ritmo, varias veces al día. Se suman de a poco.',
    precaucion: 'Son estudios observacionales en adultos que no hacían ejercicio: muestran una asociación, no prueban la causa. Los 4 min son lo observado, no una dosis probada. Empieza de a poco.',
    evidencia: [CHONG_VILPA, ZHANG_VILPA],
  }),
  h({
    id: 'movimiento-ratos-cortos', condiciones: ['general'],
    comoSeLogra: {
      refId: 'chong-2026', paginas: "p. 3, 5, 8, 16-17",
      pasos: [
        "Reparte tu actividad en ratos cortos de hasta 3 minutos.",
        "Aprovecha tareas del día: escaleras, caminar al paradero, jardín o cargar bolsas.",
        "Suma unos 25 minutos en el día, partiendo de a poco.",
        "No necesitas pasar de unas 56 ráfagas diarias.",
        "Repítelo todos los días, más que hacerlo un día suelto.",
      ],
    },
    nombre: 'Moverse en ratos cortos', meta: '25 min al día, en ratos de hasta 3 min', unidad: 'min',
    descripcion: 'Actividad moderada o intensa repartida en el día: caminar rápido, cargar bolsas, subir escaleras.',
    precaucion: 'Estudio observacional en adultos sin diabetes que no hacían ejercicio. El beneficio se estanca cerca de 56 ráfagas diarias: no hace falta más.',
    evidencia: [{
      refId: 'chong-2026', autorAnio: 'Chong 2026', tipoEstudio: 'Cohorte prospectiva (UK Biobank)',
      muestra: 'adultos de 40 a 69 años, sin diabetes, que no hacían ejercicio',
      hallazgo: 'Una mediana de 25,3 min al día en ráfagas de hasta 3 min se asoció a 46 % menos riesgo de diabetes tipo 2 (HR 0,54), frente a 3,9 min al día.',
    }],
  }),
  h({
    id: 'sueno-regular', condiciones: ['general', 'salud-mental'],
    comoSeLogra: {
      refId: 'chalise-2026', paginas: "p. 4, 9, 24",
      pasos: [
        "Acuéstate cada noche a una hora parecida.",
        "Levántate cada día a una hora parecida.",
        "Cuida que sea estable la hora en que duermes, no solo cuántas horas duermes.",
      ],
    },
    nombre: 'Horario de sueño regular', meta: 'Acostarte y levantarte a la misma hora',
    descripcion: 'El estudio midió la regularidad del horario de sueño.',
    precaucion: 'Es un estudio transversal: muestra una asociación, no prueba la causa.',
    evidencia: [CHALISE_SUENO],
  }),

  // ── Diabetes tipo 1 ────────────────────────────────────────────────
  h({
    id: 'cgm-tiempo-activo', condiciones: ['dm1'],
    comoSeLogra: {
      refId: 'marban-castro-2026', paginas: "p. 6, 10, 13, 21",
      pasos: [
        "Lleva el sensor puesto el tiempo que te indicó tu equipo de salud.",
        "Escanéalo al menos cada 8 horas.",
        "Revisa que el sensor siga bien pegado y que el escaneo funcione.",
        "Pide a tu equipo que te explique para qué sirve escanear seguido.",
        "Marca cada día que lo llevaste, apuntando a pasar del 70 % del tiempo.",
      ],
    },
    nombre: 'Llevar el sensor de glucosa', meta: 'Sensor activo al menos el 70 % del tiempo indicado',
    descripcion: 'Si usas un monitor continuo de glucosa (CGM), marca los días en que lo llevaste según lo indicado. La app no se conecta al sensor.',
    precaucion: 'El uso continuo resultó más exigente que el periódico (2 semanas cada 3 meses). Se estudió en Sudáfrica, en personas con diabetes muy descompensada (HbA1c ≥ 10 %).',
    notaSeguridad: 'El tipo de sensor y cómo usarlo lo define tu equipo de salud.',
    evidencia: [{
      refId: 'marban-castro-2026', autorAnio: 'Marbán-Castro 2026', tipoEstudio: 'Ensayo clínico aleatorizado pragmático de 3 grupos',
      hallazgo: 'Con uso periódico el sensor estuvo activo 69 % del tiempo previsto, frente a 55 % con uso continuo; 52 % alcanzó la meta de ≥ 70 %, frente a 34 %.',
    }],
  }),
  h({
    id: 'glucosa-al-acostarse', condiciones: ['dm1'],
    comoSeLogra: {
      refId: 'roquemen-echeverri-2026', paginas: "p. 3, 5-7",
      pasos: [
        "Mide tu glucosa justo antes de acostarte.",
        "Si hiciste actividad física tarde, no te saltes la medición.",
        "Pregunta a tu equipo de salud qué hacer según el valor que te salga.",
      ],
    },
    nombre: 'Medir la glucosa antes de dormir', meta: '1 medición al acostarte', unidad: 'mediciones',
    descripcion: 'La medición al acostarte ayuda a anticipar una baja durante la noche.',
    precaucion: 'Es un modelo de IA con 20 adultos; sus sugerencias no se probaron en personas.',
    notaSeguridad: 'Qué hacer con el valor (colación o corrección) lo define tu equipo de salud.',
    evidencia: [{
      refId: 'roquemen-echeverri-2026', autorAnio: 'Roquemen-Echeverri 2026', tipoEstudio: 'Análisis con modelo de IA explicable (datos de un estudio cruzado)',
      muestra: '20 adultos, 502 noches',
      hallazgo: 'La glucosa al acostarse fue el factor que más pesó en la predicción de hipoglucemia nocturna: los valores más bajos se asociaron a más riesgo.',
    }],
  }),
  conversar({
    id: 'coordinar-comidas-insulina', condiciones: ['dm1'],
    nombre: 'Coordinar comidas e insulina',
    descripcion: 'Cuándo y cuánto dosificar en cada comida lo define tu equipo de salud.',
    precaucion: 'Es una simulación por computador; los autores advierten que no es un protocolo de tratamiento.',
    evidencia: [{
      refId: 'khamesian-2026', autorAnio: 'Khamesian 2026', tipoEstudio: 'Simulación con aprendizaje por refuerzo', muestra: 'datos de 25 personas',
      hallazgo: 'En la simulación, seguir todas las acciones que recomendaba el algoritmo dio 84,4 % del tiempo en rango; seguir la mitad, 68,5 %.',
    }],
  }),
  conversar({
    id: 'plan-post-hipoglucemia', condiciones: ['dm1'],
    nombre: 'Plan para después de una hipoglucemia',
    descripcion: 'Después de una baja larga, la glucosa puede quedar más inestable hasta 48 horas. Pregunta a tu equipo cómo vigilarla.',
    precaucion: 'Lo de más de 40 min sale de revisar casos individuales (6 + 6 personas), no del análisis de todo el grupo.',
    evidencia: [{
      refId: 'zafar-2025', autorAnio: 'Zafar 2025', tipoEstudio: 'Cohorte observacional (T1DEXI)', muestra: 'n = 498 adultos',
      hallazgo: 'La variabilidad de la glucosa aumentó hasta 48 h alrededor de una hipoglucemia; en los casos revisados, las bajas de más de 40 min prolongaron el tiempo bajo rango.',
    }],
  }),

  // ── Diabetes tipo 2 ────────────────────────────────────────────────
  h({
    id: 'caminar-tras-comer', condiciones: ['dm2'],
    comoSeLogra: {
      refId: 'sharma-2026', paginas: "p. 6",
      pasos: [
        "Elige una actividad que calce con tus tareas del día, como caminar.",
        "Camina entre 15 y 30 minutos antes y después de tus dos comidas principales.",
        "Anota cada día en un cuaderno cuánto ejercicio hiciste.",
      ],
    },
    nombre: 'Caminar después de comer', meta: '15 a 30 min antes y después de las 2 comidas principales', unidad: 'min',
    descripcion: 'Una caminata corta alrededor del almuerzo y la cena.',
    precaucion: 'Es el efecto de un programa completo (dieta, actividad y ajuste supervisado de medicamentos), no de este hábito por separado. La baja de peso fue modesta (−1,25 kg).',
    evidencia: [{
      refId: 'sharma-2026', autorAnio: 'Sharma 2026', tipoEstudio: 'Ensayo piloto aleatorizado por clústeres, abierto, de 3 meses',
      muestra: 'n = 353, India rural',
      hallazgo: 'A los 3 meses, la presión sistólica (mediana) fue 129,5 mmHg en el grupo del programa, frente a 135 mmHg en el grupo control.',
    }],
  }),
  h({
    id: 'tres-comidas', condiciones: ['dm2'],
    comoSeLogra: {
      refId: 'sharma-2026', paginas: "p. 6",
      pasos: [
        "Haz 3 comidas al día y no piques entre ellas.",
        "Anota en un cuaderno a qué hora comiste y qué comiste.",
        "Evita los alimentos ultraprocesados.",
      ],
    },
    nombre: 'Tres comidas sin picoteo', meta: '3 comidas y ninguna colación al día', unidad: 'comidas',
    descripcion: 'Comer a horas fijas y evitar picar entre comidas.',
    precaucion: 'Es el efecto de un programa completo que incluía este hábito y ajuste supervisado de medicamentos. La remisión (5,1 %) no fue distinta a la del grupo control.',
    notaSeguridad: 'Si usas insulina u otros medicamentos que bajan la glucosa, conversa este cambio con tu equipo de salud antes de dejar las colaciones.',
    evidencia: [{
      refId: 'sharma-2026', autorAnio: 'Sharma 2026', tipoEstudio: 'Ensayo piloto aleatorizado por clústeres, abierto, de 3 meses',
      muestra: 'n = 353, India rural',
      hallazgo: 'A los 3 meses, la HbA1c (mediana) fue 7,9 % en el grupo del programa, frente a 8,6 % en el grupo control; partía en 9,5 %.',
    }],
  }),
  h({
    id: 'aerobico-30', condiciones: ['dm2'],
    comoSeLogra: {
      refId: 'bondzie-2026', paginas: "p. 4, 6",
      pasos: [
        "Apunta a 150 minutos de actividad moderada a intensa por semana.",
        "Cuenta como actividad caminar, hacer jardinería o los quehaceres de la casa.",
        "Si puedes, suma ejercicio estructurado, como ejercicio aeróbico o de fuerza.",
      ],
    },
    nombre: 'Ejercicio aeróbico', meta: '30 min al día, 5 días a la semana', unidad: 'min',
    descripcion: 'Caminar rápido, pedalear o nadar. Los 150 min por semana son la recomendación de las guías que cita el estudio; repartirlos en 5 días es sugerencia de la app.',
    precaucion: 'Las cifras combinan ejercicio, dieta y educación en 10 estudios de África Occidental, muy distintos entre sí. La certeza de la evidencia es baja a muy baja (GRADE).',
    notaSeguridad: 'Si usas insulina, pregunta a tu equipo de salud cómo ajustarla en los días de ejercicio.',
    evidencia: [{
      refId: 'bondzie-2026', autorAnio: 'Bondzie 2026', tipoEstudio: 'Revisión sistemática y metaanálisis', muestra: '10 estudios, 645 personas',
      hallazgo: 'Las intervenciones de estilo de vida bajaron la glucosa en ayunas 1,81 mmol/L y la HbA1c 1,04 %; en el subgrupo de ejercicio aeróbico (2 estudios), la glucosa bajó 1,79 mmol/L.',
    }],
  }),
  h({
    id: 'mas-pasos', condiciones: ['dm2'],
    comoSeLogra: {
      refId: 'de-craemer-2026', paginas: "p. 6, 15, 18, 23, 24",
      pasos: [
        "Define una meta concreta de pasos para cada día.",
        "Cuenta tus pasos con un podómetro o el reloj.",
        "Revisa tus pasos al final del día y compáralos con tu meta.",
        "Pide apoyo a alguien o camina acompañado.",
      ],
    },
    nombre: 'Sumar pasos', meta: 'Unos 2.000 pasos más al día', unidad: 'pasos',
    descripcion: 'Con tu permiso, la app cuenta tus pasos mientras está abierta y los muestra en Hoy y en el Calendario. Si usas un reloj o podómetro, también puedes guiarte por él y marcar aquí.',
    precaucion: 'Los estudios combinados fueron muy distintos entre sí (alta heterogeneidad). Las metas son orientativas.',
    evidencia: [{
      refId: 'de-craemer-2026', autorAnio: 'De Craemer 2026', tipoEstudio: 'Revisión sistemática y metaanálisis', muestra: '17 estudios, n = 1.921',
      hallazgo: 'Las intervenciones con técnicas de cambio de conducta (metas, automonitoreo, apoyo) sumaron 1.991 pasos al día y redujeron el sedentarismo (SMD −0,32).',
    }],
  }),
  h({
    id: 'cocina-casera', condiciones: ['dm2'],
    comoSeLogra: {
      refId: 'takei-2025', paginas: "p. 10, 13, 14",
      pasos: [
        "Busca recetas caseras y arma el menú del día.",
        "Empieza con 1 o 2 días a la semana cocinando en casa.",
        "Usa menos salsa de soya, salsas y sal en tus comidas.",
        "Elige carnes menos grasas.",
        "Come un poco más lento.",
      ],
    },
    nombre: 'Una comida casera', meta: 'Cocinar en casa una comida, con menos sal y carnes grasas', unidad: 'comidas',
    descripcion: 'La frecuencia es sugerencia de la app: en el estudio, la app de cocina se usó en promedio 1,6 días por semana.',
    precaucion: 'Observacional y sin grupo control. La HbA1c se midió en solo 24 personas, que partían casi en rango (6,4 %).',
    evidencia: [{
      refId: 'takei-2025', autorAnio: 'Takei 2025', tipoEstudio: 'Observacional en línea, sin grupo control', muestra: 'Japón; 65 de 214 analizadas',
      hallazgo: 'En las 24 personas con HbA1c medida, bajó 0,28 % (de 6,40 % a 6,12 %); 0,63 % en el subgrupo que partía con 7 % o más.',
    }],
  }),

  // ── Hipertensión ───────────────────────────────────────────────────
  h({
    id: 'presion-en-casa', condiciones: ['hipertension'],
    comoSeLogra: {
      refId: 'du-2026', paginas: "p. 10, 11, 13",
      pasos: [
        "Mide tu presión en casa al menos 3 días por semana.",
        "Mídete dos veces al día: en la mañana y en la tarde.",
        "Usa un tensiómetro validado y siempre el mismo procedimiento.",
        "Anota cada valor donde te indique tu equipo de salud.",
        "Si sale muy alta, consulta a tu equipo de salud.",
      ],
    },
    nombre: 'Medir la presión en casa', meta: '2 mediciones al día', unidad: 'mediciones',
    diasSemana: 3, semanalDelEstudio: true,
    descripcion: 'Mañana y tarde, 3 días a la semana. Anota los valores donde te indique tu equipo de salud. Se estudió en personas con presión normal-alta o alta.',
    precaucion: 'El efecto es del programa completo de telesalud, que incluía medir en casa. Medir 3 días por semana bajó de 78,3 % (meses 0-3) a 66,2 % (meses 4-9).',
    notaSeguridad: 'Si tu presión sale muy alta o muy baja, consulta a tu equipo de salud. No cambies tu medicación sin indicación.',
    evidencia: [{
      refId: 'du-2026', autorAnio: 'Du 2026', tipoEstudio: 'Ensayo clínico aleatorizado',
      hallazgo: 'A los 3 meses, la presión sistólica medida en casa fue 3,3 mmHg más baja que en el grupo control (IC 95 % −5,3 a −1,4).',
    }],
  }),
  h({
    id: 'aerobico-y-fuerza', condiciones: ['hipertension'],
    comoSeLogra: {
      refId: 'du-2026', paginas: "p. 10",
      pasos: [
        "Haz al menos 150 minutos por semana de ejercicio aeróbico moderado.",
        "Haz 2 sesiones de fuerza por semana.",
        "Para la fuerza, sigue videos con instrucciones.",
        "Anota cuánto duró, qué hiciste y cuánto te cansó.",
        "Ponte recordatorios para no saltarte sesiones.",
      ],
    },
    nombre: 'Ejercicio aeróbico y de fuerza', meta: '30 min de aeróbico al día; fuerza 2 veces por semana', unidad: 'min',
    diasSemana: 5, semanalDelEstudio: false,
    descripcion: 'El estudio pedía 150 min de aeróbico y 2 sesiones de fuerza por semana. Repartirlos en 5 días de 30 min es sugerencia de la app.',
    precaucion: 'Cumplir el programa completo bajó de 45 % (meses 0-3) a 23,4 % (meses 4-9).',
    notaSeguridad: 'El estudio excluyó la presión mal controlada y las enfermedades cardíacas o respiratorias graves: si es tu caso, consulta antes de empezar.',
    evidencia: [{
      refId: 'du-2026', autorAnio: 'Du 2026', tipoEstudio: 'Ensayo clínico aleatorizado',
      hallazgo: 'El VO2 pico subió 1,5 mL/kg/min más que en el grupo control a los 3 meses.',
    }],
  }),
  h({
    id: 'registro-dash', condiciones: ['hipertension'],
    comoSeLogra: {
      refId: 'du-2026', paginas: "p. 9, 10, 15",
      pasos: [
        "Saca una foto o anota cada comida que hagas.",
        "Registra tus comidas al menos 2 días por semana.",
        "Suma más frutas, verduras y cereales integrales.",
        "Reduce el sodio (sal) y las grasas saturadas.",
      ],
    },
    nombre: 'Registrar lo que comes (DASH)', meta: 'Anotar tus comidas del día',
    diasSemana: 2, semanalDelEstudio: true,
    descripcion: 'DASH es un patrón de alimentación pensado para la presión arterial. Basta con registrar 2 días a la semana.',
    precaucion: 'Es el registro que más se abandona: bajó de 73,5 % (meses 0-3) a 13 % (meses 4-9).',
    evidencia: [{
      refId: 'du-2026', autorAnio: 'Du 2026', tipoEstudio: 'Ensayo clínico aleatorizado',
      hallazgo: 'El puntaje de adherencia a DASH (escala de 0 a 10) subió 0,6 puntos a los 3 meses.',
    }],
  }),
  h({
    id: 'pausas-talones', condiciones: ['hipertension'],
    comoSeLogra: {
      refId: 'faulkner-2026', paginas: "p. 5, 6",
      pasos: [
        "Cada 10 minutos sentado, levanta los talones 10 veces.",
        "Hazlo lento: una elevación por segundo.",
        "Sube los talones lo más alto que puedas, sin despegar los dedos del suelo ni sentir molestia.",
        "Hazlo mientras lees o ves televisión.",
      ],
    },
    nombre: 'Elevar los talones al estar sentado', meta: '10 elevaciones cada 10 min sentado', unidad: 'veces',
    descripcion: 'Si pasas mucho rato sentado, levanta los talones 10 veces cada 10 minutos. Asócialo a algo que ya haces. Se estudió en personas con ACV crónico.',
    precaucion: 'Una sola sesión de 3 horas con 15 personas; los intervalos de confianza incluyen el cero. No mejoró la rigidez de las arterias.',
    evidencia: [{
      refId: 'faulkner-2026', autorAnio: 'Faulkner 2026', tipoEstudio: 'Ensayo cruzado aleatorizado', muestra: 'n = 15, ACV crónico',
      hallazgo: 'En 3 horas sentado, la presión sistólica central subió 5,6 mmHg con pausas, frente a 9,6 mmHg sin pausas.',
    }],
  }),

  // ── Movilidad reducida y discapacidad ──────────────────────────────
  h({
    id: 'pausas-activas-silla', condiciones: ['movilidad'],
    comoSeLogra: {
      refId: 'cooper-2026', paginas: "p. 8, 12, 34",
      pasos: [
        "Anota durante un día cuánto tiempo pasas sentado, para saber desde dónde partes.",
        "Fíjate una meta personal de pausas por día, realista para ti.",
        "Pon una alarma cada hora para acordarte de cortar el tiempo sentado.",
        "Cuando suene, haz empujes de silla o mueve los brazos unos momentos.",
        "Si aparece un dolor nuevo en el hombro, o uno antiguo empeora, detente y consulta.",
      ],
    },
    nombre: 'Pausas activas sentado', meta: 'Una pausa cada hora sentado, con empujes o movimientos', unidad: 'veces',
    descripcion: 'Se estudió en personas con lesión medular que usan silla de ruedas: empujes o movimientos de brazos para cortar el tiempo sentado.',
    precaucion: 'Resultado descriptivo, sin grupo control. En el estudio avisaba un reloj y 29 % tuvo irritación leve por la correa; aquí marcas tú, sin dispositivo.',
    notaSeguridad: 'Los empujes cargan los hombros: si aparece dolor, detente y consulta.',
    evidencia: [{
      refId: 'cooper-2026', autorAnio: 'Cooper 2026', tipoEstudio: 'Estudio de factibilidad pre-post (métodos mixtos)', muestra: 'n = 17, lesión medular',
      hallazgo: 'El tiempo sedentario bajó 30,3 min al día y hubo 3,6 pausas más al día.',
    }],
  }),
  h({
    id: 'bandas-o-ciclo', condiciones: ['movilidad'],
    comoSeLogra: {
      refId: 'cooper-2026', paginas: "p. 13, 34, 38",
      pasos: [
        "Elige una banda elástica con una resistencia que puedas controlar. El estudio entregó tres: 2,3, 4,5 y 6,8 kg.",
        "Haz ejercicios cortos y frecuentes, repartidos durante el día.",
        "Apunta a unos 15 minutos los días que uses la banda (en el estudio, entre 5 y 40).",
        "Cuida la postura y la forma de cada movimiento para proteger los hombros.",
        "Si aparece un dolor nuevo, o uno antiguo empeora, detente y consulta.",
      ],
    },
    nombre: 'Ejercicio en casa con bandas', meta: 'Unos 15 min de bandas elásticas o de ciclo de mano', unidad: 'min',
    descripcion: 'Ejercicio de brazos y tronco. En el estudio, los días de uso fueron en promedio 15 min con bandas y 19 min con el ciclo de mano.',
    precaucion: '12 % (2 personas) tuvo dolor de hombro. Descriptivo, sin grupo control.',
    notaSeguridad: 'Si el dolor de hombro aumenta, detente y consulta.',
    evidencia: [{
      refId: 'cooper-2026', autorAnio: 'Cooper 2026', tipoEstudio: 'Estudio de factibilidad pre-post (métodos mixtos)', muestra: 'n = 17, lesión medular',
      hallazgo: 'Todas las personas usaron al menos una herramienta, y la actividad moderada a vigorosa subió 38,5 min por semana; los autores dicen que puede deberse en parte a las herramientas.',
    }],
  }),
  h({
    id: 'rondas-activas', condiciones: ['movilidad'],
    comoSeLogra: {
      refId: 'kamath-2025', paginas: "p. 6, 7, 9",
      pasos: [
        "Despeja el espacio y marca un borde claro para no chocar con nada.",
        "Empieza con un calentamiento suave para entrar en ritmo.",
        "Haz 3 rondas de 10 minutos.",
        "Descansa 1 minuto entre cada ronda.",
        "Sube un poco el ritmo en cada ronda.",
      ],
    },
    nombre: 'Rondas de ejercicio activo', meta: '3 rondas de 10 min, con pausas entre ellas', unidad: 'min',
    diasSemana: 2,
    descripcion: 'En el estudio era un juego de boxeo en realidad virtual diseñado con personas ciegas o con baja visión, guiado por sonido y vibración.',
    precaucion: 'Una sola sesión de laboratorio con 6 personas y supervisión. No se estudió en usuarios de silla de ruedas.',
    notaSeguridad: 'Despeja el espacio. Si tienes enfermedad cardíaca o presión alta, consulta antes de hacer ejercicio de intensidad moderada.',
    evidencia: [{
      refId: 'kamath-2025', autorAnio: 'Kamath 2025', tipoEstudio: 'Co-diseño y estudio con usuarios', muestra: 'n = 6, ciegos o con baja visión',
      hallazgo: 'Los 6 participantes alcanzaron al menos intensidad moderada (≥ 60 % de la reserva cardíaca).',
    }],
  }),

  // ── Persona mayor ──────────────────────────────────────────────────
  h({
    id: 'fuerza-equilibrio', condiciones: ['adultos-mayores'],
    comoSeLogra: {
      refId: 'french-2026', paginas: "p. 5, 19",
      pasos: [
        "Haz sesiones de 20 a 30 minutos, 3 veces por semana.",
        "Sigue un programa de fuerza y equilibrio que avance de a poco.",
        "Lee las instrucciones de seguridad de cada ejercicio antes de partir.",
        "Usa recordatorios y anota tu avance para no saltarte sesiones.",
      ],
    },
    nombre: 'Fuerza y equilibrio', meta: '1 sesión de 20 a 30 min', unidad: 'min',
    diasSemana: 3, semanalDelEstudio: true,
    descripcion: 'Ejercicios guiados de fuerza y equilibrio, 3 veces por semana.',
    precaucion: 'Mejoró el equilibrio, pero las caídas no fueron distintas a las del grupo con folletos. No se midió cuánto se usó el programa.',
    notaSeguridad: 'Hazlo en un espacio sin obstáculos y con un apoyo firme cerca, como una silla o una pared.',
    evidencia: [{
      refId: 'french-2026', autorAnio: 'French 2026', tipoEstudio: 'Ensayo clínico aleatorizado', muestra: 'n = 202, 60 años o más',
      hallazgo: 'A las 12 semanas, el equilibrio (escala de Berg) mejoró 6,35 puntos más que con folletos de ejercicio (IC 95 % 4,48 a 8,22).',
    }],
  }),
  h({
    id: 'sesion-aerobica-fuerza', condiciones: ['adultos-mayores'],
    comoSeLogra: {
      refId: 'miles-2026', paginas: "p. 8, 10",
      pasos: [
        "Haz 3 sesiones por semana de 30 a 60 minutos.",
        "Combina aeróbico con ejercicios de fuerza, por ejemplo con bandas elásticas.",
        "Dedica unos 10 minutos a calentar al inicio y 10 a enfriar al final.",
        "En el aeróbico, mantén un esfuerzo moderado y constante, de 13 sobre 20 en la escala de Borg.",
        "Si estás cansado o con una infección, baja la intensidad o salta la sesión.",
      ],
    },
    nombre: 'Sesión aeróbica y de fuerza', meta: '1 sesión de 30 a 60 min', unidad: 'min',
    diasSemana: 3, semanalDelEstudio: true,
    descripcion: 'Entrenamiento individualizado que combina aeróbico y fuerza, 3 veces por semana.',
    precaucion: 'Se estudió en personas con leucemia linfocítica crónica (66 años en promedio), con intervalos de alta intensidad y apoyo presencial o remoto. El tipo de apoyo no se asignó al azar.',
    notaSeguridad: 'Si no estás acostumbrado al ejercicio intenso, empieza suave y consulta a tu equipo de salud. Ajusta si hay fatiga o una infección.',
    evidencia: [{
      refId: 'miles-2026', autorAnio: 'Miles 2026', tipoEstudio: 'Ensayo clínico aleatorizado pragmático',
      hallazgo: 'El VO2 pico subió entre 2,2 y 2,8 mL/kg/min más que en el grupo control (13 %) y la fragilidad bajó entre 0,34 y 0,44 puntos.',
    }],
  }),
  h({
    id: 'ejercicios-adaptados', condiciones: ['adultos-mayores'],
    comoSeLogra: {
      refId: 'gangannagaripalli-2026', paginas: "p. 8",
      pasos: [
        "Haz sesiones de 30 minutos, 3 veces por semana, durante unas 6 semanas.",
        "Parte con ejercicios suaves y pasa a otros más desafiantes de a poco.",
        "Ajusta los ejercicios a tus necesidades y a lo que puedes hacer hoy.",
        "Si lo necesitas, pide a un cuidador que te acompañe.",
        "Lee y usa una hoja de consejos para prevenir caídas.",
      ],
    },
    nombre: 'Ejercicios adaptados', meta: '1 sesión de 30 min', unidad: 'min',
    diasSemana: 3, semanalDelEstudio: true,
    descripcion: 'Ejercicios en formato de juego, adaptados a la persona, 3 veces por semana. Se estudió con la ayuda de un cuidador cuando hacía falta.',
    precaucion: 'Estudio de factibilidad en personas con demencia leve a moderada: no se diseñó para probar efectividad.',
    evidencia: [{
      refId: 'gangannagaripalli-2026', autorAnio: 'Gangannagaripalli 2026', tipoEstudio: 'Ensayo aleatorizado de factibilidad', muestra: 'n = 60',
      hallazgo: '90 % completó el seguimiento a las 6 semanas. El miedo a caer bajó 0,72 puntos (Short FES-I), un resultado exploratorio y no concluyente.',
    }],
  }),
  h({
    id: 'hazlo-dos-veces', condiciones: ['adultos-mayores'],
    comoSeLogra: {
      refId: 'galvez-2026', paginas: "p. 2, 5, 6",
      pasos: [
        "Elige una acción diaria, como sentarte y levantarte de una silla, o subir un objeto liviano a un estante.",
        "Cuando la hagas, repítela dos veces.",
        "Hazlo con calma, sin forzarte hasta el cansancio.",
        "Anota cuántas veces lo hiciste al día y fíjate una meta diaria.",
        "Si superas tu meta 3 o más días en la semana, súbela un poco la semana siguiente.",
      ],
    },
    nombre: 'Hazlo dos veces', meta: 'Repetir 2 veces acciones cotidianas, como sentarte y levantarte', unidad: 'veces',
    descripcion: 'Convertir movimientos de todos los días en pequeñas series de fuerza.',
    precaucion: 'Fue una validación técnica con 7 personas: no se midió si aumenta la fuerza.',
    notaSeguridad: 'Usa una silla firme con apoyabrazos y cuida la postura.',
    evidencia: [{
      refId: 'galvez-2026', autorAnio: 'Vazquez Galvez 2026', tipoEstudio: 'Piloto de campo (validación técnica)', muestra: 'n = 7, 56 a 90 años',
      hallazgo: 'En pruebas en casa, el sistema detectó bien las repeticiones simples y dobles al sentarse y levantarse.',
    }],
  }),

  // ── Sobrepeso u obesidad ───────────────────────────────────────────
  h({
    id: 'menos-ultraprocesados', condiciones: ['obesidad'],
    comoSeLogra: {
      refId: 'buck-2026', paginas: "p. 8-9, 19",
      pasos: [
        "Aprende a reconocer los ultraprocesados: revisa las etiquetas y detecta cuáles comes más seguido.",
        "Elige una meta pequeña, por ejemplo cambiar un producto, y anótala.",
        "Reemplaza ese producto por uno mínimamente procesado, como fruta, verduras, legumbres o pan simple.",
        "Busca recetas y un menú de dos semanas con pocos ultraprocesados para no improvisar.",
        "Planifica tus comidas con tiempo y, si un día fallas, retoma al siguiente sin culpa.",
      ],
    },
    nombre: 'Cambiar ultraprocesados', meta: 'Reemplazar ultraprocesados por alimentos mínimamente procesados en tus comidas',
    descripcion: 'El programa apoyaba el cambio sin imponer una dieta; las personas lo vivieron como un apoyo y no como una prescripción.',
    precaucion: 'Un solo grupo, sin control, y 32 % de abandono.',
    evidencia: [{
      refId: 'buck-2026', autorAnio: 'Buck 2026', tipoEstudio: 'Análisis exploratorio pre-post de un solo grupo', muestra: 'n = 41',
      hallazgo: 'A los 6 meses, la parte de las calorías que venía de ultraprocesados bajó 24,8 puntos porcentuales y el peso, 3,8 kg (mediana).',
    }],
  }),
  h({
    id: 'caminata-fuerza-casa', condiciones: ['obesidad'],
    comoSeLogra: {
      refId: 'el-oueslati-2026', paginas: "p. 8, 12",
      pasos: [
        "Camina entre 25 y 30 minutos al día, a un ritmo que te acomode.",
        "Suma 2 a 4 ejercicios de fuerza y equilibrio en casa, apoyándote en una silla o muro firme.",
        "Parte por la versión fácil de cada ejercicio; sube a la recomendada o avanzada solo cuando te resulte cómodo.",
        "Anota cada día cuántos ejercicios hiciste, qué tan difíciles fueron y cuánto caminaste.",
        "Sigue el plan por 12 semanas y avisa a tu equipo de salud si algo te resulta difícil.",
      ],
    },
    nombre: 'Caminata y fuerza en casa', meta: '25 a 30 min de caminata al día, más ejercicios funcionales', unidad: 'min',
    descripcion: 'Caminar y hacer ejercicios funcionales sin supervisión.',
    precaucion: 'Un solo grupo, sin control; 22 % se retiró. Se estudió en personas de 60 años o más, frágiles.',
    evidencia: [{
      refId: 'el-oueslati-2026', autorAnio: 'El-Oueslati 2026', tipoEstudio: 'Intervención no supervisada pre-post de un solo grupo', muestra: 'n = 37 que completaron',
      hallazgo: 'Entre quienes completaron las 12 semanas, 65 % superó los 150 min por semana y la sarcopenia probable bajó de 50 % a 28 %.',
    }],
  }),
  h({
    id: 'actividad-moderada-extra', condiciones: ['obesidad'],
    comoSeLogra: {
      refId: 'gallagher-2026', paginas: "p. 12",
      pasos: [
        "Elige tú qué actividad moderada te sirve y cabe en tu día.",
        "Cada semana, revisa y anota si cumpliste, con un simple sí o no.",
        "Si un día no te resulta, no te culpes: retoma al día siguiente.",
        "En un día cansado o malo, busca una estrategia pequeña para volver a moverte.",
      ],
    },
    nombre: 'Más actividad moderada', meta: 'Sumar actividad moderada a tu día',
    descripcion: 'Un MET-minuto es un minuto de actividad multiplicado por su intensidad. Se estudió en mujeres después del parto, con mensajes de texto amables y sin culpa como apoyo.',
    precaucion: 'No hubo diferencia de peso frente al grupo control (−0,1 kg).',
    evidencia: [{
      refId: 'gallagher-2026', autorAnio: 'Gallagher 2026', tipoEstudio: 'Ensayo clínico aleatorizado', muestra: 'n = 675 analizadas',
      hallazgo: 'A los 12 meses, el grupo con mensajes tuvo 405 MET-min por semana más que el control, y más mujeres pasaron a actividad moderada o alta (OR 1,41).',
    }],
  }),
  conversar({
    id: 'plan-bajar-peso', condiciones: ['obesidad'],
    nombre: 'Plan para bajar de peso',
    descripcion: 'Un déficit de calorías debe indicarlo y acompañarlo un profesional. En el estudio se combinó con yoga de respiración.',
    precaucion: 'Un solo grupo de 15 personas, sin control; 27 % abandonó y los pasos diarios bajaron.',
    evidencia: [{
      refId: 'purcell-2026', autorAnio: 'Purcell 2026', tipoEstudio: 'Estudio de factibilidad pre-post', muestra: 'n = 15 inscritas',
      hallazgo: 'Con un plan de alimentación supervisado por el estudio y yoga de respiración, quienes completaron bajaron en promedio 5,3 kg y 9 mmHg de sistólica.',
    }],
  }),

  // ── EPOC ───────────────────────────────────────────────────────────
  h({
    id: 'episodio-10-min', condiciones: ['epoc'],
    comoSeLogra: {
      refId: 'barrio-2026', paginas: "Barrio p. 3; Ma (PulmoBell) p. 2; OMS 2020 p. 13 y 15 del PDF", otrasRefIds: ['ma-2023', 'oms-2020'],
      pasos: [
        "Elige una actividad, como caminar, que puedas mantener al menos 10 minutos seguidos.",
        "Si aún no llegas, parte con poco y sube de a poco la frecuencia, la intensidad y la duración: algo es mejor que nada.",
        "Hazla a un ritmo moderado: que respires más rápido, pero puedas seguir.",
        "Antes de salir, revisa la calidad del aire; si está contaminado, muévete en un lugar cerrado y limpio.",
        "Si tu equipo te indicó usar oxímetro, úsalo para ajustar cuánto te exiges.",
      ],
    },
    nombre: 'Un rato de actividad continua', meta: 'Al menos 10 min seguidos de actividad, a tu ritmo', unidad: 'min',
    descripcion: 'Moverse sin parar al menos 10 minutos. El estudio contó así los episodios de actividad (10 min o más, a intensidad moderada).',
    precaucion: 'Es una asociación en un solo hospital, no prueba la causa.',
    notaSeguridad: 'Ve a tu ritmo y detente si te falta el aire. Tu equipo de rehabilitación puede indicarte la intensidad.',
    evidencia: [{
      refId: 'barrio-2026', autorAnio: 'Barrio 2026', tipoEstudio: 'Cohorte prospectiva (artículo metodológico)', muestra: 'n = 472',
      hallazgo: 'Más minutos al día en episodios de actividad se asociaron a menor mortalidad (HR 0,92); una mayor variación entre días, a algo más de riesgo (HR 1,05).',
    }],
  }),
  h({
    id: 'relajacion-guiada', condiciones: ['epoc'],
    comoSeLogra: {
      refId: 'ghergan-2026', paginas: "p. 7",
      pasos: [
        "Haz sesiones de relajación guiada de 45 minutos, de preferencia en grupo y con guía.",
        "Practica ejercicios de relajación enfocados en la calma y en regular la respiración.",
        "Sigue el mismo guion cada vez, para que el ejercicio sea conocido y fácil.",
      ],
    },
    nombre: 'Relajación guiada', meta: 'Una sesión de relajación guiada (en el estudio, 2 de 45 min en 4 semanas)', unidad: 'min',
    // Ghergan p. 7: 2 sesiones en 4 semanas (semanas 1 y 3). 1 por semana es la meta mínima (F2, DECISIONES).
    diasSemana: 1,
    descripcion: 'En el estudio fueron sesiones grupales dentro de la rehabilitación pulmonar.',
    precaucion: 'No hubo un grupo sin intervención, así que la mejora no se puede atribuir solo a la relajación.',
    notaSeguridad: 'No reemplaza el tratamiento de la ansiedad.',
    evidencia: [{
      refId: 'ghergan-2026', autorAnio: 'Ghergan 2026', tipoEstudio: 'Ensayo aleatorizado por conglomerados', muestra: 'n = 79',
      hallazgo: 'La ansiedad bajó 5,72 puntos (STAI-6) en 4 semanas, tanto con relajación como con hipnosis; ninguna fue mejor que la otra.',
    }],
  }),
  h({
    id: 'caminar-5000', condiciones: ['epoc'],
    comoSeLogra: {
      refId: 'borges-2026', paginas: "Borges p. 6; Ma (PulmoBell) p. 2; OMS 2020 p. 13 y 15 del PDF", otrasRefIds: ['ma-2023', 'oms-2020'],
      pasos: [
        "Cuenta tus pasos durante una semana para saber desde dónde partes.",
        "Usa los 5.000 pasos al día del estudio como referencia, no como meta obligatoria.",
        "Si aún no llegas, parte con poco y sube de a poco la frecuencia, la intensidad y la duración: algo es mejor que nada.",
        "Antes de salir a caminar, revisa la calidad del aire; si está contaminado, camina en un lugar cerrado y limpio.",
        "Si tu equipo te indicó usar oxímetro, úsalo para ajustar tu ritmo.",
      ],
    },
    nombre: 'Caminar cada día', meta: 'Caminar; en el estudio, 5.000 pasos separaban a activos de poco activos', unidad: 'pasos',
    descripcion: 'Con tu permiso, la app cuenta tus pasos mientras está abierta y los muestra en Hoy y en el Calendario. Si usas un reloj o podómetro, también puedes guiarte por él y marcar aquí.',
    precaucion: '5.000 pasos es el corte del estudio para clasificar, no una meta clínica. Tener la capacidad física no garantiza hacer la actividad.',
    notaSeguridad: 'En los días con más síntomas, baja el ritmo.',
    evidencia: [{
      refId: 'borges-2026', autorAnio: 'Borges 2026', tipoEstudio: 'Transversal', muestra: 'n = 72, Brasil',
      hallazgo: 'Entre personas con capacidad física conservada, las activas caminaron una mediana de 6.096 pasos al día y las poco activas, 3.572.',
    }],
  }),
  conversar({
    id: 'masa-muscular', condiciones: ['epoc'],
    nombre: 'Alimentación y masa muscular',
    descripcion: 'En EPOC, mantener la masa muscular se asoció a mantenerse activo. Qué y cuánto comer lo define un profesional.',
    precaucion: 'Estudio transversal pequeño; la estimación es inestable.',
    evidencia: [{
      refId: 'borges-2026', autorAnio: 'Borges 2026', tipoEstudio: 'Transversal', muestra: 'n = 72, Brasil',
      hallazgo: 'La masa muscular se asoció a ser una persona activa (OR 17,9); la cantidad de proteína que se comía, no.',
    }],
  }),

  // ── Salud mental (además de "Ráfagas" y "Sueño regular") ───────────
  h({
    id: 'aerobico-aire-libre', condiciones: ['salud-mental'],
    comoSeLogra: {
      refId: 'gaviria-lopez-2026', paginas: "p. 4",
      pasos: [
        "Si tienes alguna condición de salud, consulta antes con tu médico.",
        "Corre o trota al aire libre 2 veces por semana, en sesiones de 45 minutos.",
        "Calienta 10 minutos, trota 30 minutos y enfría 5 minutos.",
        "Las primeras 4 semanas, ve a un ritmo más suave; después aumenta el esfuerzo de a poco.",
        "Si puedes, hazlo en grupo.",
      ],
    },
    nombre: 'Correr al aire libre', meta: '1 sesión de 45 min, a intensidad moderada a alta', unidad: 'min',
    diasSemana: 2, semanalDelEstudio: true,
    descripcion: 'En el estudio eran 2 sesiones supervisadas por semana, durante 16 semanas.',
    precaucion: 'Las sesiones eran supervisadas y 57,1 % cumplió todo el protocolo. La mayoría eligió este tratamiento en vez de recibirlo al azar.',
    notaSeguridad: 'No reemplaza tu tratamiento de salud mental. Si tienes alguna contraindicación para el ejercicio, consulta antes.',
    evidencia: [{
      refId: 'gaviria-lopez-2026', autorAnio: 'Gaviria López 2026', tipoEstudio: 'Ensayo con preferencia del paciente, parcialmente aleatorizado', muestra: '26 pacientes en el grupo de carrera',
      hallazgo: 'Bajaron los síntomas de depresión (d −1,15) y de ansiedad (d −0,93).',
    }],
  }),
  h({
    id: 'verduras-y-fruta', condiciones: ['salud-mental'],
    comoSeLogra: {
      refId: 'oneil-2026', paginas: "p. 10, 36-37",
      pasos: [
        "Arma tus platos con el modelo de plato equilibrado, con verduras y fruta como base.",
        "Ten a mano ideas fáciles de comidas y colaciones nutritivas.",
        "Cada día, marca en una lista simple qué alimentos del estilo mediterráneo comiste.",
        "Come con atención: reconoce cuándo tienes hambre y cuándo estás satisfecho.",
        "Fíjate una meta nueva y pequeña cada semana.",
      ],
    },
    nombre: 'Verduras y fruta', meta: 'Más verduras y fruta, y menos alcohol, al estilo mediterráneo', unidad: 'porciones',
    descripcion: 'Parte de un programa de estilo de vida que también incluía actividad física y sueño.',
    precaucion: 'Fue un programa grupal con dietistas en depresión moderada a grave; no se probó la dieta sola. No fue concluyente en trastorno bipolar.',
    notaSeguridad: 'No reemplaza tu tratamiento de salud mental.',
    evidencia: [{
      refId: 'oneil-2026', autorAnio: "O'Neil 2026", tipoEstudio: 'Ensayo aleatorizado de no inferioridad', muestra: 'n = 358',
      hallazgo: 'El programa de estilo de vida bajó los síntomas 8,55 puntos (MADRS) a las 8 semanas, un resultado no inferior a la terapia cognitivo-conductual.',
    }],
  }),
  conversar({
    id: 'terapia-insomnio', condiciones: ['salud-mental'],
    nombre: 'Terapia para el insomnio',
    descripcion: 'La terapia conductual para el insomnio (por ejemplo, la restricción del sueño) conviene hacerla con guía profesional.',
    precaucion: 'Efecto modesto, y a las 16 semanas faltaban datos de 56 % a 62 % de las personas.',
    evidencia: [{
      refId: 'cao-2026', autorAnio: 'Cao 2026', tipoEstudio: 'Metaanálisis de datos individuales (2 ensayos)', muestra: 'n = 490, personas con insomnio',
      hallazgo: 'La terapia digital bajó la ansiedad 0,94 puntos (GAD-7) y la depresión 0,40 DE a las 8-16 semanas.',
    }],
  }),
];

/** Búsqueda en O(1) desde la ficha y al agregar un hábito a la rutina. */
export const RECOMENDACION_POR_ID: ReadonlyMap<string, HabitoRecomendado> = new Map(CATALOGO.map(x => [x.id, x]));

/** Índice precalculado al cargar el módulo: las recomendaciones nunca recorren el catálogo completo. */
export const CATALOGO_POR_CONDICION: ReadonlyMap<CondicionId, readonly HabitoRecomendado[]> = new Map(
  CONDICIONES.map(c => [c.id, CATALOGO.filter(x => x.condiciones.includes(c.id))]),
);

/** Por qué la app se comporta como lo hace (cuaderno 10). Se muestra en "Datos y medición" y en el informe. */
export const PRINCIPIOS: readonly PrincipioDiseno[] = [
  {
    id: 'registro-un-toque', nombre: 'Registro de un vistazo',
    aplicacion: 'La pantalla de inicio muestra tu día sin abrir nada, y marcas un hábito con un solo toque.',
    precaucion: 'Confrontar a la persona con su inactividad puede desanimarla; conviene reforzar su confianza.',
    evidencia: {
      refId: 'karapanos-2016', autorAnio: 'Karapanos 2016', tipoEstudio: 'Artículo de posición que resume un estudio de campo', muestra: 'n = 256',
      hallazgo: 'El uso se concentró en vistazos de unos 5 s. La adopción fue de 56 % en quienes estaban por empezar a cambiar, frente a 20 % en otras etapas.',
    },
  },
  {
    id: 'recordatorios-amables', nombre: 'Recordatorios no intrusivos',
    aplicacion: 'Sin mensajes de culpa ni avisos insistentes. Si activas un recordatorio, es local, uno solo y tú eliges la hora.',
    precaucion: 'Los autores lo atribuyen a la intrusión y a la pérdida de autonomía; es su hipótesis, no algo que midieran.',
    evidencia: {
      refId: 'ghose-2021', autorAnio: 'Ghose 2021', tipoEstudio: 'Experimento aleatorizado de campo', muestra: 'n = 1.070, personas con diabetes',
      hallazgo: 'Sumar recordatorios SMS personalizados a la app redujo los pasos 15 % y el ejercicio 27,8 %, frente a usar solo la app.',
    },
  },
  {
    id: 'mostrar-exitos', nombre: 'Mostrar los éxitos',
    aplicacion: 'El calendario resalta los días cumplidos, no los que faltaron.',
    precaucion: 'Resultado exploratorio y autorreportado; ninguna condición fue mejor de forma constante durante el estudio.',
    evidencia: {
      refId: 'fang-2026', autorAnio: 'Fang 2026', tipoEstudio: 'Estudio longitudinal de 5 semanas', muestra: 'n = 54',
      hallazgo: 'Tres semanas después de terminar, repasar los éxitos pasados superó en 17,7 % la adherencia lograda con alertas y en 20,5 % la del apoyo social.',
    },
  },
  {
    id: 'rachas-flexibles', nombre: 'Rachas, con cuidado',
    aplicacion: 'Además de la racha diaria, una meta semanal flexible: un día libre no borra tu avance. Una racha cortada no se muestra como fracaso.',
    precaucion: 'Estudio exploratorio sin análisis estadístico; no se sabe si el efecto dura. Evitar el miedo a perder la racha es una decisión de diseño de la app.',
    evidencia: {
      refId: 'iurchenko-2017', autorAnio: 'Iurchenko 2017', tipoEstudio: 'Experimento de campo de 4 semanas', muestra: 'n = 50',
      hallazgo: 'Con la tarea de beber agua, 25 % del grupo con niveles por días seguidos mantuvo el hábito, frente a 10 % sin gamificación.',
    },
  },
  {
    id: 'metas-sin-premios', nombre: 'Metas propias, sin premios',
    aplicacion: 'Tú eliges tu meta y la cambias en un toque. Sin puntos, premios ni comparación con otras personas.',
    precaucion: 'Los premios tuvieron resultados mixtos y los autores recomiendan usarlos con cautela.',
    evidencia: {
      refId: 'yfantidou-2021', autorAnio: 'Yfantidou 2021', tipoEstudio: 'Revisión sistemática', muestra: '129 estudios',
      hallazgo: 'Fijar metas y automonitorearse fueron las técnicas más eficaces.',
    },
  },
];
