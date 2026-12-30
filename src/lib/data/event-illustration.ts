import { resolveTypes } from './irmc';

/** Ilustraciones disponibles en `$lib/assets/images/section-timeline`. */
export type Illustration =
	| 'desaparicion'
	| 'detencion'
	| 'expulsion'
	| 'intercepcion'
	| 'muerte'
	| 'repatriacion'
	| 'rescates'
	| 'transferencia';

/**
 * Ilustración de cada tipo de evento (claves normalizadas, como en `SEVERITY`).
 * Los tipos sin dibujo propio reutilizan uno afín; `null` = ninguno encaja y es
 * mejor no mostrar imagen que mostrar una engañosa.
 */
export const TYPE_ILLUSTRATIONS: Record<string, Illustration | null> = {
	// Ángel
	muerte: 'muerte',
	muertes: 'muerte',
	naufragio: 'muerte',
	naufragios: 'muerte',
	'hallazgo de cadaver': 'muerte',
	'violencia letal': 'muerte',
	// Lupa
	desaparicion: 'desaparicion',
	desapariciones: 'desaparicion',
	// Mensaje en una botella
	rescate: 'rescates',
	rescates: 'rescates',
	// Celda
	deteneccion: 'detencion',
	detencion: 'detencion',
	detenciones: 'detencion',
	'condiciones de detencion': 'detencion',
	// Mazo de juez
	expulsion: 'expulsion',
	expulsiones: 'expulsion',
	'proceso penal': 'expulsion',
	// Cadenas
	intercepcion: 'intercepcion',
	intercepciones: 'intercepcion',
	secuestro: 'intercepcion',
	secuestros: 'intercepcion',
	'trata de personas': 'intercepcion',
	'trafico de personas': 'intercepcion',
	// Avión
	repatriacion: 'repatriacion',
	repatriaciones: 'repatriacion',
	deportacion: 'repatriacion',
	deportaciones: 'repatriacion',
	'deportaciones a terceros paises': 'repatriacion',
	autodeportacion: 'repatriacion',
	devolucion: 'repatriacion',
	devoluciones: 'repatriacion',
	retorno: 'repatriacion',
	retornos: 'repatriacion',
	llegada: 'repatriacion',
	llegadas: 'repatriacion',
	// Salvavidas
	transferencia: 'transferencia',
	transferencias: 'transferencia',
	traslado: 'transferencia',
	traslados: 'transferencia',
	// Sin ilustración adecuada
	'violencia sexual': null,
	'vulneracion de la integridad': null,
	heridos: null,
	asentamiento: null,
	'conflictos de integracion': null,
	'desamparo institucional': null
};

/**
 * Ilustración de un evento a partir del texto de su tipo. Admite mayúsculas,
 * acentos y tipos compuestos («detención; muerte»): en ese caso manda el más
 * grave de los que tienen dibujo. `null` si no hay ninguna que mostrar.
 */
export function illustrationFor(eventType: string | null | undefined): Illustration | null {
	const [first] = resolveTypes(eventType)
		.filter(({ type }) => TYPE_ILLUSTRATIONS[type])
		.sort((a, b) => b.s - a.s);
	return first ? TYPE_ILLUSTRATIONS[first.type] : null;
}
