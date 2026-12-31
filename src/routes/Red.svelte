<script lang="ts">
	import { prefersReducedMotion } from 'svelte/motion';
	import Icono from './Icono.svelte';
	import { observarEscena } from './escena.ts';

	let { usar }: { usar: (tiendas: number, fallas: number) => void } = $props();
	let tiendas = $state(20);
	let fallas = $state(5);
	let total = $derived(tiendas * fallas);
	let columnas = $derived(Math.min(tiendas, Math.ceil(Math.sqrt(tiendas * 1.2))));
	let filas = $derived(Math.ceil(tiendas / columnas));
	let avance = $state(0.5);
	let activa = $state(false);
	let Maqueta = $state.raw<typeof import('./Tiendas.svelte').default>();

	function preparar(nodo: HTMLElement) {
		return observarEscena(
			nodo,
			(visible) => {
				activa = visible;
				if (visible && !Maqueta) {
					void import('./Tiendas.svelte').then((m) => (Maqueta = m.default)).catch(() => undefined);
				}
			},
			() => {
				const { top, height } = nodo.getBoundingClientRect();
				avance = Math.min(1, Math.max(0, (innerHeight - top) / (innerHeight + height)));
			}
		);
	}
</script>

{#snippet plano()}
	<svg
		class="size-full"
		viewBox={`0 0 ${columnas * 96 + (filas - 1) * 30} ${filas * 74 + (columnas - 1) * 15}`}
		aria-hidden="true"
	>
		<defs>
			<g id="tienda">
				<path d="M6 25 26 8l58 9-21 17Z" fill="white" />
				<path d="M6 25v38l57 9V34Z" fill="#223753" />
				<path d="M84 17v38L63 72V34Z" fill="#a3b0c1" />
				<path d="M11 39v20l29 5V44ZM45 44v23l13 2V46Z" fill="#ffe1bc" />
				<path d="M6 28 0 38l59 9 4-10Z" fill="currentColor" />
			</g>
		</defs>
		{#each Array(tiendas).keys() as i (i)}
			<use
				href="#tienda"
				x={(i % columnas) * 96 + (filas - 1 - Math.floor(i / columnas)) * 30}
				y={Math.floor(i / columnas) * 74 + (i % columnas) * 15}
				color={i % 3 === 0 ? '#c8102e' : '#516783'}
			/>
		{/each}
	</svg>
{/snippet}

<section
	id="origen"
	aria-labelledby="titulo-origen"
	class="overflow-clip bg-paper px-edge py-15 text-ink md:py-[5vw]"
>
	<div class="grid items-center gap-6 md:grid-cols-[43%_1fr] md:gap-[4vw]">
		<div>
			<p class="eyebrow text-brand before:bg-brand">Por qué nació RetFix</p>
			<h2 id="titulo-origen" class="display mt-6">Conocemos el retail por dentro.</h2>
			<p class="mt-6 max-w-[32em] text-lg leading-relaxed text-muted 2xl:text-xl">
				Durante años trabajamos en retail. Una filtración en un local y una chapa trabada en otro
				nos obligaban a coordinar a varios proveedores. A fin de mes costaba saber qué se había
				reparado y qué seguía pendiente.
			</p>
			<p class="mt-4 max-w-[32em] text-lg leading-relaxed 2xl:text-xl">
				Creamos RetFix para que cada tienda tenga un solo contacto. Coordinamos las visitas y tu
				equipo de Operaciones recibe un registro de los trabajos por local.
			</p>
			<a class="inline-link mt-6 text-brand" href="#plan">
				Qué incluye el plan mensual <Icono nombre="bajar" />
			</a>
		</div>
		<div
			class="relative -mx-3 aspect-[1.45] md:-mx-[2vw] md:max-h-[58svh]"
			aria-hidden="true"
			{@attach preparar}
		>
			{#if activa && Maqueta}
				<svelte:boundary>
					<Maqueta
						{tiendas}
						{columnas}
						{filas}
						avance={prefersReducedMotion.current ? 0.5 : avance}
					/>
					{#snippet failed()}{@render plano()}{/snippet}
				</svelte:boundary>
			{:else}
				{@render plano()}
			{/if}
		</div>
	</div>
	<div
		id="red"
		class="mt-7 grid scroll-mt-[min(42svh,100svh-26rem)] items-center gap-x-[3vw] gap-y-4 border-t border-ink/30 pt-6 md:mt-10 md:scroll-mt-[min(65svh,100svh-22rem)] md:grid-cols-[43%_1fr] md:pt-9 lg:scroll-mt-[min(70svh,100svh-19rem)] lg:grid-cols-[31%_1fr_auto] xl:scroll-mt-[min(70svh,100svh-15rem)] xl:grid-cols-[29%_1fr_auto]"
	>
		<div>
			<h3 class="rotulo text-muted">Simula un mes en tu red</h3>
			<div class="mt-3 flex items-center gap-4" aria-live="polite" aria-atomic="true">
				<span
					class="text-[clamp(3.5rem,5.4vw,7rem)] leading-none font-semibold tracking-[-0.07em] text-brand tabular-nums"
				>
					{total.toLocaleString('es-CL')}
				</span>
				<span class="max-w-32 text-base leading-tight font-medium tracking-tight xl:text-lg">
					{total === 1 ? 'aviso' : 'avisos'} por coordinar
				</span>
			</div>
		</div>
		<div class="grid items-end gap-x-8 gap-y-2 sm:grid-cols-2 md:grid-cols-1 xl:grid-cols-2">
			<label class="block">
				<span class="flex justify-between gap-3 font-semibold">
					Tiendas <span class="folio text-lg">{tiendas}</span>
				</span>
				<input
					class="h-10 w-full cursor-pointer accent-brand"
					aria-label="Cantidad de tiendas en la simulación"
					type="range"
					min="1"
					max="100"
					bind:value={tiendas}
				/>
			</label>
			<label class="block">
				<span class="flex justify-between gap-3 font-semibold">
					Fallas por tienda al mes <span class="folio text-lg">{fallas}</span>
				</span>
				<input
					class="h-10 w-full cursor-pointer accent-brand"
					aria-label="Fallas por tienda al mes"
					type="range"
					min="1"
					max="15"
					bind:value={fallas}
				/>
			</label>
		</div>
		<a href="#propuesta" class="inline-link" onclick={() => usar(tiendas, fallas)}>
			Usar estas cifras en mi plan <Icono nombre="flecha" />
		</a>
	</div>
</section>
