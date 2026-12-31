import { z } from 'zod';

const paso = z.enum([
	'portada',
	'red',
	'servicios',
	'foto',
	'ticket',
	'aviso',
	'visita',
	'revision',
	'comparacion',
	'ajuste',
	'corregido',
	'aprobado',
	'pendiente',
	'plan'
]);
const recorrido = z
	.string()
	.trim()
	.max(150)
	.refine(
		(valor) =>
			valor === '' || z.array(paso).max(paso.options.length).safeParse(valor.split(',')).success,
		'El recorrido no es válido. Actualiza la página.'
	);

export const solicitud = z.strictObject({
	nombre: z.string().trim().min(2, 'Escribe tu nombre.').max(90),
	empresa: z.string().trim().min(2, 'Escribe el nombre de tu empresa.').max(120),
	correo: z
		.string()
		.trim()
		.max(254)
		.toLowerCase()
		.pipe(z.email({ message: 'Revisa tu correo.' })),
	propuesta: z.string().trim().min(24, 'Incluye el alcance de la propuesta.').max(3200),
	detalle: z.string().trim().max(400),
	contexto: recorrido,
	origen: z.string().trim().max(80),
	campana: z.string().trim().max(100),
	acepta: z.literal(true, { error: 'Autoriza el contacto para continuar.' })
});

type Solicitud = z.infer<typeof solicitud>;

export async function enviarSolicitud(data: Solicitud, token: string, solicitar = fetch) {
	const resumen = [
		data.propuesta,
		data.detalle && 'Prioridades y acceso\n' + data.detalle,
		'Recorrido en RetFix · ' + (data.contexto || 'directo'),
		data.origen && 'Origen · ' + data.origen,
		data.campana && 'Campaña · ' + data.campana,
		'Contacto autorizado para cotizar este plan.'
	]
		.filter(Boolean)
		.join('\n\n');
	const res = await solicitar('https://api.hubapi.com/crm/v3/objects/contacts/batch/upsert', {
		method: 'POST',
		signal: AbortSignal.timeout(10000),
		headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
		body: JSON.stringify({
			inputs: [
				{
					id: data.correo,
					idProperty: 'email',
					properties: {
						email: data.correo,
						firstname: data.nombre,
						company: data.empresa,
						retfix_solicitud: resumen
					}
				}
			]
		})
	});
	if (!res.ok || res.status === 207) return false;
	return z
		.object({
			status: z.literal('COMPLETE'),
			results: z.array(z.object({ id: z.string().trim().min(1).max(40) })).length(1),
			numErrors: z.literal(0).optional(),
			errors: z.array(z.object({})).max(0).optional()
		})
		.safeParse(await res.json()).success;
}
