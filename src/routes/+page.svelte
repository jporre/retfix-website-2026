<script lang="ts">
	import { scrollY } from 'svelte/reactivity/window';
	import { SvelteSet } from 'svelte/reactivity';
	import marca from '#lib/assets/favicon.svg';
	import Icono from './Icono.svelte';
	import Servicios from './Servicios.svelte';
	import Red from './Red.svelte';
	import Recorrido from './Recorrido.svelte';
	import Plan from './Plan.svelte';
	import Propuesta from './Propuesta.svelte';
	import { avisos, servicios } from './servicios.ts';

	const whatsapp = 'https://wa.me/56932273946';
	const enlaces = [
		['#origen', 'Por qué RetFix'],
		['#servicios', 'Servicios'],
		['#caso', 'Cómo funciona'],
		['#reporte', 'La app'],
		['#plan', 'Plan mensual'],
		['#sinergias', 'Obras y muebles'],
		['#propuesta', 'Cotizar']
	];
	const pasos = new SvelteSet<string>();
	let menu = $state(false);
	let control: HTMLButtonElement;
	let galeria: { elegir: (indice: number) => void };
	let propuesta: {
		incluirRevision: (texto?: string) => void;
		incluirRed: (tiendas: number, fallas: number) => void;
	};
	let fijo = $derived((scrollY.current ?? 0) > 60 || menu);

	function verPaso(paso: string) {
		pasos.add(paso);
	}

	function cerrar(event: KeyboardEvent) {
		if (event.key === 'Escape' && menu) {
			menu = false;
			control.focus();
		}
	}

	function perspectiva(nodo: HTMLElement) {
		const habilitado = matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)');
		function mover(evento: PointerEvent) {
			if (!habilitado.matches) return;
			const { width, height, top, left } = nodo.getBoundingClientRect();
			nodo.style.setProperty('--x', String((evento.clientX - left) / width - 0.5));
			nodo.style.setProperty('--y', String((evento.clientY - top) / height - 0.5));
		}
		function centrar() {
			nodo.style.removeProperty('--x');
			nodo.style.removeProperty('--y');
		}
		nodo.addEventListener('pointermove', mover);
		nodo.addEventListener('pointerleave', centrar);
		return () => {
			nodo.removeEventListener('pointermove', mover);
			nodo.removeEventListener('pointerleave', centrar);
		};
	}
</script>

<svelte:head>
	<title>RetFix · Mantenimiento mensual para tiendas de retail en Chile</title>
	<meta
		name="description"
		content="Mantenimiento mensual para tiendas en centros comerciales. RetFix coordina seis oficios, visitas y reportes con fotos por local. Cotiza obras y muebles a medida."
	/>
	<meta name="theme-color" content="#09121e" />
</svelte:head>
<svelte:window onkeydown={cerrar} />

{#snippet logo()}
	<a
		href="#inicio"
		aria-label="RetFix, inicio"
		class="inline-flex shrink-0 items-center gap-2.5 text-[1.65rem] leading-none font-extrabold tracking-[-0.055em] md:text-[2rem]"
		onclick={() => (menu = false)}
	>
		<img src={marca} alt="" width="42" height="42" class="size-9 md:size-10" />
		RetFix
	</a>
{/snippet}

<a
	href="#contenido"
	class="fixed top-2 left-2 z-50 -translate-y-[160%] rounded-full bg-white p-3 text-ink focus:translate-y-0"
>
	Saltar al contenido
</a>
<header
	class={[
		'fixed inset-x-0 top-0 z-40 transition-colors duration-300',
		fijo && 'bg-ink/97 backdrop-blur-md'
	]}
>
	<div
		class={[
			'mx-edge flex items-center justify-between gap-2 border-b transition-all duration-300 sm:gap-4',
			fijo ? 'h-17 border-transparent' : 'h-19 border-white/20 md:h-23'
		]}
	>
		{@render logo()}
		<nav
			class="hidden items-center gap-4 text-sm font-medium min-[68rem]:flex xl:gap-8 xl:text-[0.95rem]"
			aria-label="Principal"
		>
			{#each enlaces as [url, texto] (url)}
				<a href={url} class="py-3 underline-offset-8 hover:underline">{texto}</a>
			{/each}
		</nav>
		<div class="flex items-center gap-2 sm:gap-4">
			<a
				href={whatsapp}
				target="_blank"
				rel="noreferrer"
				aria-label="Hablemos por WhatsApp, se abre otra pestaña"
				class="flex min-h-11 items-center gap-2 rounded-lg border border-white/60 px-2.5 text-sm font-semibold transition-colors hover:bg-white hover:text-ink sm:gap-3 sm:px-5"
			>
				Hablemos <Icono nombre="flecha" clase="hidden size-4 min-[23rem]:block" />
			</a>
			<button
				type="button"
				class="-mr-2 grid size-11 place-items-center min-[68rem]:hidden"
				aria-controls="navegacion"
				aria-expanded={menu}
				aria-label={menu ? 'Cerrar menú' : 'Abrir menú'}
				bind:this={control}
				onclick={() => (menu = !menu)}
			>
				<Icono nombre={menu ? 'cerrar' : 'menu'} clase="size-6" />
			</button>
		</div>
	</div>
	<nav
		id="navegacion"
		aria-label="Móvil"
		hidden={!menu}
		class="max-h-[calc(100dvh-4.25rem)] overflow-y-auto border-t border-white/15 bg-ink px-edge pt-2 pb-6 min-[68rem]:hidden"
	>
		{#each enlaces as [url, texto] (url)}
			<a
				href={url}
				onclick={() => (menu = false)}
				class="flex items-center justify-between border-b border-white/15 py-4 text-xl"
			>
				{texto}<Icono nombre="seguir" />
			</a>
		{/each}
	</nav>
</header>

<main id="inicio">
	<section
		id="top"
		aria-labelledby="titular"
		class="portada relative isolate flex min-h-svh flex-col justify-center overflow-clip px-edge"
		{@attach perspectiva}
	>
		<div class="fotografia absolute inset-0 -z-20">
			<enhanced:img
				src="./assets/tecnico.png?w=768;1080;1366;1672"
				sizes="100vw"
				alt="Técnico ajustando la iluminación de una tienda de ropa"
				class="size-full object-cover"
				fetchpriority="high"
			/>
		</div>
		<div class="sombra absolute inset-0 -z-10"></div>

		<div class="mensaje" id="contenido">
			<p class="eyebrow">Mantenimiento mensual para retail</p>
			<h1 id="titular" class="mt-6 font-[650] tracking-[-0.062em]">
				Muchas tiendas.<br />Un solo equipo<span class="text-signal">.</span>
			</h1>
			<p
				class="mt-6 max-w-[27em] text-[1.08rem] leading-[1.55] text-pretty text-white/90 md:text-lg xl:text-[1.32rem]"
			>
				Tus tiendas reportan las fallas con una foto. En RetFix coordinamos seis oficios, acordamos
				el acceso con el centro comercial y te mostramos cómo quedó cada arreglo.
			</p>
			<div class="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4 md:mt-10">
				<a
					href="#servicios"
					class="cta"
					onclick={() => {
						verPaso('portada');
						galeria.elegir(0);
					}}
				>
					Probar con una foto <Icono nombre="camara" />
				</a>
				<a href="#propuesta" onclick={() => verPaso('portada')} class="inline-link text-[0.94rem]">
					Armar mi plan <Icono nombre="flecha" />
				</a>
			</div>
		</div>
		<div class="orden">
			<a
				href="#caso"
				class="pase group block rounded-md bg-white text-ink"
				aria-label="Seguir el ticket {servicios[0].folio} de Providencia en 3D"
			>
				<span class="flex items-center justify-between gap-4 px-5 pt-4">
					<span class="folio flex items-center gap-2 text-xl">
						<Icono nombre="ticket" clase="hidden size-5 min-[23rem]:block" />
						{servicios[0].folio}
					</span>
					<span class="sello text-agendada">Agendada</span>
				</span>
				<span class="mt-3 block px-5 text-lg font-bold tracking-tight">
					Cambio de foco en vitrina
				</span>
				<span class="mt-1.5 flex items-center gap-2 px-5 pb-4 text-sm text-muted">
					<Icono nombre="tienda" clase="size-4" />
					{servicios[0].tienda} · 09:00 a 11:00
				</span>
				<span
					class="flex items-center justify-between gap-3 rounded-b-md bg-ink px-5 py-3 text-sm font-semibold text-white"
				>
					<span class="md:hidden">Ver en 3D</span>
					<span class="hidden md:block">Ver reparación en 3D</span>
					<Icono nombre="bajar" clase="size-4 transition-transform group-hover:translate-y-1" />
				</span>
			</a>
		</div>
		<div class="avisos flex items-center justify-between gap-6 border-t border-white/25">
			<ul
				aria-label="Ejemplos de avisos de las tiendas"
				class="flex flex-1 justify-between gap-3 md:flex-none md:gap-[5vw]"
			>
				{#each avisos as aviso (aviso.local)}
					<li>
						<a
							class="flex items-center gap-3.5 underline-offset-4 hover:underline"
							href="#servicios"
							onclick={() => {
								galeria.elegir(aviso.foto);
							}}
						>
							<span
								class="relative grid size-11 shrink-0 place-items-center rounded-full border border-white/30"
							>
								<Icono nombre={aviso.icono} clase="size-5" />
								<span
									class="absolute top-0 right-0 size-2.5 rounded-full bg-signal ring-2 ring-night"
								></span>
							</span>
							<div>
								<p class="text-[0.93rem] font-semibold lg:text-base">{aviso.falla}</p>
								<p class="mt-0.5 text-[0.82rem] text-white/75">{aviso.local}</p>
							</div>
						</a>
					</li>
				{/each}
			</ul>
			<a href="#red" class="hidden items-center gap-3 text-sm font-medium lg:flex">
				Simular un mes <Icono nombre="bajar" clase="size-4" />
			</a>
		</div>
	</section>

	<Red
		usar={(tiendas: number, fallas: number) => {
			verPaso('red');
			propuesta.incluirRed(tiendas, fallas);
		}}
	/>
	<Servicios
		bind:this={galeria}
		{verPaso}
		incluir={(texto: string) => {
			verPaso('servicios');
			propuesta.incluirRevision(texto);
		}}
	/>
	<Recorrido {verPaso} />

	<Plan {whatsapp} {verPaso} incluirRevision={() => propuesta.incluirRevision()} />
	<Propuesta bind:this={propuesta} contexto={[...pasos].join(',')} />
</main>

<footer id="contacto" class="px-edge pt-14 pb-8 lg:pt-20">
	<div class="grid items-center gap-7 pb-12 lg:grid-cols-[49%_1fr] lg:gap-[6vw] lg:pb-18">
		<div>
			<p class="eyebrow">Contacto</p>
			<h2 class="mt-5 text-4xl font-semibold tracking-tight lg:text-5xl">
				Hablemos de tus tiendas.
			</h2>
			<p class="lead mt-4 max-w-[34em]">
				Cuéntanos cuántos locales tienes, en qué comunas están y qué necesitas resolver primero.
			</p>
		</div>
		<div class="flex flex-wrap items-center gap-x-7 gap-y-3">
			<a class="cta" href={whatsapp} target="_blank" rel="noreferrer">
				<Icono nombre="dialogo" /> WhatsApp
			</a>
			<a class="inline-link" href="tel:+56932273946">+56 9 3227 3946</a>
			<a class="inline-link" href="mailto:secretaria@retfix.cl">
				secretaria@retfix.cl <Icono nombre="flecha" />
			</a>
		</div>
	</div>
	<div
		class="flex flex-wrap items-center justify-between gap-x-8 gap-y-5 border-t border-white/25 pt-7"
	>
		{@render logo()}
		<nav class="flex flex-wrap gap-x-6 text-sm text-white/80" aria-label="Más sobre RetFix">
			<a class="inline-link" href="#oficios">Los seis servicios</a>
			<a class="inline-link" href="#reporte">Reporte por tienda</a>
			<a class="inline-link" href="#sinergias">Obras y muebles</a>
		</nav>
		<a href="#inicio" class="inline-link text-sm">
			Volver arriba <Icono nombre="bajar" clase="rotate-180" />
		</a>
	</div>
</footer>

<style>
	.fotografia :global(img) {
		object-position: 64% 35%;
	}
	.orden {
		position: absolute;
		right: calc(var(--spacing-edge) + 1vw);
		bottom: calc(6.8rem + 6.8svh);
		width: clamp(18rem, 20vw, 23rem);
	}
	.pase {
		box-shadow:
			0 22px 54px #0309146e,
			0 4px 12px #03091447,
			0 0 0 1px #ffffff42;
		transform: perspective(900px) rotateY(-10deg) rotateX(4deg) rotateZ(2.5deg);
		transition: transform 0.5s cubic-bezier(0.19, 1, 0.22, 1);
	}
	.pase:is(:hover, :focus-visible) {
		transform: perspective(900px) translateY(-7px) rotateY(0deg) rotateZ(0deg);
	}
	@media (prefers-reduced-motion: no-preference) and (pointer: fine) and (min-width: 48rem) {
		.fotografia :global(img) {
			transform: scale(1.035) translate(calc(var(--x, 0) * -1.9%), calc(var(--y, 0) * -2.5%));
			transition: transform 0.65s ease-out;
		}
		.pase:not(:hover, :focus-visible) {
			transform: perspective(900px) translate(calc(var(--x, 0) * 35px), calc(var(--y, 0) * 28px))
				rotateY(calc(-10deg + var(--x, 0) * 14deg)) rotateX(calc(4deg - var(--y, 0) * 12deg))
				rotateZ(2.5deg);
		}
	}
	.sombra {
		background:
			linear-gradient(90deg, rgb(6 15 26 / 76%) 0%, rgb(6 15 26 / 65%) 40%, transparent 68%),
			linear-gradient(
				180deg,
				rgb(4 12 20 / 57%),
				transparent 25%,
				transparent 62%,
				var(--color-night) 102%
			);
	}
	.mensaje {
		margin-block: auto;
		padding-block: clamp(8.5rem, 18svh, 14rem) clamp(4rem, 10svh, 9rem);
	}
	h1 {
		font-size: clamp(3.8rem, 6.5vw, 10rem);
		line-height: 1.005;
	}
	.avisos {
		padding-block: clamp(1.5rem, 3.9svh, 4rem);
	}
	@supports (animation-timeline: view()) {
		.portada {
			view-timeline-name: --foto;
		}
		.fotografia {
			animation: acercar linear both;
			animation-timeline: --foto;
			animation-range: exit 0% exit 100%;
			transform-origin: 58% 25%;
		}
		.orden {
			animation: sobrevolar linear both;
			animation-timeline: --foto;
			animation-range: exit 0% exit 70%;
		}
	}
	@keyframes sobrevolar {
		to {
			transform: translate3d(-6vw, -16svh, 0) rotate(-7deg);
		}
	}
	@keyframes acercar {
		to {
			transform: translateY(39%) scale(1.2);
			opacity: 0.42;
		}
	}
	@media (max-width: 63.99rem) {
		.orden {
			right: var(--spacing-edge);
			width: 16rem;
			bottom: 9rem;
		}
		.pase > span:nth-child(2) {
			font-size: 1rem;
		}
		.mensaje p:not(.eyebrow) {
			max-width: 23em;
		}
		.avisos ul {
			flex: 1;
		}
	}
	@media (min-width: 48rem) and (max-aspect-ratio: 6/5) {
		.fotografia :global(img) {
			object-position: 83% 35%;
		}
		.sombra {
			background:
				linear-gradient(90deg, rgb(6 15 26 / 85%), rgb(6 15 26 / 62%) 48%, transparent 76%),
				linear-gradient(
					180deg,
					rgb(4 12 20 / 58%),
					transparent 22%,
					transparent 63%,
					var(--color-night)
				);
		}
	}
	@media (max-width: 47.99rem) {
		.orden {
			width: auto;
			bottom: auto;
			right: auto;
			left: var(--spacing-edge);
			top: calc(max(17rem, 39svh) - 4.4rem);
		}
		.pase,
		.pase:is(:hover, :focus-visible) {
			display: flex;
			align-items: center;
			transform: rotate(-2deg);
		}
		.pase > span:nth-child(2),
		.pase > span:nth-child(3),
		.pase .sello {
			display: none;
		}
		.pase > span {
			padding: 0 0.6rem;
			height: 2.75rem;
			font-size: 0.78rem;
			border-radius: 0 0.3rem 0.3rem 0;
		}
		.folio {
			font-size: 0.9rem;
		}
		.portada {
			min-height: max(45rem, 100svh);
		}
		.fotografia {
			height: max(25.5rem, 59svh);
			mask-image: linear-gradient(black 60%, transparent);
		}
		.fotografia :global(img) {
			object-position: 86% 18%;
		}
		.sombra {
			background: linear-gradient(
				180deg,
				rgb(6 15 26 / 72%),
				transparent 20%,
				transparent 30%,
				var(--color-night) 59%
			);
		}
		h1 {
			font-size: clamp(2.4rem, 11.15vw, 4.45rem);
			line-height: 1.03;
		}
		.mensaje {
			padding-block: max(17rem, 39svh) 2rem;
		}
		.mensaje p:not(.eyebrow) {
			margin-top: 1rem;
			max-width: 31em;
			font-size: 1rem;
		}
		.mensaje h1,
		.mensaje div {
			margin-top: 1.1rem;
		}
		.mensaje div {
			column-gap: 1.1rem;
		}
		.mensaje a {
			font-size: 0.83rem;
		}
		.mensaje .cta {
			gap: 0.65rem;
			padding-inline: 1.1rem;
		}
		.avisos {
			padding-block: 1.2rem;
		}
		.avisos ul li a {
			flex-direction: column;
			gap: 0.5rem;
			text-align: center;
		}
		.avisos li a > span {
			width: 2rem;
			height: 2rem;
		}
		.avisos p {
			font-size: clamp(0.68rem, 3vw, 0.9rem);
		}
		.avisos p:last-child {
			font-size: 0.71rem;
		}
	}
</style>
