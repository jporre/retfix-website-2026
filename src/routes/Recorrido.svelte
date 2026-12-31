<script lang="ts">
	import { prefersReducedMotion } from 'svelte/motion';
	import Icono from './Icono.svelte';
	import Reporte from './Reporte.svelte';
	import { servicios } from './servicios.ts';
	import { observarEscena } from './escena.ts';

	let { verPaso }: { verPaso: (paso: string) => void } = $props();
	const etapas = ['aviso', 'visita', 'revision'];
	let etapa = $state(0);
	let reporte: { verTicket: () => void };
	let progreso = $state(0);
	let decision = $state<'pendiente' | 'ajuste' | 'corregido' | 'aprobado'>('pendiente');
	let angulo = $state(0);
	let antes = $state(false);
	let activa = $state(false);
	let Modelo = $state.raw<typeof import('./Luminarias.svelte').default>();
	let reparado = $derived(etapa === 2 && !antes);

	const sello = $derived(
		etapa === 0
			? 'Recibido'
			: etapa === 1
				? 'Agendada'
				: decision === 'aprobado'
					? 'Cerrado'
					: decision === 'ajuste'
						? 'En ajuste'
						: 'Por aprobar'
	);
	const responsable = $derived(
		etapa === 0
			? 'RetFix'
			: etapa === 1 || decision === 'ajuste'
				? 'Técnico'
				: decision === 'aprobado'
					? 'Sin pendientes'
					: 'Tienda'
	);

	function seguir(nodo: HTMLElement) {
		const textos = [...nodo.querySelectorAll('article')];
		const movil = matchMedia('(max-width: 47.99rem)');
		function leer() {
			const foco = innerHeight * (movil.matches ? 0.74 : 0.54);
			const bloques = textos.map((texto) => texto.getBoundingClientRect());
			const [inicio, visita, revision] = bloques.map(({ top, height }) => top + height / 2);
			progreso =
				foco <= visita
					? Math.max(0, (foco - inicio) / (visita - inicio))
					: 1 + Math.min(1, (foco - visita) / (revision - visita));
			const actual = bloques.findIndex(({ top, bottom }) => top <= foco && bottom > foco);
			if (actual < 0) return;
			if (etapa !== actual) antes = false;
			etapa = actual;
			verPaso(etapas[actual]);
		}
		return observarEscena(
			nodo,
			(visible) => {
				activa = visible;
				if (visible && !Modelo) {
					void import('./Luminarias.svelte')
						.then((m) => (Modelo = m.default))
						.catch(() => undefined);
				}
			},
			leer
		);
	}

	function revisar(estado: typeof decision) {
		antes = false;
		decision = estado;
		verPaso(estado);
	}
</script>

{#snippet esquema()}
	<svg aria-hidden="true" viewBox="0 0 420 240" class="size-full">
		<defs>
			<linearGradient id="luz" x2="0" y2="1">
				<stop stop-color="#ffcd82" stop-opacity=".6" /><stop
					offset="1"
					stop-color="#ffcd82"
					stop-opacity="0"
				/>
			</linearGradient>
		</defs>
		<path d="M0 32h420" stroke="#728094" stroke-width="6" />
		{#each [85, 210, 335] as x (x)}
			{const encendido = $derived(x !== 210 || reparado)}
			<g transform={'translate(' + x + ',32)'}>
				<path d="M0 0v24" stroke="#728094" stroke-width="7" />
				<rect x="-25" y="20" width="50" height="63" rx="5" fill="#16243a" stroke="#9fa9b8" />
				{#if encendido}<path d="M-22 82h44l48 120H-70z" fill="url(#luz)" />{/if}
				<ellipse cy="82" rx="24" ry="7" fill={encendido ? '#ffe1a1' : '#515e70'} />
			</g>
		{/each}
	</svg>
{/snippet}

<section
	aria-label="Una reparación de principio a fin"
	class="recorrido relative grid grid-cols-1 bg-night md:grid-cols-[43%_57%]"
	{@attach seguir}
>
	<div
		class="escena sticky z-10 flex min-w-0 flex-col justify-center bg-night md:col-start-2 md:row-start-1"
	>
		<div class="relative flex items-center justify-between gap-2 px-edge pt-3 md:pl-6">
			<div class="flex items-center gap-2 sm:gap-4">
				<span class="folio text-lg text-signal sm:text-2xl">{servicios[0].folio}</span>
				<p class="rotulo text-white/85">Vitrina · {servicios[0].tienda}</p>
			</div>
			{#key sello}
				<span
					class={[
						'sello',
						etapa === 1
							? 'text-blue-300'
							: responsable === 'Tienda'
								? 'text-tienda'
								: responsable === 'Técnico'
									? 'text-tecnico'
									: 'text-white'
					]}
				>
					{sello}
				</span>
			{/key}
		</div>
		<div class="modelo relative min-h-0 flex-1" aria-hidden="true">
			{#if Modelo && activa}
				<svelte:boundary>
					<Modelo
						progreso={prefersReducedMotion.current ? etapa : progreso}
						{reparado}
						{angulo}
						desviado={decision === 'ajuste'}
						reducir={prefersReducedMotion.current}
					/>
					{#snippet failed()}{@render esquema()}{/snippet}
				</svelte:boundary>
			{:else}
				{@render esquema()}
			{/if}
		</div>
		<div class="flex items-center justify-between gap-2 px-edge md:pl-6">
			<p class="flex items-center gap-2 text-xs font-semibold sm:text-sm">
				<span
					class={[
						'inline-block size-2.5 border border-white/40',
						responsable === 'Tienda'
							? 'bg-tienda'
							: responsable === 'Técnico'
								? 'bg-tecnico'
								: 'bg-white'
					]}
				></span>
				{responsable === 'Sin pendientes'
					? responsable
					: responsable === 'Técnico'
						? 'Le toca al técnico'
						: responsable === 'Tienda'
							? 'Le toca a la tienda'
							: 'Le toca a RetFix'}
			</p>
			<p class="text-xs text-white/80 tabular-nums sm:text-sm">
				{reparado ? '3' : '2'} de 3 focos activos
			</p>
		</div>
		<div class="relative flex h-14 items-center justify-between gap-2 px-edge md:mb-[6svh] md:pl-6">
			{#if Modelo}
				<label class="flex items-center gap-3 text-sm text-white/85">
					<Icono nombre="girar" /><span class="hidden lg:block">Girar vista</span>
					<input
						type="range"
						min="-45"
						max="45"
						step="1"
						bind:value={angulo}
						aria-label="Girar vista en 3D"
						class="h-11 w-25 cursor-ew-resize accent-white sm:w-36"
					/>
				</label>
			{/if}
			{#if etapa === 2}
				<button
					type="button"
					class="min-h-11 rounded-md border border-white/40 px-4 text-sm font-medium hover:bg-white/10"
					onclick={() => {
						antes = !antes;
						verPaso('comparacion');
					}}
				>
					{antes ? 'Ver después' : 'Ver antes'}
				</button>
			{:else}
				<span class="text-xs text-white/70">Caso ilustrativo</span>
			{/if}
		</div>
	</div>

	<div class="px-edge md:col-start-1 md:row-start-1 md:pr-2">
		<article id="caso">
			<p class="eyebrow">01 / Aviso en tienda</p>
			<h2 class="display">Un foco menos en la vitrina.</h2>
			<p class="lead">
				La encargada de Providencia registra la falla con una foto. Dos de los tres focos funcionan.
				El aviso llega a RetFix y la tienda sigue atendiendo.
			</p>
			<a class="inline-link" href="#visita">Seguir la reparación <Icono nombre="bajar" /></a>
		</article>
		<article id="visita">
			<p class="eyebrow">02 / Coordinación y visita</p>
			<h2 class="display">La tienda se ocupa de vender.</h2>
			<p class="lead">
				RetFix revisa la cobertura. Con el visto bueno de supervisión, coordina el acceso con el
				mall y envía al técnico con el repuesto. Si hay un costo extra, lo cotiza antes.
			</p>
			<a class="inline-link" href="#revision">Revisar el resultado <Icono nombre="bajar" /></a>
		</article>
		<article id="revision">
			<p class="eyebrow">03 / Control de calidad</p>
			<h2 class="display">La tienda tiene la última palabra.</h2>
			<div aria-live="polite">
				{#if decision === 'aprobado'}
					<p class="lead">
						Trabajo aprobado. Queda el registro con las fotos y la conformidad de la tienda. Los
						avisos de Las Condes y Ñuñoa siguen pendientes.
					</p>
				{:else if decision === 'ajuste'}
					<p class="lead">
						«El foco enciende, pero apunta fuera de la vitrina». El trabajo sigue abierto y el
						técnico recibe tu observación.
					</p>
				{:else if decision === 'corregido'}
					<p class="lead">
						El técnico corrigió la orientación y volvió a documentar el resultado. Ahora los tres
						focos iluminan la vitrina.
					</p>
				{:else}
					<p class="lead">
						Vuelven a encender los tres focos. Con las fotos del antes y después, la tienda puede
						aprobar el trabajo o pedir un ajuste. Pruébalo aquí.
					</p>
				{/if}
			</div>
			<div class="flex flex-wrap items-center gap-x-5 gap-y-2">
				{#if decision === 'aprobado'}
					<a class="cta" href="#reporte" onclick={() => reporte.verTicket()}>
						Ver cierre en el reporte <Icono nombre="bajar" />
					</a>
					<button type="button" class="inline-link" onclick={() => revisar('pendiente')}>
						Volver a probar
					</button>
				{:else if decision === 'ajuste'}
					<button type="button" class="cta" onclick={() => revisar('corregido')}>
						Ver corrección <Icono nombre="seguir" />
					</button>
				{:else}
					<button type="button" class="cta" onclick={() => revisar('aprobado')}>
						Aprobar arreglo <Icono nombre="listo" />
					</button>
					<button type="button" class="inline-link" onclick={() => revisar('ajuste')}>
						Pedir ajuste
					</button>
				{/if}
			</div>
		</article>
	</div>
</section>

<Reporte bind:this={reporte} {decision} />

<style>
	.sello {
		animation: sellar 0.34s ease-out;
	}
	.escena {
		top: 4.25rem;
		height: calc(100svh - 4.25rem);
		padding-top: 5svh;
	}
	.modelo {
		background: radial-gradient(ellipse at 52% 45%, #293749 0%, transparent 68%);
		mask-image: linear-gradient(transparent, black 8%, black 88%, transparent);
	}
	article {
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: flex-start;
		min-height: calc(100svh - 4.25rem);
		gap: clamp(1.25rem, 3svh, 2.25rem);
		padding-block: 3rem;
	}
	article .lead {
		max-width: 31em;
	}
	@media (max-width: 47.99rem) {
		.escena {
			height: 39svh;
			padding-top: 0;
			border-bottom: 1px solid rgb(255 255 255 / 15%);
		}
		article {
			min-height: calc(61svh - 4.25rem);
			scroll-margin-top: 39svh;
			padding-block: 2rem;
			gap: 1rem;
		}
		article + article {
			border-top: 1px solid rgb(255 255 255 / 15%);
		}
	}
	@media (max-height: 32rem) {
		.escena {
			position: relative;
			top: 0;
			height: 84svh;
		}
		article {
			scroll-margin-top: 0;
		}
	}
</style>
