<script lang="ts">
	let { ajuste }: { ajuste: boolean } = $props();
	let division = $state(50);
	let resultado = $derived(ajuste ? 'Objetivo' : 'Después');
</script>

<figure class="min-w-0">
	<div class="relative isolate aspect-[2.05] overflow-hidden bg-night text-white">
		<enhanced:img
			src="./assets/despues.png?w=480;768;1024;1536"
			sizes="(min-width: 1024px) 46vw, 90vw"
			alt="Vitrina con los tres focos encendidos e iluminando la chaqueta"
			loading="lazy"
			class="absolute inset-0 size-full object-cover"
		/>
		<div class="absolute inset-0" style:clip-path={'inset(0 ' + (100 - division) + '% 0 0)'}>
			<enhanced:img
				src="./assets/antes.png?w=192;640;960;1536"
				sizes="(min-width: 1024px) 46vw, 90vw"
				alt="Vitrina con el foco central apagado y la chaqueta en sombra"
				loading="lazy"
				class="size-full object-cover"
			/>
		</div>
		<div
			class="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white"
			style:left={division + '%'}
			aria-hidden="true"
		>
			<span
				class="absolute top-1/2 left-1/2 grid size-11 -translate-1/2 place-items-center rounded-full border-2 border-white bg-brand shadow-md"
			>
				<svg
					viewBox="0 0 24 24"
					class="size-6"
					fill="none"
					stroke="currentColor"
					stroke-width="1.8"
					stroke-linecap="round"
					stroke-linejoin="round"
				>
					<path d="m8 7-5 5 5 5m8-10 5 5-5 5" />
				</svg>
			</span>
		</div>
		<input
			class="absolute inset-0 size-full cursor-ew-resize touch-pan-y opacity-0"
			type="range"
			min="0"
			max="100"
			bind:value={division}
			aria-label="Comparar fotos de la vitrina de Providencia"
			aria-valuetext={division +
				'% de la foto inicial y ' +
				(100 - division) +
				'% de la foto ' +
				(ajuste ? 'de referencia' : 'final')}
		/>
	</div>
	<figcaption class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-0.5">
		<p class="rotulo text-muted">Vitrina · Providencia</p>
		<div class="flex items-center gap-4 text-sm font-semibold">
			<button
				type="button"
				class="min-h-11 hover:underline aria-pressed:text-brand"
				aria-pressed={division === 100}
				onclick={() => (division = 100)}
			>
				Antes
			</button>
			<button
				type="button"
				class="min-h-11 hover:underline aria-pressed:text-brand"
				aria-pressed={division > 0 && division < 100}
				onclick={() => (division = 50)}
			>
				Comparar
			</button>
			<button
				type="button"
				class="min-h-11 hover:underline aria-pressed:text-brand"
				aria-pressed={division === 0}
				onclick={() => (division = 0)}
			>
				{resultado}
			</button>
		</div>
	</figcaption>
</figure>

<style>
	figure > div:has(input:focus-visible) {
		outline: 3px solid var(--color-brand);
		outline-offset: 4px;
	}
</style>
