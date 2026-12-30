import { escapeHtml } from '$lib/utils';

export interface Denuncia {
	personName: unknown;
	contactName: unknown;
	email: unknown;
	phone: unknown;
	message: unknown;
	isMissing: boolean;
}

/**
 * Cuerpo HTML del correo de una denuncia. Todos los valores vienen de un
 * formulario público, así que se escapan: sin ello cualquiera podría insertar
 * enlaces o contenido falso en el correo que recibe la redacción.
 */
export const denunciaHtml = (d: Denuncia): string => {
	const rows: [string, unknown][] = [
		['Denunciante', d.contactName],
		['Email', d.email],
		['Teléfono', d.phone],
		[`Nombre del ${d.isMissing ? 'desaparecido' : 'fallecido'}`, d.personName],
		['Mensaje', d.message]
	];
	const items = rows.map(
		([label, value]) =>
			`<li><span style="font-weight: bold;">${label}: </span><span>${escapeHtml(value)}</span></li>`
	);
	return `<ul>${items.join('')}</ul>`;
};
