<script lang="ts">
  import gsap from 'gsap';
	import TimelineImage from './timeline-image.svelte';

	export let events: any[];

	const months = [
		'Enero',
		'Febrero',
		'Marzo',
		'Abril',
		'Mayo',
		'Junio',
		'Julio',
		'Agosto',
		'Septiembre',
		'Octubre',
		'Noviembre',
		'Diciembre'
	];

  export const update = (id: number) => {
    const selector = `#event-${id}`;
    const element = document.querySelector(selector);
    //@ts-ignore
    const offset = document.querySelector('#event-container')?.clientWidth - element?.clientWidth;
  
    //@ts-ignore
    gsap.to('#event-container', { duration: 1, scrollTo: { x: element, offsetX: offset / 2 } });
  }

</script>

<div id="event-container" class="flex">
	{#each events as event}
		<div class="event-info w-screen h-screen shrink-0 event-{event.id}">
			<TimelineImage {event} />
			<div class="px-8 mt-40 md:mt-24 relative z-10">
				<h3 class="uppercase font-bold mb-4">
					{months[event.date.getMonth()]}
					{event.date.getFullYear()} / {event.eventType}
				</h3>
				<p class="">{event.description}</p>
				{#if event.source}
					<p class="mt-4">
						<span class="font-bold uppercase">Fuente:</span>
						<a
							class="underline underline-offset-2"
							href={event.links}
							target="_blank"
							rel="noreferrer">{event.source}</a
						>
					</p>
				{/if}
			</div>
		</div>
	{/each}
</div>
