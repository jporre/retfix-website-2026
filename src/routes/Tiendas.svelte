<script lang="ts">
	import { Canvas, T } from '@threlte/core';
	import { Color, Matrix4, NoToneMapping, PCFShadowMap, Vector3, type InstancedMesh } from 'three';

	let {
		tiendas,
		columnas,
		filas,
		avance
	}: {
		tiendas: number;
		columnas: number;
		filas: number;
		avance: number;
	} = $props();

	let ancho = $state(0);
	let alto = $state(0);
	let piezas = $state.raw<InstancedMesh>();
	let cantidadPiezas = $state(0);
	const frente = 2.55;
	const fondo = 2.12;
	const giro = $derived(-0.75 + avance * 0.65);
	const elevacion = $derived(0.72 - avance * 0.26);
	const extension = $derived(Math.hypot(columnas * frente, filas * fondo) * 0.55);
	const escala = $derived(
		Math.min(
			ancho / (columnas * frente * Math.cos(giro) - filas * fondo * Math.sin(giro) + 0.8),
			alto /
				((filas * fondo * Math.cos(giro) - columnas * frente * Math.sin(giro)) *
					Math.sin(elevacion) +
					2)
		)
	);
	const coral = '#d51e39';
	const marino = '#172c48';
	const crema = '#fff6e4';
	const acero = '#9daabd';
	const vidrio = '#7093a6';

	$effect(() => {
		const red = piezas;
		if (!red) return;
		const matriz = new Matrix4();
		const escala = new Vector3();
		const tono = new Color();
		let indice = 0;
		let x = 0;
		let z = 0;

		function bloque(
			dx: number,
			y: number,
			dz: number,
			ancho: number,
			alto: number,
			largo: number,
			color: string,
			inclinacion = 0
		) {
			matriz
				.makeRotationX(inclinacion)
				.scale(escala.set(ancho, alto, largo))
				.setPosition(x + dx, y, z + dz);
			red!.setMatrixAt(indice, matriz);
			red!.setColorAt(indice++, tono.set(color));
		}

		for (let i = 0; i < tiendas; i++) {
			const fila = Math.floor(i / columnas);
			const cantidad = Math.min(columnas, tiendas - fila * columnas);
			x = ((i % columnas) - (cantidad - 1) / 2) * frente;
			z = (fila - (filas - 1) / 2) * fondo;
			const color = [marino, coral, marino, '#44647c', coral, marino, '#44647c'][i % 7];
			const luz = i % 3 === 0 ? '#ffd085' : '#ffeac3';

			bloque(0, 0.055, 0, 2.36, 0.11, 1.95, '#c3cbd6');
			bloque(0, 0.13, 0, 2.34, 0.06, 1.93, '#fafafa');
			bloque(0, 0.81, -0.14, 2, 1.3, 1.36, '#e4e5e8');
			bloque(0, 0.63, 0.55, 1.89, 0.98, 0.06, marino);
			bloque(0, 0.61, 0.585, 0.49, 0.88, 0.045, vidrio);
			bloque(0, 0.62, 0.62, 0.027, 0.93, 0.04, marino);
			bloque(0, 0.17, 0.7, 0.65, 0.035, 0.23, acero);
			for (const lado of [-1, 1]) {
				bloque(0.6 * lado, 0.67, 0.59, 0.56, 0.66, 0.04, luz);
				bloque(0.6 * lado, 0.31, 0.62, 0.6, 0.04, 0.09, crema);
				bloque(0.6 * lado, 0.65, 0.62, 0.026, 0.69, 0.035, marino);
				bloque(0.97 * lado, 0.64, 0.59, 0.08, 0.96, 0.1, '#f5f5f1');
				bloque(1.005 * lado, 0.68, -0.14, 0.025, 0.69, 1.04, marino);
				bloque(1.025 * lado, 0.68, -0.14, 0.02, 0.57, 0.93, vidrio);
				bloque(1.04 * lado, 0.68, -0.14, 0.02, 0.67, 0.045, marino);
			}
			bloque(0, 1.28, 0.55, 2.06, 0.36, 0.12, color);
			bloque(0, 1.32, 0.62, 0.68, 0.066, 0.035, crema);
			for (let j = -4; j <= 4; j++) {
				const lona = j % 2 ? crema : color;
				bloque(j * 0.22, 1.095, 0.74, 0.22, 0.05, 0.39, lona, 0.45);
				bloque(j * 0.22, 0.97, 0.91, 0.22, 0.095, 0.035, lona);
			}
			bloque(0, 1.48, -0.12, 2.1, 0.085, 1.52, '#ffffff');
			bloque(0, 1.525, -0.12, 1.92, 0.015, 1.35, '#c8d2de');
			bloque(-0.57, 1.6, -0.45, 0.48, 0.15, 0.34, acero);
			bloque(-0.57, 1.685, -0.45, 0.5, 0.04, 0.36, '#eff1f5');
			bloque(-0.57, 1.71, -0.45, 0.35, 0.012, 0.19, '#70859c');
		}
		cantidadPiezas = indice;
		red.instanceMatrix.needsUpdate = true;
		if (red.instanceColor) red.instanceColor.needsUpdate = true;
	});
</script>

<div class="size-full" bind:clientWidth={ancho} bind:clientHeight={alto}>
	<Canvas renderMode="on-demand" dpr={[1, 1.6]} shadows={PCFShadowMap} toneMapping={NoToneMapping}>
		<T.OrthographicCamera
			makeDefault
			zoom={escala || 1}
			position={[0, 36 * Math.sin(elevacion), 36 * Math.cos(elevacion)]}
			rotation.x={-elevacion}
		/>
		<T.HemisphereLight args={['#eef6ff', '#ffeede', 2.05]} />
		<T.DirectionalLight
			color="#fff5eb"
			intensity={1.85}
			position={[-12, 24, 12]}
			castShadow
			shadow.mapSize.width={1024}
			shadow.mapSize.height={1024}
			shadow.camera.left={-extension}
			shadow.camera.right={extension}
			shadow.camera.top={extension}
			shadow.camera.bottom={-extension}
			shadow.normalBias={0.015}
			shadow.bias={-0.0002}
			shadow.radius={3}
		/>
		<T.Group position.y={-0.78} rotation.y={giro}>
			<T.InstancedMesh
				bind:ref={piezas}
				args={[undefined, undefined, 5000]}
				castShadow
				receiveShadow
				frustumCulled={false}
				count={cantidadPiezas}
			>
				<T.BoxGeometry />
				<T.MeshStandardMaterial roughness={0.75} />
			</T.InstancedMesh>
			<T.Mesh rotation.x={-Math.PI / 2} receiveShadow>
				<T.PlaneGeometry args={[50, 50]} />
				<T.ShadowMaterial color="#213758" opacity={0.22} />
			</T.Mesh>
		</T.Group>
	</Canvas>
</div>
