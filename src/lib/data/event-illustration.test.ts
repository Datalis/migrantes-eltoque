import { describe, it, expect } from 'vitest';
import { illustrationFor, TYPE_ILLUSTRATIONS } from './event-illustration';
import { SEVERITY } from './irmc';

describe('illustrationFor', () => {
	it('cubre todos los tipos de SEVERITY', () => {
		for (const key of Object.keys(SEVERITY)) {
			expect(TYPE_ILLUSTRATIONS[key], `falta decidir la ilustración de "${key}"`).toBeDefined();
		}
	});

	it('reconoce mayúsculas, plurales y tipos afines', () => {
		expect(illustrationFor('Detención')).toBe('detencion');
		expect(illustrationFor('detenciones')).toBe('detencion');
		expect(illustrationFor('hallazgo de cadáver')).toBe('muerte');
		expect(illustrationFor('secuestro')).toBe('intercepcion');
	});

	it('en un tipo compuesto usa el más grave', () => {
		expect(illustrationFor('detención; muerte')).toBe('muerte');
		expect(illustrationFor('violencia sexual; detención')).toBe('detencion');
	});

	it('no muestra ninguna si no hay una adecuada', () => {
		expect(illustrationFor('heridos')).toBeNull();
		expect(illustrationFor('sin información')).toBeNull();
		expect(illustrationFor(null)).toBeNull();
	});
});
