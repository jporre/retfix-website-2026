<script lang="ts">
	let { indice, mini = false }: { indice: number; mini?: boolean } = $props();
</script>

<div class="absolute inset-0 overflow-hidden" aria-hidden="true">
	{#if indice === 0}
		<enhanced:img
			src="./assets/antes.png?w=192;640;960;1536"
			sizes={mini ? '112px' : '(min-width: 1024px) 52vw, 94vw'}
			loading="lazy"
			class="size-full object-cover"
			alt=""
		/>
	{:else if indice === 5}
		<enhanced:img
			src="./assets/goteo.png?w=192;640;960;1536"
			sizes={mini ? '112px' : '(min-width: 1024px) 52vw, 94vw'}
			loading="lazy"
			class="size-full object-cover"
			alt=""
		/>
	{:else}
		<div
			class="absolute h-[202%] w-[202%]"
			style:left={indice % 2 === 0 ? '-101.5%' : '-0.5%'}
			style:top={indice > 2 ? '-101.5%' : '-0.5%'}
		>
			<enhanced:img
				src="./assets/detalles.png?w=384;1080;1536"
				sizes={mini ? '224px' : '100vw'}
				loading="lazy"
				class="size-full object-cover"
				alt=""
			/>
		</div>
	{/if}
</div>
