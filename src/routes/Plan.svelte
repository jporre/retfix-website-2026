<script lang="ts">
	import Icono from './Icono.svelte';

	let {
		whatsapp,
		verPaso,
		incluirRevision
	}: { whatsapp: string; verPaso: (paso: string) => void; incluirRevision: () => void } = $props();

	const proyectos = [
		{
			id: 'constructora',
			nombre: 'Constructora',
			trabajo:
				'Para ampliar un probador, la constructora levanta tabiques, repone el porcelanato y termina los muros. Coordinamos los permisos de obra y la entrega con la administración del mall.',
			consulta: 'Hola, RetFix. Quiero cotizar una remodelación en una tienda.',
			enlace: 'Cotizar obra por WhatsApp'
		},
		{
			id: 'taller',
			nombre: 'Taller de muebles',
			trabajo:
				'Si el mesón de caja necesita una pieza nueva, el taller puede fabricarla a medida o reforzar la estructura. Elegimos laminados, cantos y acabados que coincidan con el resto del local.',
			consulta: 'Hola, RetFix. Quiero cotizar mobiliario a medida para una tienda.',
			enlace: 'Cotizar muebles por WhatsApp'
		}
	];
</script>

<section
	id="plan"
	class="plan relative isolate grid min-h-[90svh] items-center overflow-clip md:grid-cols-[53%_47%]"
	aria-labelledby="plan-titulo"
>
	<div class="foto-plan relative -z-10 h-[49svh] overflow-clip md:absolute md:inset-0 md:h-full">
		<enhanced:img
			src="./assets/vitrina.png?w=768;1080;1366;1672"
			sizes="100vw"
			loading="lazy"
			alt="La encargada de tienda fotografía la vitrina con todas las luces encendidas"
			class="size-full object-cover object-[25%_center]"
		/>
	</div>
	<div class="px-edge pt-3 pb-18 md:col-start-2 md:py-20 md:pl-8">
		<p class="eyebrow">Plan mensual</p>
		<h2 id="plan-titulo" class="display mt-6">Un contrato para toda tu red.</h2>
		<p class="lead mt-6">
			Acordamos contigo qué locales y trabajos cubre el plan. Si un arreglo queda fuera del
			contrato, lo cotizamos por separado y esperamos tu aprobación.
		</p>
		<dl id="ventajas" class="my-8 divide-y divide-white/20 border-y border-white/20">
			<div class="py-4">
				<dt class="text-lg font-semibold">Visitas programadas</dt>
				<dd class="mt-1 leading-relaxed text-white/85">
					Definimos la frecuencia según la cantidad de tiendas y el impacto de las fallas en la
					atención al público.
				</dd>
			</div>
			<div class="py-4">
				<dt class="text-lg font-semibold">Un contacto para todos los oficios</dt>
				<dd class="mt-1 leading-relaxed text-white/85">
					Ordenamos los avisos por prioridad y coordinamos a los técnicos con cada local y la
					administración del mall.
				</dd>
			</div>
			<div class="py-4">
				<dt class="text-lg font-semibold">Reporte por tienda</dt>
				<dd class="mt-1 leading-relaxed text-white/85">
					Revisa las fotos de cada trabajo, la conformidad de la tienda y los pendientes para la
					próxima visita.
				</dd>
				<dd>
					<a href="#reporte" class="inline-link text-sm">
						Ver reporte de ejemplo <Icono nombre="bajar" clase="rotate-180" />
					</a>
				</dd>
			</div>
		</dl>
		<div class="flex flex-wrap items-center gap-x-6 gap-y-2">
			<a href="#propuesta" class="cta" onclick={() => verPaso('plan')}>
				Cotizar mi plan <Icono nombre="flecha" />
			</a>
			<a
				href="#propuesta"
				class="inline-link text-sm"
				onclick={() => {
					verPaso('plan');
					incluirRevision();
				}}
			>
				Incluir revisión de vitrinas <Icono nombre="mas" />
			</a>
		</div>
	</div>
</section>

<section
	id="sinergias"
	class="bg-white px-edge py-16 text-ink lg:py-[6vw]"
	aria-labelledby="titulo-obras"
>
	<div class="mb-8 grid items-end gap-5 lg:mb-12 lg:grid-cols-[49%_1fr] lg:gap-[6vw]">
		<div>
			<p class="eyebrow text-brand before:bg-brand">Obras y muebles a medida</p>
			<h2 id="titulo-obras" class="display mt-5">¿Vas a renovar una tienda?</h2>
		</div>
		<p class="max-w-[34em] text-lg leading-relaxed text-muted xl:text-xl">
			RetFix coordina las ampliaciones y remodelaciones con dos empresas hermanas. Sigues hablando
			con el mismo equipo y recibes una cotización específica para tu proyecto.
		</p>
	</div>
	<div class="grid items-center gap-7 lg:grid-cols-[49%_1fr] lg:gap-[6vw]">
		<figure class="relative aspect-3/2">
			<enhanced:img
				src="./assets/tienda.png?w=480;768;1024;1536"
				sizes="(min-width: 1024px) 44vw, 90vw"
				alt="Probador al fondo del local y mesón de caja de madera en primer plano"
				class="size-full rounded-xl object-cover"
				loading="lazy"
			/>
			<a
				href="#constructora"
				class="referencia top-[36%] left-[40%]"
				aria-label="01 · Obras en el probador"
			>
				01
			</a>
			<a
				href="#taller"
				class="referencia top-[74%] left-[64%]"
				aria-label="02 · Muebles para el mesón de caja"
			>
				02
			</a>
		</figure>
		<div class="divide-y divide-line border-y border-line">
			{#each proyectos as proyecto, i (proyecto.nombre)}
				<article id={proyecto.id} class="grid grid-cols-[auto_1fr] gap-x-4 py-6 xl:gap-x-6 xl:py-8">
					<span class="pt-1 text-sm font-bold text-brand tabular-nums" aria-hidden="true">
						0{i + 1}
					</span>
					<div>
						<h3 class="text-2xl font-semibold tracking-tight xl:text-3xl">{proyecto.nombre}</h3>
						<p class="mt-3 max-w-[38em] leading-relaxed text-muted xl:text-lg">
							{proyecto.trabajo}
						</p>
						<a
							href={whatsapp + '?text=' + encodeURIComponent(proyecto.consulta)}
							class="inline-link mt-2 text-sm text-brand sm:text-base"
							target="_blank"
							rel="external noreferrer"
						>
							{proyecto.enlace}<span class="sr-only">, se abre otra pestaña</span>
							<Icono nombre="flecha" />
						</a>
					</div>
				</article>
			{/each}
		</div>
	</div>
</section>

<style>
	.referencia {
		position: absolute;
		display: grid;
		place-items: center;
		translate: -50% -50%;
		width: clamp(2.75rem, 3vw, 3rem);
		aspect-ratio: 1;
		color: white;
		font-size: 0.875rem;
		font-weight: 650;
		border-radius: 50%;
		background: var(--color-brand);
		border: 2px solid white;
		box-shadow: 0 0 0 6px #ffffff38;
		transition: scale 0.2s;
	}
	.referencia:is(:hover, :focus-visible) {
		scale: 1.12;
	}
	article:target h3 {
		color: var(--color-brand);
	}
	.foto-plan::after {
		content: '';
		position: absolute;
		inset: 0;
		background: linear-gradient(
			90deg,
			transparent 31%,
			rgb(9 18 30 / 82%) 57%,
			var(--color-night) 94%
		);
	}

	@supports (animation-timeline: view()) {
		.plan {
			view-timeline-name: --foto;
		}
		.foto-plan :global(img) {
			animation: revelar linear both;
			animation-timeline: --foto;
			animation-range: cover 0% cover 100%;
		}
		@media (min-width: 64rem) {
			figure {
				animation: recorrer linear both;
				animation-timeline: view();
				animation-range: cover 0% cover 100%;
			}
		}
	}
	@keyframes revelar {
		from {
			transform: translateY(-12%) scale(1.25);
		}
		50% {
			transform: translateY(0) scale(1.06);
		}
		to {
			transform: translateY(12%) scale(1.25);
		}
	}
	@keyframes recorrer {
		from {
			transform: perspective(1200px) translateY(-9%) rotateY(10deg);
		}
		50% {
			transform: none;
		}
		to {
			transform: translateY(8%);
		}
	}

	@media (max-width: 47.99rem) {
		.foto-plan::after {
			background: linear-gradient(
				0deg,
				var(--color-night) 0%,
				transparent 44%,
				var(--color-night) 105%
			);
		}
	}
</style>
