# sv

Everything you need to build a Svelte project, powered by [`sv`](https://github.com/sveltejs/cli).

## Creating a project

If you're seeing this, you've probably already done this step. Congrats!

```sh
# create a new project
npx sv create my-app
```

To recreate this project with the same configuration:

```sh
# recreate this project
pnpm dlx sv@1.12.1 create --template minimal --types ts --add prettier eslint vitest="usages:unit,component" playwright="demo:no" tailwindcss="plugins:typography,forms" enhanced-img sveltekit-adapter="adapter:node" drizzle="database:sqlite+sqlite:libsql" better-auth="demo:none" ai-tools="ide:claude-code,pi+delivery:plugin+optInSkills:svelte-mcp-feedback" experimental="features:async,remoteFunctions" --install pnpm .
```

## Adding features

Add features to your project with `sv add`:

```sh
npx sv add
```

For example, to add Tailwind CSS:

```sh
npx sv add tailwindcss
```

## Developing

Once you've created a project and installed dependencies with `npm install` (or `pnpm install` or `yarn`), start a development server:

```sh
npm run dev

# or start the server and open the app in a new browser tab
npm run dev -- --open
```

## Building

To create a production version of your app:

```sh
npm run build
```

You can preview the production build with `npm run preview`.

## Dependencias

Se instala la versión más alta que tenga al menos 7 días publicada. La espera da tiempo a que se detecte un paquete comprometido antes de que llegue al proyecto.

- `minimumReleaseAge` en `pnpm-workspace.yaml` (10080 minutos) hace que `pnpm install` rechace cualquier versión más nueva, también en dependencias transitivas y en el lockfile.
- `cooldown` en `.ncurc.json` hace que `ncu` proponga solo versiones que cumplen la espera.
- `reject` en `.ncurc.json` retiene `typescript` en 6: `typescript-eslint` declara `typescript <6.1.0`. Se quita cuando `pnpm view typescript-eslint peerDependencies.typescript` admita la versión 7.

- `minimumReleaseAgeExclude` admite antes de los 7 días una versión exacta que corrige un aviso de `pnpm audit`. Antes de agregarla se revisa el contenido del paquete. pnpm quita la entrada sola cuando el lockfile pasa a otra versión (`minimumReleaseAgeExcludePrune`).
- `overrides` fuerza `esbuild` 0.25 en `@esbuild-kit/core-utils`, que `drizzle-kit` trae con una versión 0.18 con un aviso de seguridad. Se quita cuando `drizzle-kit` deje de depender de `@esbuild-kit`.

Para actualizar: `ncu -u && pnpm install`, y después `./ci.sh completo`.

## Verificación

`./ci.sh` revisa el cambio contra `origin/main`: tipos, formato, lint y los tests afectados por los archivos cambiados. `./ci.sh completo` corre todo: `pnpm audit`, tipos, lint, tests unitarios y e2e sobre el build. Se usa antes de un despliegue o de una actualización de dependencias.
