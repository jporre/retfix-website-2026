<script lang="ts">
	import { Canvas, T } from '@threlte/core';
	import { Tween } from 'svelte/motion';
	import { cubicInOut } from 'svelte/easing';
	import { AdditiveBlending, DoubleSide, MathUtils, Vector2 } from 'three';

	let {
		progreso,
		reparado,
		desviado,
		angulo,
		reducir
	}: {
		progreso: number;
		reparado: boolean;
		desviado: boolean;
		angulo: number;
		reducir: boolean;
	} = $props();

	let ancho = $state(0);
	let alto = $state(0);
	const cambio = $derived(
		MathUtils.smootherstep(progreso, 0.2, 0.9) * (1 - MathUtils.smootherstep(progreso, 1.08, 1.56))
	);
	const vista = $derived(
		-0.49 + 0.38 * Math.min(1, progreso) + 0.62 * Math.sin((progreso * Math.PI) / 2) ** 2
	);
	const giro = $derived(vista * Math.cos((angulo * Math.PI) / 90) + (angulo * Math.PI) / 180);
	const distancia = $derived(Math.max(6.15, (8.85 * alto) / (ancho || 1)) * (1 - cambio * 0.055));
	const opciones = { duration: () => (reducir ? 0 : 760), easing: cubicInOut };
	const ajuste = Tween.of(() => (desviado && reparado ? 0.78 : 0), opciones);
	const encendido = Tween.of(() => (reparado ? 1 : 0), opciones);
	const haces = [1, 0, 1].map((value) => ({ intensidad: { value } }));
	const perfil = [
		[0.01, 0.01],
		[0.32, 0.01],
		[0.35, 0],
		[0.37, -0.04],
		[0.37, -1.13],
		[0.36, -1.15],
		[0.32, -1.15],
		[0.3, -1.12],
		[0.3, -0.07],
		[0.01, -0.07]
	]
		.map(([x, y]) => new Vector2(x, y))
		.reverse();
	const haz = `
		varying float altura;
		varying float frente;
		void main() {
			vec4 punto = modelViewMatrix * vec4(position, 1.);
			altura = uv.y;
			frente = dot(normalize(normalMatrix * normal), normalize(-punto.xyz));
			gl_Position = projectionMatrix * punto;
		}`;
	const atenuacion = `
		varying float altura;
		varying float frente;
		uniform float intensidad;
		void main() {
			float luz = pow(altura, 2.45) * smoothstep(0., 0.92, abs(frente));
			gl_FragColor = vec4(1., 0.72, 0.42, luz * intensidad * 0.42);
		}`;
</script>

<div class="size-full" bind:clientWidth={ancho} bind:clientHeight={alto}>
	<Canvas renderMode="on-demand" dpr={[1, 1.6]} shadows={false}>
		<T.PerspectiveCamera makeDefault position={[0, 0, distancia]} fov={42} />
		<T.HemisphereLight args={['#d8ebff', '#a6bbc8', 1.55]} />
		<T.DirectionalLight position={[4, 3, 4]} intensity={3.5} color="#fff2dd" />
		<T.DirectionalLight position={[-4, 2, -2]} intensity={5} color="#b2d7ff" />
		<T.DirectionalLight position={[-2, -3, 3]} intensity={1.6} color="#ffd1a0" />
		<T.Group
			position={[0.24 * Math.sin(giro), 1.36 - cambio * 0.045, 0]}
			rotation={[0, giro, -0.055 + progreso * 0.04]}
		>
			<T.Mesh>
				<T.BoxGeometry args={[6.1, 0.13, 0.2]} />
				<T.MeshStandardMaterial color="#344253" roughness={0.32} metalness={0.6} />
			</T.Mesh>
			<T.Mesh position={[0, -0.04, 0.1]}>
				<T.BoxGeometry args={[6.08, 0.02, 0.01]} />
				<T.MeshStandardMaterial color="#080c14" />
			</T.Mesh>
			{#each [-1, 0, 1] as i (i)}
				{const luz = $derived(i === 0 ? encendido.current : 1)}
				{const abrir = $derived(i === 0 ? cambio : 0)}
				<T.Group position={[i * 1.92, -0.12, 0]}>
					<T.Mesh>
						<T.BoxGeometry args={[0.53, 0.19, 0.29]} />
						<T.MeshStandardMaterial color="#151c24" metalness={0.35} roughness={0.4} />
					</T.Mesh>
					<T.Mesh position.y={-0.22}>
						<T.CylinderGeometry args={[0.077, 0.077, 0.26, 24]} />
						<T.MeshStandardMaterial color="#6e7683" metalness={0.6} />
					</T.Mesh>
					<T.Group
						position.y={-0.38}
						rotation={[-0.43 - abrir * 0.21, 0, i === 0 ? ajuste.current : -0.1 * i]}
					>
						<T.Mesh>
							<T.LatheGeometry args={[perfil, 56]} />
							<T.MeshStandardMaterial
								color="#303a45"
								roughness={0.31}
								metalness={0.42}
								side={DoubleSide}
							/>
						</T.Mesh>
						{#each [0.13, 0.19, 0.25, 0.31, 0.37, 0.43, 1.05] as y (y)}
							<T.Mesh position.y={-y} rotation.x={Math.PI / 2}>
								<T.TorusGeometry args={[0.37, 0.012, 6, 48]} />
								<T.MeshStandardMaterial color="#121922" metalness={0.4} />
							</T.Mesh>
						{/each}
						{#if i === 0}
							<T.Group position.y={-0.77 - abrir * 0.54} rotation.y={abrir * Math.PI}>
								<T.Mesh>
									<T.CylinderGeometry args={[0.23, 0.23, 0.17, 48]} />
									<T.MeshStandardMaterial color="#748192" metalness={0.5} roughness={0.35} />
								</T.Mesh>
								{#each [-0.1, 0.1] as x (x)}
									<T.Mesh position={[x, -0.15, 0]}>
										<T.CylinderGeometry args={[0.032, 0.032, 0.15, 16]} />
										<T.MeshStandardMaterial color="#d79149" metalness={0.6} />
									</T.Mesh>
								{/each}
							</T.Group>
						{/if}
						<T.Group position.y={-0.98 - abrir * 0.89} rotation.y={abrir * Math.PI * 1.7}>
							<T.Mesh>
								<T.CylinderGeometry args={[0.22, 0.3, 0.23, 48]} />
								<T.MeshStandardMaterial color="#d4aa69" metalness={0.64} roughness={0.25} />
							</T.Mesh>
							<T.Mesh position.y={-0.12}>
								<T.CylinderGeometry args={[0.28, 0.28, 0.025, 48]} />
								<T.MeshStandardMaterial
									color="#8994a1"
									emissive="#ffd28b"
									emissiveIntensity={luz * 9}
								/>
							</T.Mesh>
							<T.Mesh position.y={-0.16 - abrir * 0.46} rotation.x={Math.PI / 2}>
								<T.TorusGeometry args={[0.31, 0.032, 12, 48]} />
								<T.MeshStandardMaterial color="#758292" roughness={0.26} metalness={0.58} />
							</T.Mesh>
							<T.Mesh position.y={-1.28} visible={luz > 0}>
								<T.CylinderGeometry args={[0.27, 1.03, 2.3, 40, 1, true]} />
								<T.ShaderMaterial
									vertexShader={haz}
									fragmentShader={atenuacion}
									uniforms={haces[i + 1]}
									uniforms.intensidad.value={luz}
									transparent
									depthWrite={false}
									side={DoubleSide}
									blending={AdditiveBlending}
								/>
							</T.Mesh>
						</T.Group>
					</T.Group>
				</T.Group>
			{/each}
		</T.Group>
	</Canvas>
</div>
