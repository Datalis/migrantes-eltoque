/**
 * Índice de Riesgo Migratorio Cubano (IRMC).
 *
 * Implementación de la metodología propuesta por la Fundación 4Metrica:
 * índice compuesto mensual que combina la frecuencia relativa de cada tipo de
 * evento con un peso de severidad fijo, normalizado al intervalo [0–1] y
 * clasificado en cuatro niveles de riesgo.
 *
 * Secciones referidas a la propuesta metodológica:
 *  - 4a: pesos de severidad por tipo de evento (juicio experto).
 *  - 4b: frecuencia relativa mensual  fᵢ = nᵢ / N.
 *  - 4c: integración frecuencia–severidad  Cᵢ = fᵢ × Sᵢ.
 *  - 4d: IRMC bruto = Σ Cᵢ.
 *  - 4e: normalización  IRMC = IRMC bruto / 3.
 *  - 4f: clasificación en bajo / moderado / alto / extremo.
 */

export type Severity = 1 | 2 | 3;

export type RiskLevel = 'bajo' | 'moderado' | 'alto' | 'extremo';

/** Evento ya parseado desde la hoja `Todos los eventos`. */
export interface MigrationEvent {
	id: number | null;
	date: Date | null;
	name: string | null;
	description: string | null;
	eventType: string | null;
	migrationType: string | null;
	country: string | null;
	location: string | null;
	coordenates: string | null;
	names: string | null;
	personsNo: number;
	womenNo: number;
	menNo: number;
	childrenNo: number;
	deaths: number;
	missingsNo: number;
	links: string | null;
}

/**
 * Pesos de severidad por tipo de evento (Tabla 1 de la propuesta).
 * Las claves están normalizadas con `normalizeType`.
 *   Alta (3): daño grave o letal.
 *   Media (2): afectación o riesgo serio a la integridad física.
 *   Baja (1): impactos administrativos sin daño físico.
 */
export const SEVERITY: Record<string, Severity> = {
	// Alta (3): daño grave o letal.
	muerte: 3,
	muertes: 3,
	desaparicion: 3,
	desapariciones: 3,
	naufragio: 3,
	naufragios: 3,
	'hallazgo de cadaver': 3,
	'violencia letal': 3,
	rescate: 3,
	rescates: 3,
	secuestro: 3,
	secuestros: 3,
	'violencia sexual': 3,
	'trata de personas': 3,
	'deportaciones a terceros paises': 3,
	// Media (2): afectación o riesgo serio a la integridad física.
	deteneccion: 2, // tolerancia a typo
	detencion: 2,
	detenciones: 2,
	'condiciones de detencion': 2,
	deportacion: 2,
	deportaciones: 2,
	'vulneracion de la integridad': 2,
	heridos: 2,
	'proceso penal': 2,
	'trafico de personas': 2, // distinto de «trata de personas» (alta)
	// Baja (1): impactos administrativos sin daño físico.
	repatriacion: 1,
	repatriaciones: 1,
	intercepcion: 1,
	intercepciones: 1,
	expulsion: 1,
	expulsiones: 1,
	devolucion: 1,
	devoluciones: 1,
	retorno: 1,
	retornos: 1,
	transferencia: 1,
	transferencias: 1,
	traslado: 1,
	traslados: 1,
	llegada: 1,
	llegadas: 1,
	autodeportacion: 1,
	asentamiento: 1,
	'conflictos de integracion': 1,
	'desamparo institucional': 1
};

/**
 * Grafías alternativas de un mismo tipo de evento, llevadas a su clave canónica
 * en `SEVERITY`. Claves y valores están normalizados con `normalizeType`.
 */
export const TYPE_ALIASES: Record<string, string> = {
	'detencion penal': 'proceso penal',
	'vulneracion a la integridad': 'vulneracion de la integridad',
	'deportacion a terceros paises': 'deportaciones a terceros paises',
	'deportacion a tercer pais': 'deportaciones a terceros paises',
	'deportacion a un tercer pais': 'deportaciones a terceros paises'
};

/** Peso máximo de severidad: define el techo teórico del IRMC bruto (sección 4e). */
export const MAX_SEVERITY: Severity = 3;

/**
 * Etiqueta canónica (con acentos y mayúscula inicial) para cada tipo
 * normalizado. Se usa para mostrar el tipo en desgloses/reportes de forma
 * consistente, incluso cuando el tipo se derivó de un evento compuesto —donde
 * no hay un texto crudo con acentos que reutilizar. Claves = tipos normalizados
 * (mismas que `SEVERITY`).
 */
export const TYPE_LABELS: Record<string, string> = {
	muerte: 'Muerte',
	muertes: 'Muertes',
	desaparicion: 'Desaparición',
	desapariciones: 'Desapariciones',
	naufragio: 'Naufragio',
	naufragios: 'Naufragios',
	'hallazgo de cadaver': 'Hallazgo de cadáver',
	'violencia letal': 'Violencia letal',
	rescate: 'Rescate',
	rescates: 'Rescates',
	secuestro: 'Secuestro',
	secuestros: 'Secuestros',
	'violencia sexual': 'Violencia sexual',
	'trata de personas': 'Trata de personas',
	'deportaciones a terceros paises': 'Deportaciones a terceros países',
	deteneccion: 'Detención',
	detencion: 'Detención',
	detenciones: 'Detenciones',
	'condiciones de detencion': 'Condiciones de detención',
	deportacion: 'Deportación',
	deportaciones: 'Deportaciones',
	'vulneracion de la integridad': 'Vulneración de la integridad',
	heridos: 'Heridos',
	'proceso penal': 'Proceso penal',
	'trafico de personas': 'Tráfico de personas',
	repatriacion: 'Repatriación',
	repatriaciones: 'Repatriaciones',
	intercepcion: 'Intercepción',
	intercepciones: 'Intercepciones',
	expulsion: 'Expulsión',
	expulsiones: 'Expulsiones',
	devolucion: 'Devolución',
	devoluciones: 'Devoluciones',
	retorno: 'Retorno',
	retornos: 'Retornos',
	transferencia: 'Transferencia',
	transferencias: 'Transferencias',
	traslado: 'Traslado',
	traslados: 'Traslados',
	llegada: 'Llegada',
	llegadas: 'Llegadas',
	autodeportacion: 'Autodeportación',
	asentamiento: 'Asentamiento',
	'conflictos de integracion': 'Conflictos de integración',
	'desamparo institucional': 'Desamparo institucional'
};

/**
 * Normaliza el texto del tipo de evento: minúsculas, sin acentos y sin espacios
 * sobrantes, para hacer coincidir variantes con el mapa de severidad.
 */
export function normalizeType(raw: string | null | undefined): string {
	if (!raw) return '';
	return raw
		.toString()
		.trim()
		.toLowerCase()
		.normalize('NFD')
		.replace(/[̀-ͯ]/g, '') // quita acentos (marcas diacríticas combinantes)
		.replace(/\s+/g, ' ');
}

/**
 * Etiqueta para mostrar un tipo de evento. Recibe el tipo ya normalizado y
 * devuelve su forma canónica de `TYPE_LABELS`; si no está mapeado, capitaliza
 * la primera letra como respaldo.
 */
export function labelForType(normalizedType: string): string {
	return (
		TYPE_LABELS[normalizedType] ?? normalizedType.charAt(0).toUpperCase() + normalizedType.slice(1)
	);
}

/**
 * Etiquetas (en minúscula) de los tipos con una severidad dada, sin repetir
 * singular y plural. Sale de `SEVERITY`, de modo que la nota metodológica de
 * `/riesgo` siempre coincide con los pesos que usa el cálculo.
 */
export function typeLabelsBySeverity(s: Severity): string[] {
	const isPlural = (key: string) =>
		(key.endsWith('s') && key.slice(0, -1) in SEVERITY) ||
		(key.endsWith('es') && key.slice(0, -2) in SEVERITY);
	const labels = Object.keys(SEVERITY)
		.filter((key) => SEVERITY[key] === s && !isPlural(key))
		.map((key) => labelForType(key).toLowerCase());
	return [...new Set(labels)];
}

/**
 * Descompone el tipo de un evento en sus sub-tipos reconocidos.
 *
 * Una misma celda puede traer varios tipos juntos, separados por `;`, `,` o
 * salto de línea (p. ej. «muerte; desaparición»): así registra editorial los
 * incidentes con doble clasificación. En ese caso el incidente se contabiliza
 * en CADA uno de sus tipos —igual que si estuviera repartido en filas
 * separadas—, de modo que el IRMC coincide con el resultado de separar las
 * filas manualmente.
 *
 * Devuelve un arreglo `{ type, s }` (tipo normalizado + severidad) con los
 * sub-tipos reconocidos y sin repetir; vacío si ninguno está mapeado.
 */
export function resolveTypes(
	eventType: string | null | undefined
): { type: string; s: Severity }[] {
	if (!eventType) return [];
	const seen = new Set<string>();
	const out: { type: string; s: Severity }[] = [];
	for (const part of eventType.toString().split(/[;,\n]+/)) {
		const normalized = normalizeType(part);
		const type = TYPE_ALIASES[normalized] ?? normalized;
		if (!type || seen.has(type)) continue;
		const s = SEVERITY[type];
		if (s == null) continue;
		seen.add(type);
		out.push({ type, s });
	}
	return out;
}

/**
 * Severidad de un evento: la MÁXIMA entre las de sus sub-tipos reconocidos (un
 * incidente «muerte; desaparición» pesa como su componente más grave). Devuelve
 * `null` si ningún tipo está mapeado. Para tipos simples equivale a buscar el
 * peso directo en `SEVERITY`.
 */
export function severityOf(eventType: string | null | undefined): Severity | null {
	const types = resolveTypes(eventType);
	if (types.length === 0) return null;
	let max = types[0].s;
	for (const t of types) if (t.s > max) max = t.s;
	return max;
}

export interface RiskClassification {
	level: RiskLevel;
	label: string;
	/** Color asociado a la clasificación (sección 4.4 de la propuesta). */
	color: string;
}

/**
 * Clasifica un valor IRMC normalizado [0–1] en uno de los cuatro niveles de
 * riesgo, con rangos fijos (sección 4f) y el color del semáforo (sección 4.4).
 */
export function classify(irmc: number): RiskClassification {
	if (irmc <= 0.25) return { level: 'bajo', label: 'Bajo', color: '#f1f0fb' };
	if (irmc <= 0.5) return { level: 'moderado', label: 'Moderado', color: '#f5c518' };
	if (irmc <= 0.75) return { level: 'alto', label: 'Alto', color: '#e23b3b' };
	return { level: 'extremo', label: 'Extremo', color: '#3b5bdb' };
}

/** Contribución de un tipo de evento al índice del mes (secciones 4b–4c). */
export interface TypeContribution {
	type: string;
	n: number;
	f: number;
	s: Severity;
	c: number;
}

/** Resultado del IRMC para un mes concreto. */
export interface MonthlyIrmc {
	key: string; // 'YYYY-MM'
	year: number;
	month: number; // 1–12
	label: string; // 'MM/YYYY'
	byType: TypeContribution[];
	/**
	 * Total de ocurrencias (evento × tipo reconocido) del mes. Un incidente con
	 * varios tipos suma una ocurrencia por cada tipo, igual que si estuviera en
	 * filas separadas. Es el denominador `N` de la frecuencia relativa.
	 */
	n: number;
	/** Incidentes excluidos del cálculo por no tener ningún tipo reconocido. */
	excludedCount: number;
	irmcBruto: number;
	irmc: number;
	classification: RiskClassification;
}

/**
 * Parsea una fecha en formato `DD/MM/YYYY` a un `Date` (UTC, mediodía para
 * evitar desfases por zona horaria). Misma lógica que `section-timeline.svelte`.
 */
export function parseSheetDate(value: string | null | undefined): Date | null {
	if (!value) return null;
	const parts = value.toString().split('/');
	if (parts.length !== 3) return null;
	const [day, month, year] = parts.map((p) => parseInt(p, 10));
	if (!day || !month || !year) return null;
	const d = new Date(Date.UTC(year, month - 1, day, 12));
	return isNaN(d.getTime()) ? null : d;
}

const toNumber = (v: unknown): number => {
	const n = parseFloat((v ?? '').toString().replace(',', '.'));
	return isNaN(n) ? 0 : n;
};

const emptyToNull = (v: unknown): string | null => {
	const s = (v ?? '').toString().trim();
	return s === '' ? null : s;
};

/**
 * Convierte las filas crudas de la hoja `Todos los eventos` en objetos
 * `MigrationEvent`. Los índices de columna coinciden con los usados en
 * `section-timeline.svelte`. Las filas sin fecha válida se descartan.
 */
export function parseEvents(rows: unknown[][] | null | undefined): MigrationEvent[] {
	if (!rows) return [];
	const events: MigrationEvent[] = [];
	for (const value of rows) {
		const date = parseSheetDate(value[1] as string);
		if (!date) continue;
		events.push({
			id: value[0] != null ? parseInt(value[0] as string, 10) : null,
			date,
			name: emptyToNull(value[2]),
			description: emptyToNull(value[3]),
			eventType: emptyToNull(value[4]),
			migrationType: emptyToNull(value[5]),
			country: emptyToNull(value[6]),
			location: emptyToNull(value[7]),
			coordenates: emptyToNull(value[8]),
			names: emptyToNull(value[9]),
			personsNo: toNumber(value[10]),
			womenNo: toNumber(value[11]),
			menNo: toNumber(value[12]),
			childrenNo: toNumber(value[13]),
			deaths: toNumber(value[14]),
			missingsNo: toNumber(value[15]),
			links: emptyToNull(value[19])
		});
	}
	return events;
}

const MONTH_KEY = (d: Date) =>
	`${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;

/**
 * Calcula la serie mensual del IRMC a partir de los eventos parseados.
 * Devuelve un arreglo ordenado cronológicamente (un punto por mes con datos).
 *
 * Los incidentes sin fecha válida, o cuyo tipo no tiene ninguna severidad
 * asignada (incluido «sin información»), se excluyen del cálculo y se
 * contabilizan en `excludedCount` para transparencia.
 *
 * Los incidentes con doble clasificación en una sola celda («muerte;
 * desaparición») se cuentan en cada uno de sus tipos (ver `resolveTypes`), de
 * modo que el índice equivale al de tener esas filas ya separadas.
 */
export function computeMonthlyIrmc(events: MigrationEvent[]): MonthlyIrmc[] {
	// Agrupa por mes.
	const buckets = new Map<string, { year: number; month: number; events: MigrationEvent[] }>();

	for (const ev of events) {
		if (!ev.date || isNaN(ev.date.getTime())) continue;
		const key = MONTH_KEY(ev.date);
		if (!buckets.has(key)) {
			buckets.set(key, {
				year: ev.date.getUTCFullYear(),
				month: ev.date.getUTCMonth() + 1,
				events: []
			});
		}
		buckets.get(key)!.events.push(ev);
	}

	const result: MonthlyIrmc[] = [];

	for (const [key, bucket] of buckets) {
		// Cuenta por tipo solo los eventos con severidad conocida.
		const counts = new Map<string, { n: number; s: Severity }>();
		let n = 0;
		let excludedCount = 0;

		for (const ev of bucket.events) {
			const types = resolveTypes(ev.eventType);
			if (types.length === 0) {
				excludedCount++;
				continue;
			}
			// Un incidente con varios tipos cuenta en cada uno (como si estuviera
			// en filas separadas): así el índice coincide con la separación manual.
			for (const { type, s } of types) {
				const entry = counts.get(type) ?? { n: 0, s };
				entry.n += 1;
				counts.set(type, entry);
				n += 1;
			}
		}

		const byType: TypeContribution[] = [];
		let irmcBruto = 0;

		for (const [type, { n: ni, s }] of counts) {
			const f = n > 0 ? ni / n : 0;
			const c = f * s;
			irmcBruto += c;
			byType.push({ type, n: ni, f, s, c });
		}

		byType.sort((a, b) => b.c - a.c);

		const irmc = irmcBruto / MAX_SEVERITY;

		result.push({
			key,
			year: bucket.year,
			month: bucket.month,
			label: `${String(bucket.month).padStart(2, '0')}/${bucket.year}`,
			byType,
			n,
			excludedCount,
			irmcBruto,
			irmc,
			classification: classify(irmc)
		});
	}

	result.sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
	return result;
}
