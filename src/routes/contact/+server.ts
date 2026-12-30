import { dev } from '$app/environment';
import { env } from '$env/dynamic/private';
import { sendMail } from '$lib/data/api';
import type { RequestHandler } from './$types';

// Clave de prueba de Turnstile: acepta cualquier captcha. Solo en desarrollo; en
// producción, sin SECRET_KEY, el formulario se rechaza en vez de quedar abierto.
const TURNSTILE_TEST_KEY = '1x0000000000000000000000000000000AA';

export const POST: RequestHandler = async ({ request }) => {
	const secretKey = env.SECRET_KEY || (dev ? TURNSTILE_TEST_KEY : '');
	if (!secretKey) {
		console.error('Falta SECRET_KEY: no se puede verificar el captcha de /contact');
		return new Response('Captcha not configured', { status: 500 });
	}

	const data = await request.formData();

	const isMissing = data.get('is_missing');
	const personName = data.get('person_name');
	const contactName = data.get('contact_name');
	const email = data.get('email');
	const phone = data.get('phone');
	const message = data.get('message');
	const token = data.get('cf-turnstile-response');
	const ip = request.headers.get('CF-Connecting-IP');

	const formData = new FormData();
	formData.append('secret', secretKey);
	formData.append('response', token || '');
	formData.append('remoteip', ip || '');

	const url = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
	const result = await fetch(url, {
		body: formData,
		method: 'POST'
	});

	const outcome = await result.json();

	// Verificación de Turnstile fallida: respondemos con error para que el
	// formulario muestre el toast de error en vez de un falso "enviado".
	if (!outcome.success) {
		console.warn('Turnstile verification failed', outcome['error-codes']);
		return new Response('Captcha verification failed', { status: 403 });
	}

	try {
		await sendMail({ personName, contactName, email, phone, message, isMissing });
	} catch (err) {
		console.error('Error enviando la denuncia con Resend', err);
		return new Response('Email delivery failed', { status: 502 });
	}

	return new Response(null, { status: 204 });
};
