import { defineEnvVars } from '@sveltejs/kit/env';
import { z } from 'zod';

export const variables = defineEnvVars({
	DATABASE_URL: { description: 'Conexión a la base de datos.' },
	ORIGIN: { description: 'Origen de la aplicación.' },
	BETTER_AUTH_SECRET: { description: 'Secreto de firma de sesiones.' },
	RETFIX_MODO: { public: true, schema: z.enum(['demo', 'real']).default('demo') },
	OPENAI_API_KEY: { schema: z.string().trim().max(512).optional() },
	HUBSPOT_ACCESS_TOKEN: { schema: z.string().trim().max(512).optional() }
});
