<script lang="ts">
	const trazos = {
		camara:
			'M3 6.5h4L9 4h6l2 2.5h4a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V7.5a1 1 0 0 1 1-1ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z',
		flecha: 'M5 19 19 5M5 5h14v14',
		bajar: 'M12 3v18m-7-7 7 7 7-7',
		seguir: 'M3 12h18m-7-7 7 7-7 7',
		ticket: 'M2 5h20v5a2 2 0 0 0 0 4v5H2v-5a2 2 0 0 0 0-4Zm7 0v2m0 4v2m0 4v2',
		cotizacion:
			'M4 3l2 1 2-1 2 1 2-1 2 1 2-1 2 1 2-1v18l-2-1-2 1-2-1-2 1-2-1-2 1-2-1-2 1ZM8 8h8M8 12h8M8 16h4',
		agenda: 'M3 5h18v15H3zM3 10h18M8 3v4m8-4v4M8 15l2 2 5-5',
		tienda:
			'M3 10l2-7h14l2 7M4 13v8h16v-8M2 10a3 3 0 0 0 5 0 3 3 0 0 0 5 0 3 3 0 0 0 5 0 3 3 0 0 0 5 0M9 21v-6h6v6',
		menu: 'M2 8h20M2 16h20',
		cerrar: 'M5 5l14 14M5 19 19 5',
		foco: 'M8.5 16c0-3-3.5-3.5-3.5-8a7 7 0 0 1 14 0c0 4.5-3.5 5-3.5 8zm.5 3h6m-5 3h4',
		chapa:
			'M6.5 10V7a5.5 5.5 0 0 1 11 0v3M5 10h14a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 19 22H5a1.5 1.5 0 0 1-1.5-1.5v-9A1.5 1.5 0 0 1 5 10Zm7 4v3',
		mueble: 'M4 2h16a1 1 0 0 1 1 1v17H3V3a1 1 0 0 1 1-1Zm8 0v18M8.5 9v3m7-3v3M5 20v2m14-2v2',
		listo: 'm4 12 5 5L20 6',
		girar: 'M8 9 4 5 1 10m3-5v6c0 7 13 7 17 2M16 15l4 4 3-5m-3 5v-6c0-7-13-7-17-2',
		mas: 'M5 12h14M12 5v14',
		copiar: 'M9 9h12v12H9zM6 15H3V3h12v3',
		dialogo: 'M21.5 11.5a9.5 9.5 0 0 1-14.1 8.3L2 21.5l1.7-5.3a9.5 9.5 0 1 1 17.8-4.7Z',
		brillo:
			'M11 2c1.4 7 2.5 8 9 9.5-6.5 1.4-7.6 2.6-9 9.5-1.4-6.9-2.5-8.1-9-9.5C8.5 10 9.6 9 11 2Z M20 1v5m-2.5-2.5h5'
	};
	let { nombre, clase = 'size-5' }: { nombre: keyof typeof trazos; clase?: string } = $props();
</script>

<svg
	aria-hidden="true"
	viewBox="0 0 24 24"
	fill="none"
	stroke="currentColor"
	stroke-width="1.7"
	stroke-linecap="round"
	stroke-linejoin="round"
	class={clase}
>
	<path d={trazos[nombre]} />
</svg>
