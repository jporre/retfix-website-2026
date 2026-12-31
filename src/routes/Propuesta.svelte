<script lang="ts">
	import { tick } from 'svelte';
	import { RETFIX_MODO } from '$app/env/public';
	import { page } from '$app/state';
	import { crear_estudio, solicitar_plan } from './data.remote.ts';
	import Icono from './Icono.svelte';

	let { contexto }: { contexto: string } = $props();
	const ejemplos = [
		['Iluminación', 'Revisar los focos de las vitrinas en cada visita mensual.'],
		['Chapas', 'Reparar las chapas que se traban en los accesos.'],
		['Mobiliario', 'Ajustar bisagras y correderas de los gabinetes.']
	];
	let titulo: HTMLHeadingElement;
	let documento = $state<HTMLTextAreaElement>();
	const demo = RETFIX_MODO === 'demo';
	let editar = $state(false);
	let error = $state('');
	let copia = $state('');
	let estudio = $derived(crear_estudio.result);
	let enviado = $derived(solicitar_plan.result);
	let revisar = $derived(
		!editar && Boolean(estudio || enviado || solicitar_plan.fields.allIssues()?.length)
	);
	let borrador = $derived(
		enviado?.propuesta ?? estudio?.borrador ?? solicitar_plan.fields.propuesta.value() ?? ''
	);

	function agregar(texto: string) {
		const previo = crear_estudio.fields.problema.value() ?? '';
		if (previo.includes(texto)) return;
		const completo = [previo, texto].filter(Boolean).join(' ');
		if (completo.length <= 600) crear_estudio.fields.problema.set(completo);
	}

	export function incluirRed(tiendas: number, fallas: number) {
		if (enviado) return;
		editar = true;
		crear_estudio.fields.tiendas.set(tiendas);
		const previo = crear_estudio.fields.problema.value() ?? '';
		const limpio = previo.replace(/^Estimamos [0-9]+ fallas? por tienda al mes\.\s*/, '');
		const resumen =
			'Estimamos ' + fallas + (fallas === 1 ? ' falla' : ' fallas') + ' por tienda al mes.';
		if (resumen.length + limpio.length < 600)
			crear_estudio.fields.problema.set((resumen + ' ' + limpio).trim());
	}

	export function incluirRevision(texto = ejemplos[0][1]) {
		if (enviado) return;
		if (revisar && documento) {
			const actual = documento.value;
			if (!actual.includes(texto) && actual.length + texto.length <= 3198) {
				solicitar_plan.fields.propuesta.set(actual + '\n\n' + texto);
			}
		} else agregar(texto);
	}

	async function ubicar() {
		await tick();
		titulo.focus({ preventScroll: true });
		titulo.closest('section')?.scrollIntoView();
	}

	async function copiar() {
		if (!documento) return;
		try {
			const extra = solicitar_plan.fields.detalle.value();
			await navigator.clipboard.writeText(documento.value + (extra ? '\n\n' + extra : ''));
			copia = 'Propuesta copiada';
		} catch {
			documento.select();
			copia = 'Texto seleccionado. Usa la opción Copiar.';
		}
	}
</script>

<section
	id="propuesta"
	class="bg-paper px-edge py-16 text-ink md:py-28"
	aria-labelledby="titulo-propuesta"
>
	<div class="grid items-start gap-10 md:grid-cols-[41%_1fr] md:gap-[7vw]">
		<div class="md:sticky md:top-28">
			<p class="eyebrow text-brand before:bg-brand">Asistente RetFix</p>
			<h2
				id="titulo-propuesta"
				tabindex="-1"
				bind:this={titulo}
				class="display mt-5 focus:shadow-none focus:outline-none"
			>
				{#if enviado}{enviado.demo ? 'Simulación completa.' : 'Recibimos tu solicitud.'}
				{:else if revisar}Tu propuesta inicial.
				{:else}Armemos el plan de tus tiendas.{/if}
			</h2>
			<div
				class="mt-5 max-w-[27em] text-[1.05rem] leading-relaxed text-muted lg:text-xl"
				aria-live="polite"
			>
				{#if enviado}
					<p>
						{enviado.demo
							? 'No se envió información a RetFix. Puedes copiar tu propuesta y hablar con el equipo por WhatsApp.'
							: 'RetFix revisará el alcance y te contactará por correo para afinar la cotización.'}
					</p>
					<a
						href="https://wa.me/56932273946"
						target="_blank"
						rel="noreferrer"
						class="inline-link mt-5 text-ink"
					>
						Hablar por WhatsApp <Icono nombre="flecha" />
					</a>
				{:else if revisar}
					<p>
						Revisa el alcance, cambia lo que necesites y llévate una copia. Si te hace sentido, pide
						una cotización.
					</p>
					{#if !demo && estudio && !estudio.asistido}<p class="mt-3 text-base">
							La IA no respondió. Preparamos un borrador con las pautas de RetFix.
						</p>{/if}
				{:else}
					<p>
						Cuéntanos qué se repite en tus locales. Te proponemos qué revisar, cómo organizar las
						visitas y cómo medir la calidad.
					</p>
					<p class="mt-5 text-sm font-semibold text-ink">
						Puedes ver y editar el estudio antes de darnos tu correo.
					</p>
				{/if}
			</div>
		</div>

		<div class="min-w-0">
			<form
				hidden={revisar}
				{...crear_estudio.enhance(async (form) => {
					error = '';
					try {
						if ((await form.submit().updates()) && crear_estudio.result) {
							solicitar_plan.fields.propuesta.set(crear_estudio.result.borrador);
							editar = false;
							copia = '';
							await ubicar();
						}
					} catch {
						error = 'No pudimos generar tu propuesta. Revisa tu conexión e inténtalo otra vez.';
					}
				})}
			>
				<fieldset class="space-y-6" disabled={crear_estudio.pending > 0}>
					<legend class="mb-5 text-2xl font-semibold tracking-tight">
						¿Qué arreglos se acumulan?
					</legend>
					<label>
						<span class="sr-only">Necesidad de mantenimiento</span>
						<textarea
							{...crear_estudio.fields.problema.as('text')}
							value={crear_estudio.fields.problema.value() ?? ''}
							required
							minlength="8"
							maxlength="600"
							rows="4"
							placeholder="Por ejemplo, cada tienda llama a un maestro distinto y no sabemos qué quedó resuelto."
						></textarea>
					</label>
					<div class="-mt-3 flex flex-wrap gap-2">
						{#each ejemplos as [nombre, texto] (nombre)}
							<button
								type="button"
								class="flex min-h-11 items-center gap-1 rounded-full border border-muted/50 px-3 text-sm font-medium transition-colors hover:border-brand hover:text-brand"
								onclick={() => agregar(texto)}
							>
								<Icono
									nombre={crear_estudio.fields.problema.value()?.includes(texto) ? 'listo' : 'mas'}
									clase="size-4"
								/>{nombre}
							</button>
						{/each}
					</div>
					<div class="grid grid-cols-[32%_1fr] gap-4">
						<label>
							Tiendas
							<input
								{...crear_estudio.fields.tiendas.as('number')}
								min="1"
								max="10000"
								required
								placeholder="12"
								inputmode="numeric"
							/>
						</label>
						<label>
							Ciudad o región
							<input
								{...crear_estudio.fields.zona.as('text')}
								required
								minlength="2"
								maxlength="120"
								placeholder="Santiago y Viña del Mar"
							/>
						</label>
					</div>
					{#each crear_estudio.fields.allIssues() ?? [] as issue, i (i)}
						<p role="alert" class="text-brand">{issue.message}</p>
					{/each}
					<p class="text-sm leading-relaxed text-muted">
						{demo
							? 'Modo de demostración. Usamos ejemplos de RetFix y el envío es simulado.'
							: 'La IA puede ayudar a preparar el borrador. Evita incluir datos personales en esta etapa.'}
					</p>
					<button class="cta" type="submit" disabled={crear_estudio.pending > 0}>
						{crear_estudio.pending ? 'Preparando propuesta…' : 'Crear mi propuesta'}
						<Icono nombre="brillo" />
					</button>
					{#if editar && estudio}
						<button
							type="button"
							class="inline-link text-sm text-muted"
							onclick={() => {
								editar = false;
								error = '';
								void ubicar();
							}}
						>
							Volver a mi propuesta
						</button>
					{/if}
				</fieldset>
			</form>

			{#if revisar}
				<form
					{...solicitar_plan.enhance(async (form) => {
						error = '';
						try {
							if (await form.submit().updates()) await ubicar();
						} catch {
							error =
								'No pudimos confirmar el envío. Conservamos tu texto para que puedas reintentar.';
						}
					})}
				>
					<input {...solicitar_plan.fields.contexto.as('hidden', contexto)} />
					<input
						{...solicitar_plan.fields.origen.as(
							'hidden',
							(page.url.searchParams.get('utm_source') ?? '').slice(0, 80)
						)}
					/>
					<input
						{...solicitar_plan.fields.campana.as(
							'hidden',
							(page.url.searchParams.get('utm_campaign') ?? '').slice(0, 100)
						)}
					/>
					<div class="flex flex-wrap items-center justify-between gap-2">
						<label for="borrador">Estudio de mantenimiento</label>
						<button type="button" class="inline-link text-sm" onclick={copiar}>
							<Icono nombre="copiar" clase="size-4" />Copiar propuesta
						</button>
					</div>
					{#if copia}<p role="status" class="text-sm">{copia}</p>{/if}
					<textarea
						id="borrador"
						bind:this={documento}
						{...solicitar_plan.fields.propuesta.as('text')}
						value={solicitar_plan.fields.propuesta.value() ?? borrador}
						required
						minlength="24"
						maxlength="3200"
						rows="13"
						readonly={!!enviado}
						oninput={() => (copia = '')}></textarea>
					{#if !enviado}
						<button
							type="button"
							class="inline-link text-sm text-muted"
							onclick={() => {
								editar = true;
								error = '';
								void ubicar();
							}}
						>
							Cambiar los datos iniciales
						</button>
						<fieldset disabled={solicitar_plan.pending > 0} class="mt-4 space-y-5">
							<label>
								{estudio?.pregunta ?? '¿Qué más necesitamos saber para cotizar?'}
								<textarea
									{...solicitar_plan.fields.detalle.as('text')}
									value={solicitar_plan.fields.detalle.value() ?? ''}
									rows="2"
									maxlength="400"
									placeholder="Opcional"></textarea>
							</label>
							<div class="grid gap-4 sm:grid-cols-2">
								<label>
									Nombre <input
										{...solicitar_plan.fields.nombre.as('text')}
										required
										minlength="2"
										maxlength="90"
										autocomplete="given-name"
									/>
								</label>
								<label>
									Empresa <input
										{...solicitar_plan.fields.empresa.as('text')}
										required
										minlength="2"
										maxlength="120"
										autocomplete="organization"
									/>
								</label>
							</div>
							<label>
								Correo de contacto <input
									{...solicitar_plan.fields.correo.as('email')}
									required
									maxlength="254"
									autocomplete="email"
								/>
							</label>
							<label class="flex! items-start gap-3 py-2 text-sm! leading-relaxed font-normal!">
								<input
									{...solicitar_plan.fields.acepta.as('checkbox')}
									required
									class="mt-0.5 size-5 rounded border-muted text-brand focus:ring-ink"
								/>
								{demo
									? 'Entiendo que es una simulación. Usaré datos de prueba.'
									: 'Autorizo a RetFix a guardar mis datos, mi propuesta y las secciones visitadas para contactarme sobre esta cotización.'}
							</label>
							{#each solicitar_plan.fields.allIssues() ?? [] as issue, i (i)}
								<p role="alert" class="text-brand">{issue.message}</p>
							{/each}
							<button class="cta" type="submit" disabled={solicitar_plan.pending > 0}>
								{solicitar_plan.pending
									? 'Procesando…'
									: demo
										? 'Simular solicitud'
										: 'Pedir cotización'}
								<Icono nombre="flecha" />
							</button>
						</fieldset>
					{/if}
				</form>
			{/if}
			{#if error}<p role="alert" class="mt-4 text-brand">{error}</p>{/if}
		</div>
	</div>
</section>
