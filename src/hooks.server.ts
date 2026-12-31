import type { Handle } from '@sveltejs/kit/hooks';
import { building } from '$app/env';
import { getSessionCookie } from 'better-auth/cookies';
import { svelteKitHandler } from 'better-auth/svelte-kit';

const handleBetterAuth: Handle = async ({ event, resolve }) => {
	if (!getSessionCookie(event.request) && !event.url.pathname.startsWith('/api/auth/'))
		return resolve(event);
	const { auth } = await import('#lib/server/auth.ts');
	const session = await auth.api.getSession({ headers: event.request.headers });

	if (session) {
		event.locals.session = session.session;
		event.locals.user = session.user;
	}

	return svelteKitHandler({ event, resolve, auth, building });
};

export const handle: Handle = handleBetterAuth;
