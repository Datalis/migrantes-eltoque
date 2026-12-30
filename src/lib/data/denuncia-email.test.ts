import { describe, it, expect } from 'vitest';
import { denunciaHtml } from './denuncia-email';

const base = {
	personName: 'José Pérez',
	contactName: 'Ana',
	email: 'ana@example.com',
	phone: '555',
	message: 'Hola',
	isMissing: true
};

describe('denunciaHtml', () => {
	it('conserva el texto normal, con acentos', () => {
		const html = denunciaHtml(base);
		expect(html).toContain('<span>José Pérez</span>');
		expect(html).toContain('Nombre del desaparecido: ');
		expect(denunciaHtml({ ...base, isMissing: false })).toContain('Nombre del fallecido: ');
	});

	it.each(['personName', 'contactName', 'email', 'phone', 'message'])(
		'escapa el HTML escrito en %s',
		(field) => {
			const html = denunciaHtml({ ...base, [field]: `<a href="https://x.test">'clic' & ya</a>` });
			expect(html).not.toContain('<a');
			expect(html).toContain(
				'&lt;a href=&quot;https://x.test&quot;&gt;&#39;clic&#39; &amp; ya&lt;/a&gt;'
			);
		}
	);

	it('deja vacío un campo ausente', () => {
		expect(denunciaHtml({ ...base, phone: null })).toContain('Teléfono: </span><span></span>');
	});
});
