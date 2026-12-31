<script lang="ts">
	import { RETFIX_MODO } from '$app/env/public';
	import { analizar_foto } from './data.remote.ts';
	import { servicios, prepararFoto } from './servicios.ts';
	import Icono from './Icono.svelte';
	import Foto from './Foto.svelte';

	let {
		incluir,
		verPaso
	}: {
		incluir: (texto: string) => void;
		verPaso: (paso: string) => void;
	} = $props();

	const demo = RETFIX_MODO === 'demo';
	let entrada: HTMLInputElement;
	let seleccion = $state(0);
	let propia = $state('');
	let version = 0;
	let estado = $state<'ticket' | 'editar' | 'confirmado' | 'consulta' | 'analizando'>('ticket');
	let mensaje = $state('');
	let ejemplo = $derived(servicios[seleccion]);
	let borrador = $state<{ oficio: string; problema: string }>();
	let oficio = $derived(borrador?.oficio ?? ejemplo.oficio);
	let problema = $derived(borrador?.problema ?? ejemplo.problema);
	let servicio = $derived(servicios.find((item) => item.oficio === oficio));
	let foco = $derived(!propia && seleccion === 0 && oficio === 'Electricidad');
	const sellos = {
		ticket: 'Por confirmar',
		editar: 'Borrador',
		confirmado: 'Confirmado',
		consulta: 'Nueva foto',
		analizando: 'En análisis'
	};

	export function elegir(indice: number) {
		version++;
		seleccion = indice;
		propia = '';
		borrador = undefined;
		estado = 'ticket';
		mensaje = '';
		verPaso('servicios');
	}

	async function cargar() {
		const archivo = entrada.files?.[0];
		if (!archivo) return;
		entrada.value = '';
		const turno = ++version;
		const foto = await prepararFoto(archivo).catch(() => undefined);
		if (turno !== version) return;
		if (!foto) {
			mensaje = 'Prueba con una foto JPG, PNG o WebP de hasta 15 MB.';
			if (estado === 'analizando') estado = 'consulta';
			return;
		}
		propia = foto;
		borrador = { oficio: '', problema: '' };
		estado = demo ? 'editar' : 'consulta';
		mensaje = '';
		verPaso('foto');
	}

	async function analizar() {
		const turno = ++version;
		estado = 'analizando';
		mensaje = '';
		try {
			const lectura = await analizar_foto({ jpeg: propia.split(',')[1] });
			if (turno !== version) return;
			if (lectura.oficio === 'Por revisar') {
				mensaje = lectura.problema;
				estado = 'editar';
			} else {
				borrador = lectura;
				estado = 'ticket';
			}
		} catch {
			if (turno !== version) return;
			mensaje =
				'No pudimos analizar esta foto. Puedes completar el ticket o probar con otra imagen.';
			estado = 'editar';
		}
	}
</script>

<section
	id="servicios"
	class="overflow-x-clip bg-white px-edge py-12 text-ink lg:py-[4.5vw]"
	aria-labelledby="titulo-servicios"
>
	<div class="mb-7 grid items-end gap-4 lg:mb-10 lg:grid-cols-[53%_1fr] lg:gap-[5vw]">
		<div>
			<p class="eyebrow mb-4 text-brand before:bg-brand">
				Servicios para tiendas en centros comerciales
			</p>
			<h2 class="display" id="titulo-servicios">
				Una imagen vale mil palabras<span class="text-brand">.</span>
			</h2>
		</div>
		<div>
			<p class="max-w-[32em] text-base leading-relaxed text-muted lg:text-xl">
				Saca una foto. La IA describe lo que ve y sugiere el servicio. <strong
					class="font-semibold text-ink"
				>
					Tú solo revisas y confirmas el ticket.
				</strong> RetFix se encarga de coordinar el arreglo.
			</p>
			<a href="#oficios" class="inline-link mt-2 text-sm text-brand">
				Ver los seis servicios <Icono nombre="bajar" />
			</a>
		</div>
	</div>
	<div class="demostracion grid items-start gap-7 lg:grid-cols-[53%_1fr] lg:gap-[5vw]">
		<div class="lg:sticky lg:top-24">
			<figure class="relative aspect-3/2 overflow-hidden rounded-lg bg-ink text-white">
				{#if propia}
					<img src={propia} class="size-full object-contain" alt="Vista previa de tu foto" />
				{:else}
					{#key seleccion}
						<div class="captura absolute inset-0">
							<Foto indice={seleccion} />
							<svg
								aria-hidden="true"
								viewBox="0 0 100 100"
								class="mira absolute w-[19%] -translate-1/2 drop-shadow-lg"
								style:left={ejemplo.x + '%'}
								style:top={ejemplo.y + '%'}
							>
								<path
									d="M22 3H3v19 M78 3h19v19 M22 97H3V78 M78 97h19V78"
									stroke="white"
									stroke-width="2"
									fill="none"
								/>
							</svg>
						</div>
					{/key}
				{/if}
				<figcaption
					class="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 bg-linear-to-t from-black/85 via-black/55 to-transparent px-4 pt-12 pb-3 text-sm font-semibold sm:px-6 sm:pb-5 sm:text-base"
				>
					<span>{propia ? 'Tu foto' : 'Tienda · ' + ejemplo.tienda}</span>
					<input
						bind:this={entrada}
						type="file"
						accept="image/jpeg,image/png,image/webp"
						aria-label="Seleccionar una foto"
						hidden
						onchange={cargar}
					/>
					<button
						class="inline-flex min-h-11 items-center gap-2 rounded-md bg-white px-4 text-sm text-ink hover:bg-paper"
						type="button"
						onclick={() => entrada.click()}
					>
						<Icono nombre="camara" />{propia ? 'Cambiar foto' : 'Usar mi foto'}
					</button>
				</figcaption>
			</figure>
			<p class="mt-5 mb-3 text-sm font-medium text-muted">Prueba con una de estas seis fotos</p>
			<div
				class="grid grid-cols-6 gap-2 md:gap-3"
				role="group"
				aria-label="Fotos de fallas de ejemplo"
			>
				{#each servicios as item, i (item.oficio)}
					<button
						type="button"
						aria-label={item.objeto + ' · ' + item.oficio}
						aria-pressed={!propia && seleccion === i}
						title={item.oficio}
						onclick={() => elegir(i)}
						class="group min-w-0 rounded-md text-[0.69rem] font-semibold aria-pressed:text-brand sm:text-sm"
					>
						<span
							class="relative mb-2 block aspect-4/3 min-h-10 overflow-hidden rounded-md bg-ink opacity-75 transition group-hover:opacity-100 group-focus-visible:opacity-100 group-aria-pressed:opacity-100 group-aria-pressed:ring-2 group-aria-pressed:ring-brand group-aria-pressed:ring-offset-2"
						>
							<Foto indice={i} mini />
						</span>
						{item.objeto}
					</button>
				{/each}
			</div>
		</div>
		<div class="ficha min-w-0 border border-ink bg-white">
			<div class="flex items-center justify-between gap-2 border-b border-line px-4 py-4 sm:px-7">
				<div class="flex flex-col items-start gap-1 sm:flex-row sm:items-center sm:gap-3">
					<span class="folio text-2xl sm:text-3xl">{propia ? '—' : ejemplo.folio}</span>
					<span class="rotulo text-muted">
						<span class="hidden sm:inline">Ticket de </span>ejemplo
					</span>
				</div>
				{#key [seleccion, estado].join('-')}
					<span class={['sello', estado === 'confirmado' ? 'text-aprobada' : 'text-pendiente']}>
						{sellos[estado]}
					</span>
				{/key}
			</div>
			<div
				class={[
					'flex items-center gap-2 border-b border-ink/20 px-5 py-3 text-sm font-semibold sm:px-7',
					estado === 'confirmado' ? 'bg-paper' : 'bg-tienda'
				]}
			>
				{#if estado === 'confirmado'}
					<Icono nombre="listo" clase="size-4" /> RetFix coordina la visita
				{:else if propia || estado === 'editar' || borrador}
					<Icono nombre="camara" clase="size-4" /> La tienda completa el aviso
				{:else}
					<Icono nombre="brillo" clase="size-4" /> La tienda revisa la sugerencia de la IA
				{/if}
			</div>
			<div class="p-5 sm:p-7">
				{#if mensaje}<p role="alert" class="mt-3 font-semibold text-brand">{mensaje}</p>{/if}
				{#if estado === 'consulta' || estado === 'analizando'}
					<h3 class="mt-5 text-3xl font-semibold tracking-tight">¿Qué se ve en tu foto?</h3>
					<p class="my-5 leading-relaxed text-muted">
						Al analizarla, compartes la foto con OpenAI para sugerir el ticket. Evita fotos con
						personas, documentos o datos privados. La foto no se adjunta a la cotización.
					</p>
					<div class="flex flex-wrap items-center gap-5">
						<button type="button" class="cta" disabled={estado === 'analizando'} onclick={analizar}>
							{estado === 'analizando' ? 'Analizando foto…' : 'Analizar foto con IA'}
							<Icono nombre="brillo" />
						</button>
						<button
							type="button"
							class="inline-link"
							onclick={() => {
								version++;
								estado = 'editar';
							}}
						>
							Completar a mano
						</button>
					</div>
				{:else if estado === 'editar'}
					{#if propia && demo}<p class="mt-4 text-base leading-relaxed text-muted">
							En la demo, tu foto queda en este dispositivo y el ticket se completa a mano. Para ver
							una sugerencia de IA simulada, elige una foto de ejemplo.
						</p>{/if}
					{#if borrador}
						<label class="mt-5 block font-semibold">
							¿Qué se ve en la foto?
							<textarea
								class="mt-2 block w-full rounded-xl border-muted p-3 font-normal"
								rows="3"
								maxlength="220"
								placeholder="Describe la falla"
								bind:value={borrador.problema}></textarea>
						</label>
						<label class="mt-4 block font-semibold">
							Servicio
							<select
								class="mt-2 block w-full rounded-xl border-muted py-3 font-normal"
								bind:value={borrador.oficio}
							>
								<option disabled value="">Selecciona un servicio</option>
								{#each servicios as item (item.oficio)}<option value={item.oficio}>
										{item.oficio}
									</option>{/each}
							</select>
						</label>
						<button
							type="button"
							class="cta mt-5 disabled:cursor-not-allowed"
							disabled={!servicio || problema.trim().length < 3}
							onclick={() => {
								estado = 'ticket';
								mensaje = '';
							}}
						>
							Revisar ticket <Icono nombre="seguir" />
						</button>
					{/if}
				{:else if servicio}
					<div aria-live="polite" aria-atomic="true">
						{#key problema}
							<p
								class="lectura text-lg leading-snug font-medium tracking-tight lg:text-[clamp(1.2rem,1.65vw,2rem)]"
							>
								{problema}
							</p>
						{/key}
						<p class="rotulo mt-5 text-muted">
							Servicio {estado === 'confirmado'
								? 'confirmado'
								: borrador || propia
									? 'seleccionado'
									: 'sugerido'}
						</p>
						<h3
							class="mt-1.5 text-[clamp(1.5rem,2.35vw,3rem)] leading-[1.1] font-semibold tracking-[-0.045em]"
						>
							{oficio}
						</h3>
						{#if estado === 'confirmado'}
							<p class="mt-4 leading-relaxed text-muted">
								Listo. En una tienda con plan, RetFix recibe el aviso con la foto y coordina la
								visita. Esta prueba no genera una orden real.
							</p>
						{/if}
					</div>
					<div class="my-5 flex flex-wrap items-center gap-x-6 gap-y-2">
						{#if estado === 'confirmado'}
							{#if foco}
								<a class="cta" href="#caso">
									Seguir la reparación del foco <Icono nombre="bajar" />
								</a>
							{:else}
								<a
									class="cta"
									href="#propuesta"
									onclick={() => incluir(oficio + '. ' + problema.trim())}
								>
									Incluir en mi plan <Icono nombre="flecha" />
								</a>
							{/if}
						{:else}
							<button
								type="button"
								class="cta"
								onclick={() => {
									estado = 'confirmado';
									verPaso('ticket');
								}}
							>
								Confirmar ticket <Icono nombre="listo" />
							</button>
						{/if}
						<button
							type="button"
							class="inline-link text-sm"
							onclick={() => {
								borrador = { oficio, problema };
								estado = 'editar';
							}}
						>
							Editar ticket
						</button>
					</div>
					<div class="border-t border-ink/20 pt-5 text-[0.94rem] leading-relaxed text-muted">
						<p>{propia || borrador ? servicio.alcance : servicio.visita}</p>
						<p class="mt-3">
							<strong class="font-semibold text-ink">Control de calidad.</strong>
							{servicio.control}
						</p>
					</div>
					{#if estado !== 'confirmado' || foco}
						<a
							class="inline-link mt-3 text-brand"
							href="#propuesta"
							onclick={() => incluir(oficio + '. ' + problema.trim())}
						>
							Incluir en mi plan <Icono nombre="flecha" />
						</a>
					{:else}
						<a class="inline-link mt-3 text-brand" href="#caso">
							Ver el caso de iluminación <Icono nombre="bajar" />
						</a>
					{/if}
				{/if}
			</div>
		</div>
	</div>
	<div id="oficios" class="mt-12 pt-6 lg:mt-18 lg:pt-8">
		<div class="mb-6 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3">
			<h3 class="text-3xl font-semibold tracking-[-0.04em] lg:text-4xl">
				¿Qué trabajos puedes encargar?
			</h3>
			<p class="text-sm text-muted sm:text-base">
				Elige un servicio para ver un ticket de ejemplo.
			</p>
		</div>
		<ul class="grid gap-x-[5vw] md:grid-cols-2 xl:grid-cols-3">
			{#each servicios as item, i (item.oficio)}
				<li class="border-t border-line py-5 lg:py-6">
					<a
						class="group flex min-h-11 items-center justify-between gap-4 text-xl font-semibold tracking-tight hover:text-brand lg:text-2xl"
						href="#servicios"
						onclick={() => elegir(i)}
					>
						{item.oficio}
						<span class="text-brand transition-transform group-hover:-translate-y-1">
							<Icono nombre="flecha" clase="size-5" />
						</span>
					</a>
					<p class="mt-1 max-w-[38em] leading-relaxed text-muted">{item.alcance}</p>
				</li>
			{/each}
		</ul>
	</div>
</section>

<style>
	.ficha {
		position: relative;
		box-shadow:
			5px 6px 0 var(--color-paper),
			6px 7px 0 var(--color-line),
			0 20px 55px -25px #16243a38;
		overflow-wrap: anywhere;
	}
	.sello {
		animation: sellar 0.34s ease-out;
	}
	@supports (animation-timeline: view()) {
		.demostracion {
			view-timeline-name: --ejemplo;
		}
		.ficha {
			animation: entregar linear both;
			animation-timeline: --ejemplo;
			animation-range: entry 0% entry 48%;
		}
		.captura > :global(div) {
			animation: desplazar linear both;
			animation-timeline: view();
		}
	}
	@keyframes entregar {
		from {
			transform: perspective(1000px) translateY(5rem) rotateY(-13deg) rotateZ(3deg);
		}
	}
	@keyframes desplazar {
		from {
			transform: scale(1.09) translateY(-3.9%);
		}
		to {
			transform: scale(1.09) translateY(3.9%);
		}
	}
	.captura {
		animation: enfocar 0.45s ease-out;
	}
	.mira {
		animation: localizar 0.65s ease-out;
	}
	.lectura {
		animation: aparecer 0.5s ease-out;
	}
	@keyframes enfocar {
		from {
			opacity: 0.25;
			transform: scale(1.06);
		}
	}
	@keyframes localizar {
		from {
			opacity: 0;
			transform: scale(2);
		}
	}
	@keyframes aparecer {
		from {
			opacity: 0.2;
			transform: translateY(0.4rem);
		}
	}
</style>
