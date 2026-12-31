import { command, form, getRequestEvent } from '$app/server';
import { HUBSPOT_ACCESS_TOKEN, OPENAI_API_KEY } from '$app/env/private';
import { RETFIX_MODO } from '$app/env/public';
import { error, invalid } from '@sveltejs/kit';
import { accesoPublico } from '#lib/server/auth-guards.ts';
import { necesidad, prepararEstudio } from './server/estudio.server.ts';
import { enviarSolicitud, solicitud } from './server/hubspot.server.ts';
import { describirFoto, foto } from './server/foto.server.ts';

const intentos = new Map<string, { cantidad: number; hasta: number }>();

function admiteSolicitud(accion: 'estudio' | 'contacto' | 'foto') {
	const id = accion + '-' + getRequestEvent().getClientAddress();
	const ahora = Date.now();
	const registro = intentos.get(id);
	if (registro && registro.hasta > ahora) return ++registro.cantidad <= 8;
	if (intentos.size >= 5000) {
		for (const [clave, entrada] of intentos) {
			if (entrada.hasta <= ahora) intentos.delete(clave);
		}
		if (intentos.size >= 5000) return false;
	}
	intentos.set(id, { cantidad: 1, hasta: ahora + 60000 });
	return true;
}

export const analizar_foto = command(foto, async ({ jpeg }) => {
	accesoPublico();
	if (!admiteSolicitud('foto')) error(429, 'Espera un minuto para analizar otra foto.');
	if (RETFIX_MODO !== 'real' || !OPENAI_API_KEY) error(503, 'Análisis de fotos no disponible.');
	const borrador = await describirFoto(jpeg, OPENAI_API_KEY).catch(() => undefined);
	if (!borrador) error(503, 'No pudimos interpretar la imagen.');
	return borrador;
});

export const crear_estudio = form(necesidad, async (datos, issue) => {
	accesoPublico();
	if (!admiteSolicitud('estudio'))
		invalid(issue.problema('Espera un minuto para crear otro estudio.'));
	return prepararEstudio(datos, RETFIX_MODO === 'real' ? OPENAI_API_KEY : undefined);
});

export const solicitar_plan = form(solicitud, async (datos, issue) => {
	accesoPublico();
	if (!admiteSolicitud('contacto'))
		invalid(issue.correo('Espera un minuto para volver a intentar.'));
	if (RETFIX_MODO === 'demo') return { demo: true, propuesta: datos.propuesta };
	const enviado =
		HUBSPOT_ACCESS_TOKEN && (await enviarSolicitud(datos, HUBSPOT_ACCESS_TOKEN).catch(() => false));
	if (!enviado)
		invalid(
			issue.correo(
				'No pudimos confirmar el envío. Tu propuesta sigue aquí. Reintenta o contáctanos por WhatsApp.'
			)
		);
	return { demo: false, propuesta: datos.propuesta };
});
