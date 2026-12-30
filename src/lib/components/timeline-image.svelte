<script lang="ts">
	import desaparicion from '$lib/assets/images/section-timeline/desaparicion.png?w=400&webp';
	import detencion from '$lib/assets/images/section-timeline/detencion.png?w=400&webp';
	import expulsion from '$lib/assets/images/section-timeline/expulsion.png?w=400&webp';
	import intercepcion from '$lib/assets/images/section-timeline/intercepcion.png?w=400&webp';
	import muerte from '$lib/assets/images/section-timeline/muerte.png?w=400&webp';
	import repatriacion from '$lib/assets/images/section-timeline/repatriacion.png?w=400&webp';
	import rescates from '$lib/assets/images/section-timeline/rescates.png?w=400&webp';
	import transferencia from '$lib/assets/images/section-timeline/transferencia.png?w=400&webp';
	import { illustrationFor, type Illustration } from '$lib/data/event-illustration';

	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	export let event: any;

	const images: Record<Illustration, string> = {
		desaparicion,
		detencion,
		expulsion,
		intercepcion,
		muerte,
		repatriacion,
		rescates,
		transferencia
	};

	$: illustration = illustrationFor(event?.eventType);
</script>

{#if illustration}
	<img class="p-2 absolute z-0" src={images[illustration]} alt={event.name} loading="lazy" />
{/if}
