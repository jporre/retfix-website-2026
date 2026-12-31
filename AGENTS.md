# CLAUDE.md — www.retfix.cl

Guía operativa para Claude Code en este repositorio. Proyecto nuevo: sitio web comercial de retfix sobre SvelteKit 3 con remote functions, Svelte 5 en modo runes, Tailwind 4, Better Auth sobre MongoDB y adapter-node.

Objetivo de diseño: que cada feature se entienda leyendo dos archivos. Antes de agregar un archivo, una capa o una dependencia, comprobar que el problema no se resuelve con lo que ya existe.

## Reglas absolutas de Git

- **NUNCA** hacer push a `main` ni a ninguna rama que no sea la rama activa de trabajo, sin permiso del usuario.
- **NUNCA** hacer cherry-pick, rebase, merge ni ninguna operación que mueva commits entre ramas sin orden explícita del usuario.
- Estas reglas no tienen excepciones, sin importar el contexto.

## Estructura: un feature es una carpeta de rutas

Un feature vive completo en su carpeta bajo `src/routes/`. La mayoría de los features son dos archivos:

```
src/routes/<feature>/
  +page.svelte      pantalla: markup y componentes
  data.remote.ts    remote functions: toda la lectura y escritura de datos del feature
```

Otros archivos se agregan en la carpeta del feature solo cuando hacen falta:

| Archivo                   | Cuándo se justifica                                                                 |
| ------------------------- | ----------------------------------------------------------------------------------- |
| `NombreComponente.svelte` | Un bloque se repite dentro del feature, o `+page.svelte` ya no se lee de una pasada |
| `schemas.ts`              | El cliente necesita el schema zod (validación `preflight` de un formulario)         |
| `server/nombre.server.ts` | Lógica de servidor que no cabe con claridad en `data.remote.ts`                     |
| `tests/`                  | Tests del feature: `*.spec.ts`, `*.svelte.spec.ts`, `*.e2e.ts`                      |
| `README.md`               | Hay una decisión o un porqué que el código no explica                               |

Reglas:

- **`src/lib/` es solo para lo que usan 3 o más features.** Con dos consumidores, el segundo importa desde la carpeta del primero. Con el tercero, el código se mueve a `src/lib/`. La infraestructura transversal ya vive ahí: `src/lib/server/db.ts`, `src/lib/server/auth.ts`, `src/lib/server/auth-guards.ts`, `src/lib/auth-client.ts`.
- **Sin `load()`.** No crear `+page.server.ts`, `+layout.server.ts` ni `+page.ts` para traer datos: los datos llegan por remote functions. `+server.ts` solo para lo que una remote function no puede servir: webhooks, callbacks de OAuth, binarios, healthcheck, sitemap.
- **Código de servidor en `server/`, con sufijo `.server.ts`.** Los archivos de servidor de un feature van en su carpeta `server/`. El sufijo sigue siendo obligatorio: dentro de `src/routes/`, una carpeta `server/` no protege nada, porque SvelteKit 3 solo la trata como exclusiva de servidor fuera de `src/routes`. El sufijo sí hace fallar el build si el cliente importa el archivo.
- **Tests en `tests/`.** Un test nunca queda junto al archivo que prueba: va en una carpeta `tests/` y lleva el nombre de ese archivo. En un feature, `server/tickets.server.ts` se prueba en `tests/tickets.server.spec.ts`. La regla vale también fuera de `src/routes/`: `src/lib/permisos.ts` se prueba en `src/lib/tests/permisos.spec.ts`.
- **Cada archivo va en el nivel al que pertenece.** Una subcarpeta del feature con código de servidor propio tiene su propia `server/` y su propia `tests/`. Lo que usan varias subcarpetas sube a las del feature.

  ```
  src/routes/(admin)/admin/agente/
    +page.svelte
    data.remote.ts
    server/                  lo que usa todo el feature
    tests/
    kb/                      una pantalla: +page.svelte y data.remote.ts
    slack/
      events/+server.ts
      server/                lo que usa solo slack/
      tests/
  ```

- **Siempre `.ts`, nunca `.js`.**

## Remote functions

Son la única vía de datos. En SvelteKit 3.2 siguen siendo experimentales (`experimental.remoteFunctions` y `compilerOptions.experimental.async` en `vite.config.ts`), así que la API puede cambiar entre versiones menores. Ante una duda, la fuente es `node_modules/@sveltejs/kit/types/index.d.ts` y https://svelte.dev/docs/kit/remote-functions, no la memoria.

| Tipo        | Uso                                                                                                                                              |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `prerender` | Lectura de contenido público que solo cambia con un deploy. Se calcula en el build y se sirve como archivo estático. No usar con datos privados. |
| `query`     | Lectura dinámica: depende del usuario o cambia entre deploys.                                                                                    |
| `form`      | Escritura. Es la opción por defecto, porque funciona sin JavaScript.                                                                             |
| `command`   | Escritura que no nace de un formulario. No puede hacer `redirect` ni llamarse durante el render.                                                 |

### Ejemplo de un feature completo

La colección `Vacante` es ilustrativa, no existe. `src/routes/vacantes/data.remote.ts`:

```ts
import { form, query } from '$app/server';
import { invalid } from '@sveltejs/kit';
import { z } from 'zod';
import { accesoPublico, requireUser } from '#lib/server/auth-guards.ts';
import { db } from '#lib/server/db.ts';

export const get_vacantes = query(async () => {
	accesoPublico();
	const vacantes = await db
		.collection<{ titulo: string; ciudad: string }>('Vacante')
		.find({ activa: true }, { projection: { titulo: 1, ciudad: 1 } })
		.sort({ publicada: -1 })
		.limit(50)
		.toArray();
	return vacantes.map(({ _id, titulo, ciudad }) => ({ id: _id.toHexString(), titulo, ciudad }));
});

export const crear_vacante = form(
	z.strictObject({
		titulo: z.string().trim().min(3).max(120),
		ciudad: z.string().trim().min(2).max(80)
	}),
	async (data, issue) => {
		const user = requireUser();
		const vacantes = db.collection('Vacante');
		if (await vacantes.findOne({ titulo: data.titulo }, { projection: { _id: 1 } })) {
			invalid(issue.titulo('Ya existe una vacante con ese título'));
		}
		await vacantes.insertOne({ ...data, activa: true, publicada: new Date(), creadaPor: user.id });
		await get_vacantes().refresh();
	}
);
```

`src/routes/vacantes/+page.svelte`:

```svelte
<script lang="ts">
	import { crear_vacante, get_vacantes } from './data.remote.ts';
</script>

<svelte:boundary>
	<ul>
		{#each await get_vacantes() as vacante (vacante.id)}
			<li>{vacante.titulo} — {vacante.ciudad}</li>
		{/each}
	</ul>

	{#snippet pending()}
		<p>Cargando…</p>
	{/snippet}

	{#snippet failed()}
		<p>No se pudieron cargar las vacantes.</p>
	{/snippet}
</svelte:boundary>

<form {...crear_vacante}>
	<label>
		Título
		<input {...crear_vacante.fields.titulo.as('text')} />
	</label>
	{#each crear_vacante.fields.titulo.issues() as issue (issue.message)}
		<p role="alert">{issue.message}</p>
	{/each}

	<label>
		Ciudad
		<input {...crear_vacante.fields.ciudad.as('text')} />
	</label>

	<button>Publicar</button>
</form>
```

### Reglas en `data.remote.ts`

- **Guard en la primera línea de cada función**, también en las públicas (ver «Seguridad»).
- **Todo argumento se valida con un schema zod.** No usar `'unchecked'`. Una función sin argumentos no declara schema, y SvelteKit rechaza con 400 cualquier argumento que le envíen. Cómo escribir el schema: «Entrada no confiable», en «Seguridad».
- **Solo se exportan remote functions.** SvelteKit falla si un `*.remote.ts` exporta otra cosa o un `default`. Los helpers quedan sin exportar o van a un `.server.ts` en `server/`; un schema que el cliente necesita va a `schemas.ts`.
- **Una `query` no puede leer `url`, `params` ni `route`, ni escribir cookies.** El valor se pasa como argumento: `get_post(page.params.slug)`. En `form` y `command` esas propiedades son las de la página que llama, que el cliente controla: no sirven para decidir permisos.
- **Devolver la forma final que la pantalla dibuja.** Proyección y `limit` en la consulta, `ObjectId` convertido a string, solo los campos que se muestran. Todo lo que la función devuelve viaja serializado al navegador.
- **Después de escribir, refrescar solo lo afectado** con `get_x().refresh()` o `get_x(id).set(valor)` dentro del `form` o `command`. El dato nuevo vuelve en la misma respuesta. Si un `form` no llama a ninguno, SvelteKit recarga todas las queries de la página.
- **Lecturas repetidas por ítem de una lista** usan `query.batch`, que junta las llamadas en una sola consulta.
- **Errores de campo** con `invalid(issue.campo('...'))`. `fail()` y los objetos `{success: false}` no aplican a un `form` remoto.
- **Import con extensión:** `from './data.remote.ts'`. SvelteKit reconoce un módulo remoto por el patrón `/[/.]remote\.[^/]+$/`; sin la extensión, Vite entra al código de servidor.

### Reglas en `+page.svelte`

- **Leer con `await` en el markup**, dentro de un `<svelte:boundary>` con `pending` y `failed`. No cargar datos con `onMount`, `$effect` ni `fetch`.
- **Campos de formulario con `.as(...)`.** SvelteKit 3 rechaza los atributos `name` escritos a mano.
- **Sin lógica de negocio.** La página dibuja lo que la remote function devuelve. Filtrar u ordenar en el cliente con `$derived` es válido para listas de menos de 1000 ítems.

## Seguridad

Cualquier cliente puede llamar a cualquier remote function por HTTP, desde cualquier página o sin página. Proteger la pantalla no protege el dato. Por eso el control va dentro de cada función, y es su primera línea.

Los guards viven en `src/lib/server/auth-guards.ts`:

- `requireUser()` — devuelve el usuario de la sesión; rechaza con 401 si no hay sesión.
- `accesoPublico()` — no hace nada. Declara que la función es pública a propósito, para que una función sin guard sea siempre un error visible en la revisión.
- `requirePermiso(permiso)` — como `requireUser()`, y además rechaza con 403 si el usuario no tiene el permiso.
- `tienePermiso(permiso)` — `true` o `false`, para mostrar u ocultar partes de una respuesta.

Un guard nuevo (rol, dueño del recurso) se agrega en ese archivo, con su test en `src/lib/server/tests/`. No definir helpers de autorización locales en un feature.

La sesión la resuelve `src/hooks.server.ts` con Better Auth y la deja en `locals.user`, `locals.session` y `locals.permisos`. El login es solo federado (Google y Microsoft). Entra únicamente quien tiene un email verificado por el proveedor y un usuario activo en la colección `User` del sistema existente. Esa condición se revisa en cada request: un usuario desactivado pierde la sesión.

### Entrada no confiable

Todo argumento de una remote function viene del cliente y puede ser un ataque, aunque la pantalla nunca lo envíe así. El schema zod es la única puerta: lo que no cumple se rechaza, no se corrige.

- **Schemas cerrados y acotados.** Objetos con `z.strictObject`, que rechaza claves de más (también `__proto__` y `constructor`). Todo string con `.trim()` y `.max(n)`; todo número con `.int()` o `.finite()`, `.min()` y `.max()`; todo array con `.max(n)`. Valores de un conjunto fijo con `z.enum`. No usar `z.any()`, `z.unknown()`, `z.record()`, `z.looseObject` ni `.passthrough()`.
- **Inyección NoSQL.** Un valor del cliente entra a un filtro de MongoDB solo como primitivo validado. Si el schema deja pasar un objeto, `{ "$ne": null }` en lugar de un string abre la consulta. Nunca `$where`, `$function`, `$accumulator` ni `$expr` construidos con datos del cliente.
- **El cliente no elige nombres de campo.** Ni campos, ni rutas con puntos, ni operadores. Un orden o filtro por columna se valida con `z.enum(['fecha', 'nombre'])` y se traduce con un mapa a la clave real.
- **`ObjectId`:** `z.string().regex(/^[0-9a-f]{24}$/i)`, y después `ObjectId.createFromHexString(id)`.
- **Búsqueda con `$regex`:** el texto se escapa con `RegExp.escape(texto)` y tiene `.max()` corto. Sin escape, el cliente inyecta comodines o un patrón que bloquea la base (ReDoS).
- **Salida HTML.** Svelte escapa `{valor}`. `{@html}` solo con contenido propio, nunca con texto que escribió un usuario.
- **URLs del cliente.** Un enlace guardado o mostrado se valida con `z.url({ protocol: /^https?$/ })`, para bloquear `javascript:`. Un `redirect()` a un destino que llega del cliente acepta solo rutas internas: empiezan con `/` y no con `//`.
- **Nada del cliente se concatena** en una expresión regular, una ruta de archivo, un comando de shell ni un header.

### Permisos

Un permiso es `verbo:sustantivo`. Los verbos son cinco: `leer`, `crear`, `editar`, `eliminar` y `ejecutar` (no `ver`). El sustantivo va en español, en minúsculas, en singular y con guiones. La granularidad va en el sustantivo: `editar:proyecto-estado`, no un verbo nuevo.

El catálogo es `PERMISOS` en `src/lib/permisos.ts`. `requirePermiso` y `tienePermiso` solo aceptan claves del catálogo, así que un permiso mal escrito no compila.

### Tipos

Cada feature declara un tipo TypeScript solo con los campos que proyecta. No hay schemas globales de las colecciones

### Nombres

Colecciones en PascalCase singular: `Task`, `User`, `TaskAnswer`.

## Manejo de errores

```ts
import { error } from '@sveltejs/kit';

export const get_item = query(z.string().regex(/^[0-9a-f]{24}$/i), async (id) => {
	accesoPublico();
	const item = await buscar(id);
	if (!item) error(404, 'No encontrado');
	return item;
});
```

- `error()` lanza: no lleva `throw` y no se envuelve en `try/catch`. Lo mismo vale para `redirect()`. Devolver `{status: 404, error: '...'}` es un error, porque el cliente lo recibe como respuesta exitosa.
- El error llega al `<svelte:boundary>` o `+error.svelte` más cercano como `App.Error` (`status` y `message`), no como `Error`. Un `command` rechaza con `HttpError`: el mensaje está en `err.body.message`. No usar `e instanceof Error`.
- `redirect()` funciona en `query` y `form`, no en `command`.

## Rendimiento

- Contenido público que no cambia entre deploys: `prerender`, no `query`.
- Imágenes con `<enhanced:img>` (el plugin `enhancedImages` ya está configurado).
- Navegación con `href`, no con `goto()`. Estado derivado con `$derived`, no con `$state` más `$effect`.
- Una dependencia de cliente nueva se justifica contra su peso en el bundle. Lo que puede calcular el servidor se calcula en el servidor.

## SvelteKit 3: diferencias con versiones anteriores

El código de ejemplo que circula es en su mayoría de SvelteKit 2. En este proyecto:

| Antes                                         | Ahora                                                                |
| --------------------------------------------- | -------------------------------------------------------------------- |
| `svelte.config.js`                            | Opciones del plugin `sveltekit()` en `vite.config.ts`                |
| `$lib/...`                                    | `#lib/...` con extensión (`imports` en `package.json`)               |
| `$env/static/private`, `$app/environment`     | `$app/env/private`, `$app/env`; variables declaradas en `src/env.ts` |
| `$app/stores`                                 | `$app/state` (`page.url`, sin prefijo `$`)                           |
| `invalidateAll()`                             | `refreshAll()`; preferir `refresh()` sobre una query concreta        |
| `import type { Handle } from '@sveltejs/kit'` | `from '@sveltejs/kit/hooks'`                                         |
| `error(404, { message })`                     | `error(404, 'mensaje')`                                              |
| `base`, `assets` de `$app/paths`              | `resolve()`, `asset()`                                               |
| `src/params/*.ts`                             | `src/params.ts` con `defineParams`                                   |

## Convenciones de código

- snake_case para remote functions: `get_vacantes`, `crear_vacante`. PascalCase para componentes.
- Estilos con clases de Tailwind 4. La hoja global es `src/routes/layout.css`.
- shadcn-svelte y Lucide no están instalados. Si se agregan: imports por namespace (`import * as Card from '#lib/components/ui/card'`), componentes sin modificar sus estilos, tokens semánticos (`primary`, `muted`, `destructive`) en vez de colores directos, e íconos por archivo (`import Plus from '@lucide/svelte/icons/plus'`).

## Comandos

`pnpm dev` · `pnpm dev:ports` (dev servers de este repositorio y sus worktrees; `--kill` los detiene) · `pnpm check:env` (compara `.env`, `.env.example` y `.env.test` con `src/env.ts`) · `pnpm permisos` · `pnpm sesion:dev <email>` (sesión de dev para el browser) · `pnpm check` (tipos) · `pnpm lint` · `pnpm format` · `pnpm test:unit` · `pnpm test:e2e`

## Testing

Se prueba el código, por calidad y seguridad, y se prueban las pantallas, porque el software lo usa una persona en un navegador.

- **Vitest**, dos proyectos: `*.spec.ts` corre en Node; `*.svelte.spec.ts` corre en Chromium con `vitest-browser-svelte`.
- **Playwright** para e2e: `*.e2e.ts`, uno por historia de usuario.
- Los tests viven en una carpeta `tests/`, nunca junto al archivo que prueban (ver «Estructura»).
- `.env.test` trae valores fijos para Vitest. `src/lib/server/mongo.global-setup.ts` levanta dos MongoDB temporales con `mongodb-memory-server`, uno por región, en los puertos de `.env.test`. Los tests importan `db.ts` real, sin `vi.mock`, y cierran con `afterAll(closeDbs)`.
- Las bases de test se comparten entre archivos que corren en paralelo. Cada test crea sus documentos con `_id` y emails propios y filtra por ellos. No borrar colecciones ni contar documentos sin filtro.
- El login es solo federado: no hay usuario y clave de prueba. Las credenciales nunca se escriben en el repositorio ni en el transcript.

## Auth de pruebas (browser)

- estrategia: session-mint
- comando: `pnpm sesion:dev <email>`
- email_seed: env `B7_SESSION_EMAIL` (un usuario activo en `User` de la base de dev)
- archivo: `.auth/dev.json` (storage state de Playwright, en `.gitignore`)
- cookie: `better-auth.session_token`
- nota: `scripts/sesion-dev.ts` usa el plugin `testUtils` de Better Auth en una instancia aparte, nunca en `auth.ts`. Firma la cookie con `BETTER_AUTH_SECRET` del `.env`, así que el dev server debe usar el mismo `.env`. Rechaza un `ORIGIN` que no sea `localhost` o `127.0.0.1`. Solo escribe en `authUser` y `authSession` de `main`, por eso no sigue las reglas de dry-run de los scripts de datos. Para usar la sesión: `agent-browser --state .auth/dev.json` o `storageState` en Playwright. La sesión vence a los 7 días; se vuelve a correr el comando.

## Git worktrees

El equipo trabaja cada rama en su propio git worktree.

## Documentación

- Toda la documentación en español neutro, con tildes y ñ.
- Sin comentarios inline en el código. El porqué de algo no obvio va en el `README.md` de la carpeta del feature, anclado por nombre de símbolo, no por número de línea.
- No hay changelog: git es el changelog.
