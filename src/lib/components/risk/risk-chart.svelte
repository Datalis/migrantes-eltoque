<script lang="ts">
	import Highcharts from 'highcharts';
	import { onMount } from 'svelte';
	import { classify, type MonthlyIrmc } from '$lib/data/irmc';

	export let series: MonthlyIrmc[] = [];
	export let selectedKey: string | null = null;

	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	let chart: any;
	let container: HTMLDivElement;

	const buildData = (months: MonthlyIrmc[], selected: string | null) =>
		months.map((m) => {
			const isSelected = m.key === selected;
			return {
				y: parseFloat(m.irmc.toFixed(4)),
				name: m.label,
				key: m.key,
				marker: {
					// Highcharts oculta los puntos cuando no caben (móvil); el mes
					// seleccionado se muestra siempre.
					enabled: isSelected || undefined,
					radius: isSelected ? 7 : 3,
					fillColor: m.classification.color,
					lineColor: '#201f25',
					lineWidth: isSelected ? 2 : 1
				}
			};
		});

	// Nombre del nivel a la derecha, fuera del área de la línea, para que los
	// datos no lo tapen.
	const band = (from: number, to: number, color: string, text: string, textColor: string) => ({
		from,
		to,
		color,
		label: { text, align: 'right' as const, textAlign: 'left' as const, x: 8, style: { color: textColor } }
	});

	const plotBands = [
		band(0, 0.25, 'rgba(120,86,255,0.04)', 'Bajo', '#6f68a8'),
		band(0.25, 0.5, 'rgba(245,197,24,0.12)', 'Moderado', '#8a6c00'),
		band(0.5, 0.75, 'rgba(226,59,59,0.10)', 'Alto', '#c0392b'),
		band(0.75, 1, 'rgba(59,91,219,0.12)', 'Extremo', '#3b5bdb')
	];

	onMount(() => {
		chart = Highcharts.chart({
			chart: { renderTo: container, backgroundColor: 'transparent', spacingTop: 16, marginRight: 76 },
			title: { text: '' },
			credits: { enabled: false },
			legend: { enabled: false },
			xAxis: {
				categories: series.map((m) => m.label),
				labels: {
					rotation: -45,
					step: 1,
					style: { fontFamily: 'Inter', fontSize: '11px' },
					// Con muchos meses se muestra solo el año (en enero) para evitar
					// que las etiquetas se amontonen; con pocos meses se muestran todas.
					// eslint-disable-next-line @typescript-eslint/no-explicit-any
					formatter: function (this: any) {
						const [mm, yyyy] = String(this.value).split('/');
						if (series.length <= 18) return this.value;
						return mm === '01' ? yyyy : '';
					}
				}
			},
			yAxis: {
				title: { text: 'IRMC' },
				min: 0,
				max: 1,
				tickInterval: 0.25,
				plotBands
			},
			tooltip: {
				useHTML: true,
				style: { fontFamily: 'Inter' },
				// eslint-disable-next-line @typescript-eslint/no-explicit-any
				formatter: function (this: any) {
					const c = classify(this.y);
					return `<b>${this.point.name}</b><br/>IRMC: <b>${this.y.toFixed(2)}</b><br/>Nivel: <b>${c.label}</b>`;
				}
			},
			plotOptions: {
				series: {
					color: '#7856ff',
					lineWidth: 2,
					states: { hover: { lineWidth: 3 } }
				}
			},
			series: [{ type: 'line', name: 'IRMC', data: buildData(series, selectedKey) }]
		});
	});

	// Re-render de marcadores al cambiar la serie o el mes seleccionado.
	$: if (chart && series) {
		chart.xAxis[0].setCategories(series.map((m) => m.label), false);
		chart.series[0].setData(buildData(series, selectedKey), true);
	}
</script>

<div bind:this={container} class="risk-chart w-full" />

<style>
	.risk-chart {
		height: 360px;
	}
</style>
