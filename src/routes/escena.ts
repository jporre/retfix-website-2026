let compatible: boolean | undefined;

function admiteWebGL() {
	if (compatible === undefined) {
		const gl = document.createElement('canvas').getContext('webgl2');
		compatible = Boolean(gl);
		gl?.getExtension('WEBGL_lose_context')?.loseContext();
	}
	return compatible;
}

export function observarEscena(
	nodo: HTMLElement,
	mostrar: (visible: boolean) => void,
	leer: () => void
) {
	function pausar() {
		window.removeEventListener('scroll', leer);
		window.removeEventListener('resize', leer);
	}
	const observador = new IntersectionObserver(
		([entrada]) => {
			mostrar(entrada.isIntersecting && admiteWebGL());
			if (entrada.isIntersecting) {
				leer();
				window.addEventListener('scroll', leer, { passive: true });
				window.addEventListener('resize', leer);
			} else pausar();
		},
		{ rootMargin: '32px 0px' }
	);
	observador.observe(nodo);
	return () => {
		observador.disconnect();
		pausar();
	};
}
