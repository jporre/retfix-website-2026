import { z } from 'zod';

const salida = z.object({
	status: z.literal('completed'),
	output: z
		.array(
			z.object({
				type: z.string().trim().max(64),
				content: z
					.array(
						z.object({
							type: z.string().trim().max(40),
							text: z.string().trim().max(4500).optional()
						})
					)
					.max(8)
					.optional()
			})
		)
		.max(8)
});

type Consulta = {
	nombre: 'estudio' | 'ticket';
	instrucciones: string;
	entrada: string;
	campos: string[];
	imagen?: string;
};

export async function consultarIA(
	{ nombre, instrucciones, entrada, campos, imagen }: Consulta,
	clave: string,
	solicitar: typeof fetch
): Promise<unknown> {
	const res = await solicitar('https://api.openai.com/v1/responses', {
		method: 'POST',
		headers: { Authorization: 'Bearer ' + clave, 'Content-Type': 'application/json' },
		signal: AbortSignal.timeout(18000),
		body: JSON.stringify({
			model: 'gpt-5-mini',
			store: false,
			reasoning: { effort: 'minimal' },
			max_output_tokens: 900,
			instructions: instrucciones,
			input: imagen
				? [
						{
							role: 'user',
							content: [
								{ type: 'input_text', text: entrada },
								{
									type: 'input_image',
									image_url: 'data:image/jpeg;base64,' + imagen,
									detail: 'auto'
								}
							]
						}
					]
				: entrada,
			text: {
				format: {
					type: 'json_schema',
					name: nombre,
					strict: true,
					schema: {
						type: 'object',
						properties: Object.fromEntries(campos.map((campo) => [campo, { type: 'string' }])),
						required: campos,
						additionalProperties: false
					}
				}
			}
		})
	});
	if (!res.ok) return;
	const texto = salida
		.parse(await res.json())
		.output.find((item) => item.type === 'message')
		?.content?.find((item) => item.type === 'output_text')?.text;
	if (texto) return JSON.parse(texto);
}
