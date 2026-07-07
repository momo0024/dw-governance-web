<script setup>
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { BarChart, LineChart, PieChart } from 'echarts/charts'
import { GridComponent, TooltipComponent, LegendComponent } from 'echarts/components'
import VChart from 'vue-echarts'

use([CanvasRenderer, BarChart, LineChart, PieChart, GridComponent, TooltipComponent, LegendComponent])

const props = defineProps({
  chart: { type: Object, required: true }
})

const option = computed(() => {
  const { type, xField, yField, data } = props.chart
  const chartType = ['bar', 'line', 'pie'].includes(type) ? type : 'bar'

  if (chartType === 'pie') {
    return {
      tooltip: { trigger: 'item' },
      legend: { bottom: 0, textStyle: { fontSize: 11 } },
      series: [{
        type: 'pie',
        radius: ['35%', '65%'],
        data: data.map(d => ({ name: String(d[xField]), value: Number(d[yField]) || 0 })),
        label: { fontSize: 11 }
      }]
    }
  }

  return {
    tooltip: { trigger: 'axis' },
    grid: { left: 40, right: 20, top: 24, bottom: 32 },
    xAxis: {
      type: 'category',
      data: data.map(d => String(d[xField])),
      axisLabel: { fontSize: 11, color: '#64748b' }
    },
    yAxis: {
      type: 'value',
      axisLabel: { fontSize: 11, color: '#64748b' }
    },
    series: [{
      type: chartType,
      data: data.map(d => Number(d[yField]) || 0),
      itemStyle: { color: '#1677ff' },
      smooth: chartType === 'line'
    }]
  }
})
</script>

<template>
  <div class="result-chart">
    <VChart :option="option" autoresize class="chart-canvas" />
  </div>
</template>

<style scoped>
.result-chart {
  margin: 10px 0;
  padding: 12px;
  border: 1px solid var(--border-light);
  border-radius: var(--radius-md);
  background: #fff;
}

.chart-canvas {
  width: 100%;
  height: 280px;
}
</style>
