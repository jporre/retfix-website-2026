export const servicios = [
	{
		folio: '0142',
		problema: 'El foco central de la vitrina está apagado. Los otros dos están encendidos.',
		oficio: 'Electricidad',
		objeto: 'Foco',
		tienda: 'Providencia',
		alcance:
			'Revisamos y cambiamos luminarias. Instalamos el cableado libre de halógenos en los muebles de la tienda.',
		visita:
			'El técnico revisa el foco central y su conexión al riel. Si hace falta cambiarlo, comprueba que ilumine la prenda en exhibición.',
		control: 'Comprobar el encendido y la orientación de cada foco.',
		x: 50,
		y: 20
	},
	{
		folio: '0143',
		problema: 'La manilla está separada de la puerta.',
		oficio: 'Mantenimiento general',
		objeto: 'Manilla',
		tienda: 'Las Condes',
		alcance:
			'Ajustamos chapas, manillas y herrajes. Reponemos fijaciones y sellos desgastados en puertas y accesos.',
		visita:
			'Revisamos cómo está sujeta la manilla y ajustamos las fijaciones para que la puerta vuelva a cerrar bien.',
		control: 'Probar la manilla, el pestillo y el cierre de la puerta.',
		x: 35,
		y: 31
	},
	{
		folio: '0144',
		problema: 'La pintura del muro se está desprendiendo.',
		oficio: 'Pintura y terminaciones',
		objeto: 'Muro',
		tienda: 'Santiago',
		alcance:
			'Preparamos y repintamos muros, retocamos muebles y aplicamos esmalte al agua según la terminación del local.',
		visita:
			'Delimitamos la zona dañada, retiramos la pintura suelta y acordamos el color con la tienda antes de retocar el muro.',
		control: 'Comparar el tono y la textura con el resto de la superficie.',
		x: 52,
		y: 47
	},
	{
		folio: '0145',
		problema: 'El cajón del mesón está descuadrado.',
		oficio: 'Carpintería y muebles',
		objeto: 'Cajón',
		tienda: 'Ñuñoa',
		alcance:
			'Ajustamos bisagras y correderas, reforzamos gabinetes y encargamos al taller las piezas que necesitan fabricación a medida.',
		visita:
			'Revisamos las correderas del cajón y nivelamos el frente. Si hay que fabricar una pieza, coordinamos el trabajo con el taller.',
		control: 'Abrir y cerrar el cajón y verificar que quede alineado.',
		x: 25,
		y: 39
	},
	{
		folio: '0146',
		problema: 'Se ve una grieta en el porcelanato de la sala de ventas.',
		oficio: 'Obras menores',
		objeto: 'Piso',
		tienda: 'La Florida',
		alcance:
			'Reponemos porcelanatos y coordinamos trabajos de tabiquería liviana y terminaciones con la constructora.',
		visita:
			'Identificamos la pieza que hay que reponer y verificamos con la tienda el formato y el tono del porcelanato.',
		control: 'Verificar la nivelación y el encuentro con las piezas vecinas.',
		x: 51,
		y: 53
	},
	{
		folio: '0147',
		problema: 'Hay un goteo bajo el lavamanos.',
		oficio: 'Gasfitería',
		objeto: 'Goteo',
		tienda: 'Maipú',
		alcance:
			'Revisamos artefactos de baño, uniones y sellos. Corregimos pequeñas filtraciones en baños y zonas de apoyo.',
		visita:
			'Localizamos el origen del goteo bajo el lavamanos y revisamos el estado de las uniones y los sellos.',
		control: 'Probar el desagüe con agua y verificar que la unión quede seca.',
		x: 53,
		y: 63
	}
] as const;

export const avisos = [
	{ foto: 0, icono: 'foco', falla: 'Foco apagado', local: servicios[0].tienda },
	{
		foto: 1,
		icono: 'chapa',
		falla: 'Manilla suelta',
		local: servicios[1].tienda,
		estado: 'Visita programada'
	},
	{
		foto: 3,
		icono: 'mueble',
		falla: 'Cajón suelto',
		local: servicios[3].tienda,
		estado: 'Por coordinar'
	}
] as const;

export async function prepararFoto(archivo: File) {
	if (
		archivo.size > 15 * 1024 * 1024 ||
		!['image/jpeg', 'image/png', 'image/webp'].includes(archivo.type)
	)
		return;
	const imagen = await createImageBitmap(archivo);
	try {
		const lienzo = document.createElement('canvas');
		const escala = Math.min(1, 1080 / Math.max(imagen.width, imagen.height));
		lienzo.width = Math.round(imagen.width * escala);
		lienzo.height = Math.round(imagen.height * escala);
		const contexto = lienzo.getContext('2d');
		if (!contexto) return;
		contexto.drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
		for (const calidad of [0.8, 0.58, 0.36]) {
			const foto = lienzo.toDataURL('image/jpeg', calidad);
			if (foto.startsWith('data:image/jpeg;base64,') && foto.length <= 390023) return foto;
		}
	} finally {
		imagen.close();
	}
}
