<script lang="ts">
	import { tick } from 'svelte';
	import marca from '#lib/assets/favicon.svg';
	import Icono from './Icono.svelte';
	import Comparador from './Comparador.svelte';
	import Foto from './Foto.svelte';
	import { avisos, servicios } from './servicios.ts';

	const estados = {
		pendiente: 'Por aprobar',
		ajuste: 'Ajuste solicitado',
		corregido: 'Corrección por aprobar',
		aprobado: 'Aprobado'
	};
	const secciones = [
		{ titulo: 'Tickets', icono: 'ticket' },
		{ titulo: 'Cotizaciones', icono: 'cotizacion' },
		{ titulo: 'Planificación', icono: 'agenda' }
	] as const;
	const versiones = [
		{
			version: 'v2',
			trabajo: 'Reemplazar solo el foco central. Se conserva el riel existente.',
			estado: 'Aprobada'
		},
		{
			version: 'v1',
			trabajo: 'Cambiar el riel completo y los tres focos de la vitrina.',
			estado: 'Cambios solicitados'
		}
	];
	const visitas = [
		{ dia: 'Lunes', hora: '09:00 a 11:00', especialidad: 'Electricidad', estado: 'Realizada' },
		{
			dia: 'Martes',
			hora: '10:00 a 11:00',
			especialidad: 'Mantenimiento general',
			estado: 'Agendada'
		},
		{
			dia: 'Por agendar',
			hora: 'Horario por definir',
			especialidad: 'Carpintería',
			estado: 'Pendiente'
		}
	];
	let { decision }: { decision: keyof typeof estados } = $props();
	let vista = $state<(typeof secciones)[number]['titulo']>('Tickets');
	let elegido = $state(0);
	let panel: HTMLDivElement;
	let ficha = $state<HTMLDivElement>();
	const aviso = $derived(avisos[elegido]);
	const detalle = $derived(servicios[aviso.foto]);
	const pendiente = $derived(
		decision === 'aprobado' ? 'Nadie' : decision === 'ajuste' ? 'Técnico' : 'Tienda'
	);
	const responsables = $derived([pendiente, 'Técnico', 'RetFix']);
	const acciones = $derived([
		decision === 'aprobado'
			? 'Sin acciones pendientes'
			: decision === 'ajuste'
				? 'El técnico debe orientar el foco'
				: 'La tienda debe revisar el resultado',
		'El técnico debe iniciar la visita',
		'RetFix debe coordinar el acceso'
	]);

	function abrir(seccion: typeof vista) {
		vista = seccion;
		if (matchMedia('(max-width: 47.99rem)').matches) {
			panel.scrollIntoView({ block: 'start' });
		}
	}

	async function seleccionar(indice: number) {
		verTicket(indice);
		await tick();
		ficha?.scrollIntoView({ block: 'nearest' });
	}

	export function verTicket(indice = 0) {
		elegido = indice;
		vista = 'Tickets';
	}
</script>

<section
	id="reporte"
	aria-labelledby="titulo-reporte"
	class="overflow-clip bg-paper px-edge py-10 text-ink lg:py-[4.5vw]"
>
	<div class="mb-8 grid items-end gap-4 lg:grid-cols-[54%_1fr] lg:gap-10">
		<div>
			<p class="eyebrow text-brand before:bg-brand">La app de RetFix · Demostración</p>
			<h2 class="display mt-4" id="titulo-reporte">¿Qué quedó pendiente?</h2>
		</div>
		<p class="max-w-[35em] text-base leading-relaxed text-muted lg:text-lg">
			Explora tres tiendas. Compara fotos, revisa cotizaciones y abre cada ticket desde la agenda
			del técnico.
		</p>
	</div>

	<div
		bind:this={panel}
		class="aplicacion grid grid-cols-1 rounded-lg border border-ink bg-ink shadow-[0_24px_54px_-24px_#16243a55] lg:grid-cols-[clamp(10.5rem,14vw,15rem)_1fr]"
	>
		<div
			class="z-10 rounded-t-lg bg-ink p-1.5 text-white max-md:sticky max-md:top-17 max-md:self-start lg:px-2 lg:py-6"
		>
			<div class="hidden items-center gap-2.5 px-3 text-xl font-extrabold tracking-tight lg:flex">
				<img src={marca} alt="" width="32" height="32" /> RetFix
			</div>
			<p class="rotulo mt-10 mb-2 hidden px-3 text-slate-400 lg:block">Operación</p>
			<div
				role="group"
				aria-label="Secciones de la app"
				class="grid grid-cols-3 gap-1 lg:grid-cols-1"
			>
				{#each secciones as seccion (seccion.titulo)}
					<button
						type="button"
						class="flex min-h-12 flex-col items-center justify-center gap-1 rounded-sm px-1 py-2 text-[clamp(0.68rem,2.8vw,0.95rem)] text-slate-200 hover:bg-white/10 aria-pressed:bg-white aria-pressed:font-bold aria-pressed:text-ink sm:flex-row sm:gap-2 lg:justify-start lg:px-3"
						aria-pressed={vista === seccion.titulo}
						onclick={() => abrir(seccion.titulo)}
					>
						<Icono nombre={seccion.icono} clase="size-4 shrink-0" />
						{seccion.titulo}
					</button>
				{/each}
			</div>
		</div>
		<div class="min-w-0 rounded-b-lg bg-[#f1f3f7] lg:rounded-l-none lg:rounded-r-lg">
			<div
				class="hidden items-center gap-3 border-b border-line px-6 py-3 text-sm text-muted sm:flex"
			>
				Inicio <span aria-hidden="true">›</span> <span class="text-ink">{vista}</span>
				<span class="rotulo ml-auto">Datos de ejemplo</span>
			</div>
			<div class="p-3 sm:p-5 xl:p-7">
				<div class="mb-4 flex flex-wrap items-center justify-between gap-3">
					<h3 class="text-2xl font-extrabold tracking-tight xl:text-3xl">{vista}</h3>
					{#if vista === 'Tickets'}
						<div
							class="flex flex-wrap items-center gap-2 text-[0.7rem] text-muted sm:gap-3 sm:text-xs"
						>
							Le toca a
							{#each ['RetFix', 'Tienda', 'Técnico'] as rol (rol)}
								<span class="flex items-center gap-1.5">
									<span class="turno h-2.5 w-3.5 border border-muted" data-rol={rol}></span>{rol}
								</span>
							{/each}
						</div>
					{/if}
				</div>
				{#key vista}
					<div class="vista">
						{#if vista === 'Tickets'}
							<div class="grid items-start gap-4 md:grid-cols-[40%_1fr] xl:gap-6">
								<div class="min-w-0">
									<ul
										class="divide-y divide-line border border-ink bg-white"
										aria-label="Estado de los avisos por tienda"
									>
										{#each avisos as item, i (item.foto)}
											<li>
												<button
													type="button"
													aria-pressed={elegido === i}
													onclick={() => void seleccionar(i)}
													class="fila group relative w-full py-3 pr-3 pl-5 text-left hover:bg-slate-50 aria-pressed:bg-slate-100 xl:py-4 xl:pr-5 xl:pl-6"
												>
													<span
														class="turno absolute inset-y-0 left-0 w-2"
														data-rol={responsables[i]}
													></span>
													<span class="flex items-center justify-between gap-2">
														<span class="folio text-sm">{servicios[item.foto].folio}</span>
														<span
															class={[
																'sello',
																i === 0
																	? decision === 'aprobado'
																		? 'text-aprobada'
																		: 'text-pendiente'
																	: i === 1
																		? 'text-agendada'
																		: 'text-muted'
															]}
														>
															{item.foto === 0 ? estados[decision] : item.estado}
														</span>
													</span>
													<span
														class="mt-1.5 flex flex-wrap items-baseline justify-between gap-x-3 text-sm font-semibold xl:text-base"
													>
														{item.falla}
														<span class="text-[0.82rem] font-normal text-muted">{item.local}</span>
													</span>
												</button>
											</li>
										{/each}
									</ul>
									<button
										type="button"
										class="inline-link mt-3 hidden text-sm text-brand md:inline-flex"
										onclick={() => abrir('Cotizaciones')}
									>
										Ver cotización de la vitrina <Icono nombre="seguir" />
									</button>
								</div>
								{#key elegido}
									<div
										bind:this={ficha}
										class="detalle min-w-0 scroll-my-4 border border-ink bg-white"
									>
										<div class="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
											<span class="folio text-xl">{detalle.folio}</span>
											<span class="rotulo">{detalle.tienda}</span>
											{#if elegido === 0}
												<span
													class={[
														'sello',
														decision === 'aprobado' ? 'text-muted' : 'text-pendiente'
													]}
												>
													{decision === 'aprobado'
														? 'Cerrado'
														: decision === 'ajuste'
															? 'En ajuste'
															: 'En revisión'}
												</span>
											{/if}
										</div>
										<div
											class="turno flex flex-wrap items-center justify-between gap-x-2 gap-y-1 border-y border-ink/25 px-4 py-2 text-xs font-semibold sm:text-[0.83rem]"
											data-rol={responsables[elegido]}
										>
											{acciones[elegido]}
											{#if elegido === 0}
												<a
													href="#revision"
													class="inline-flex min-h-9 items-center gap-2 rounded-sm bg-ink px-3 text-white hover:bg-night"
												>
													{decision === 'aprobado' ? 'Ver cierre' : 'Revisar'}
													<span class="sr-only">
														· {estados[decision]} · Revisar arreglo de Providencia
													</span>
													<Icono nombre="flecha" clase="size-3.5" />
												</a>
											{:else}
												<button
													type="button"
													class="min-h-9 rounded-sm bg-ink px-3 text-white hover:bg-night"
													onclick={() => abrir('Planificación')}
												>
													Ver agenda
												</button>
											{/if}
										</div>
										{#if elegido === 0}
											<Comparador ajuste={decision === 'ajuste'} />
										{:else}
											<div
												class="relative aspect-[2.05] overflow-hidden bg-ink"
												role="img"
												aria-label={detalle.problema}
											>
												<Foto indice={aviso.foto} />
											</div>
											<p class="px-4 py-3 text-sm">
												<strong>Control de calidad.</strong>
												{detalle.control}
											</p>
										{/if}
									</div>
								{/key}
							</div>
						{:else if vista === 'Cotizaciones'}
							<p class="mb-5 text-sm leading-relaxed text-muted sm:text-base">
								La tienda pidió conservar el riel. RetFix ajustó la cotización y el supervisor
								aprobó el cambio de un solo foco.
							</p>
							<div class="border border-ink bg-white">
								<div
									class="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-ink px-4 py-4 sm:px-6"
								>
									<span class="folio text-xl">{servicios[0].folio}</span>
									<strong>Vitrina · Providencia</strong>
								</div>
								<ul class="divide-y divide-line" aria-label="Versiones de la cotización">
									{#each versiones as version, i (version.version)}
										<li
											class="grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2 px-4 py-5 sm:grid-cols-[auto_1fr_auto] sm:px-6"
										>
											<span class="font-mono text-sm font-bold">{version.version}</span>
											<p class="text-sm leading-relaxed lg:text-base">{version.trabajo}</p>
											<span
												class={[
													'sello col-start-2 w-fit sm:col-start-3',
													i === 0 ? 'text-aprobada' : 'text-pendiente'
												]}
											>
												{version.estado}
											</span>
										</li>
									{/each}
								</ul>
							</div>
							<button
								type="button"
								class="inline-link mt-4 text-sm text-brand"
								onclick={() => abrir('Planificación')}
							>
								Ver planificación <Icono nombre="seguir" />
							</button>
						{:else}
							<p class="mb-5 text-sm text-muted sm:text-base">
								Selecciona una visita para abrir su ticket.
							</p>
							<div class="grid gap-3 md:grid-cols-3">
								{#each visitas as visita, i (visita.dia)}
									{const item = $derived(avisos[i])}
									<div>
										<p class="rotulo mb-2">{visita.dia}</p>
										<button
											type="button"
											class="w-full border border-ink bg-white p-4 text-left hover:shadow-md hover:ring-1 hover:ring-ink"
											onclick={() => void seleccionar(i)}
										>
											<span class="flex flex-wrap items-center justify-between gap-2 text-sm">
												<span class="folio">{servicios[item.foto].folio}</span>
												<span>{visita.hora}</span>
											</span>
											<span class="mt-1.5 block font-bold md:mt-3">{item.falla}</span>
											<span class="mt-1 text-sm text-muted md:block">{item.local}</span>
											<span class="mt-2 text-sm max-md:before:content-['·_'] md:block">
												{visita.especialidad}
											</span>
											<span
												class={[
													'sello mt-2 block w-fit md:mt-4',
													i === 0 ? 'text-aprobada' : i === 1 ? 'text-agendada' : 'text-pendiente'
												]}
											>
												{visita.estado}
											</span>
										</button>
									</div>
								{/each}
							</div>
						{/if}
					</div>
				{/key}
			</div>
		</div>
	</div>
	<a class="inline-link mt-7" href="#plan">Ver plan mensual <Icono nombre="bajar" /></a>
</section>

<style>
	.turno[data-rol='Tienda'] {
		background: var(--color-tienda);
	}
	.turno[data-rol='Técnico'] {
		background: var(--color-tecnico);
	}
	.turno[data-rol='RetFix'] {
		background: white;
	}
	.turno[data-rol='Nadie'] {
		background: #e6e9ee;
	}
	.fila[aria-pressed='true'] {
		box-shadow: inset 0 0 0 2px var(--color-ink);
	}
	.fila[aria-pressed='true'] .turno {
		inset: 2px auto 2px 2px;
	}
	.vista,
	.detalle {
		animation: abrir 0.32s ease-out;
	}
	@keyframes abrir {
		from {
			opacity: 0.4;
			transform: translateX(12px);
		}
	}
	@media (min-width: 48rem) {
		.vista {
			min-height: clamp(21rem, 26vw, 35rem);
		}
		@supports (animation-timeline: view()) {
			.aplicacion {
				animation: mostrar linear both;
				animation-timeline: view();
				animation-range: entry 0% entry 65%;
			}
		}
	}
	@keyframes mostrar {
		from {
			transform: perspective(1500px) rotateX(17deg) translateY(10%) scale(0.91);
		}
	}
</style>
