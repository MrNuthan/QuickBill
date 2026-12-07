import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  ChartOptions,
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import { useApp } from '../../context/AppContext';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface LineChartProps {
  labels: string[];
  datasets: {
    label: string;
    data: number[];
    color?: string;
    fill?: boolean;
  }[];
  height?: number;
  currencyPrefix?: boolean;
  xAxisLabel?: string;
  yAxisLabel?: string;
}

export const RevenueLineChart: React.FC<LineChartProps> = ({
  labels,
  datasets,
  height = 230,
  currencyPrefix = true,
  xAxisLabel,
  yAxisLabel,
}) => {
  const { theme } = useApp();
  const isDark = theme === 'dark';

  const data = {
    labels,
    datasets: datasets.map((ds, idx) => {
      const color = ds.color || (idx === 0 ? (isDark ? '#D86485' : '#7A1C35') : '#64748B');
      return {
        label: ds.label,
        data: ds.data,
        borderColor: color,
        backgroundColor: ds.fill !== false ? `${color}1C` : 'transparent',
        borderWidth: 2,
        pointRadius: 3,
        pointHoverRadius: 5.5,
        pointBackgroundColor: color,
        pointBorderColor: isDark ? '#161519' : '#FFFFFF',
        pointBorderWidth: 1.5,
        tension: 0.3,
        fill: ds.fill !== false,
      };
    }),
  };

  const options: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index',
      intersect: false,
    },
    plugins: {
      legend: {
        display: datasets.length > 1,
        position: 'top',
        align: 'end',
        labels: {
          color: isDark ? '#C5BFC8' : '#57525A',
          boxWidth: 8,
          usePointStyle: true,
          font: { size: 11, family: 'Public Sans, sans-serif' },
        },
      },
      tooltip: {
        backgroundColor: '#141216',
        titleColor: '#FFFFFF',
        bodyColor: '#F4F2F0',
        borderColor: 'rgba(255,255,255,0.1)',
        borderWidth: 1,
        padding: 10,
        cornerRadius: 6,
        displayColors: true,
        callbacks: {
          label: (ctx) => {
            const val = Number(ctx.parsed.y || 0);
            return ` ${ctx.dataset.label}: ${currencyPrefix ? '₹' : ''}${val.toLocaleString('en-IN')}`;
          },
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        border: { display: false },
        title: xAxisLabel
          ? {
              display: true,
              text: xAxisLabel,
              color: isDark ? '#9E97A1' : '#635D65',
              font: { size: 10, weight: 500, family: 'Public Sans, sans-serif' },
              padding: { top: 4 },
            }
          : undefined,
        ticks: {
          color: isDark ? '#9E97A1' : '#635D65',
          font: { size: 10 },
          maxRotation: 0,
          autoSkip: true,
          maxTicksLimit: 8,
        },
      },
      y: {
        border: { display: false },
        grid: { color: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(24,22,26,0.06)' },
        title: yAxisLabel
          ? {
              display: true,
              text: yAxisLabel,
              color: isDark ? '#9E97A1' : '#635D65',
              font: { size: 10, weight: 500, family: 'Public Sans, sans-serif' },
            }
          : undefined,
        ticks: {
          color: isDark ? '#9E97A1' : '#635D65',
          font: { size: 10, family: 'JetBrains Mono, monospace' },
          maxTicksLimit: 5,
          callback: (val) => {
            const num = Number(val);
            if (num >= 100000) return `${currencyPrefix ? '₹' : ''}${(num / 100000).toFixed(1)}L`;
            if (num >= 1000) return `${currencyPrefix ? '₹' : ''}${Math.round(num / 1000)}k`;
            return `${currencyPrefix ? '₹' : ''}${num}`;
          },
        },
      },
    },
  };

  return (
    <div style={{ height }} className="relative w-full min-w-0 overflow-hidden">
      <Line data={data} options={options} />
    </div>
  );
};

interface BarChartProps {
  labels: string[];
  datasets: {
    label: string;
    data: number[];
    color?: string;
  }[];
  height?: number;
  currencyPrefix?: boolean;
}

export const MetricBarChart: React.FC<BarChartProps> = ({
  labels,
  datasets,
  height = 230,
  currencyPrefix = true,
}) => {
  const { theme } = useApp();
  const isDark = theme === 'dark';

  const palette = isDark
    ? ['#C43B5E', '#D97706', '#0D9488', '#6366F1']
    : ['#7A1C35', '#B45309', '#0F766E', '#475569'];

  const data = {
    labels,
    datasets: datasets.map((ds, idx) => ({
      label: ds.label,
      data: ds.data,
      backgroundColor: ds.color || palette[idx % palette.length],
      borderRadius: 5,
      maxBarThickness: 32,
    })),
  };

  const options: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: datasets.length > 1,
        position: 'top',
        align: 'end',
        labels: {
          color: isDark ? '#C5B8BD' : '#574A4F',
          boxWidth: 8,
          font: { size: 11 },
        },
      },
      tooltip: {
        backgroundColor: isDark ? '#211C23' : '#1C1719',
        padding: 10,
        cornerRadius: 8,
        callbacks: {
          label: (ctx) => {
            const val = Number(ctx.parsed.y || 0);
            return ` ${ctx.dataset.label}: ${currencyPrefix ? '₹' : ''}${val.toLocaleString('en-IN')}`;
          },
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: isDark ? '#A5989E' : '#5F5257', font: { size: 10 }, maxRotation: 0 },
      },
      y: {
        grid: { color: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)' },
        ticks: {
          color: isDark ? '#A5989E' : '#5F5257',
          font: { size: 10, family: 'JetBrains Mono, monospace' },
          maxTicksLimit: 5,
          callback: (val) => {
            const num = Number(val);
            if (num >= 1000) return `${currencyPrefix ? '₹' : ''}${Math.round(num / 1000)}k`;
            return `${currencyPrefix ? '₹' : ''}${num}`;
          },
        },
      },
    },
  };

  return (
    <div style={{ height }} className="relative w-full min-w-0 overflow-hidden">
      <Bar data={data} options={options} />
    </div>
  );
};

interface DoughnutChartProps {
  labels: string[];
  values: number[];
  colors?: string[];
  height?: number;
  currencyPrefix?: boolean;
  centerValue?: string;
  centerLabel?: string;
  hideLegend?: boolean;
}

export const BreakdownDoughnutChart: React.FC<DoughnutChartProps> = ({
  labels,
  values,
  colors,
  height = 200,
  currencyPrefix = true,
  centerValue,
  centerLabel,
  hideLegend = false,
}) => {
  const { theme } = useApp();
  const isDark = theme === 'dark';

  const defaultColors = isDark
    ? ['#C43B5E', '#D97706', '#0D9488', '#64748B', '#8B5CF6']
    : ['#7A1C35', '#B45309', '#0F766E', '#475569', '#6D28D9'];

  const data = {
    labels,
    datasets: [
      {
        data: values,
        backgroundColor: colors || defaultColors.slice(0, labels.length),
        borderColor: isDark ? '#171519' : '#FFFFFF',
        borderWidth: 2,
        hoverOffset: 4,
      },
    ],
  };

  const options: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '70%',
    plugins: {
      legend: {
        display: !hideLegend,
        position: 'bottom',
        labels: {
          color: isDark ? '#C5B8BD' : '#574A4F',
          boxWidth: 8,
          padding: 12,
          font: { size: 11 },
        },
      },
      tooltip: {
        backgroundColor: isDark ? '#211C23' : '#1C1719',
        padding: 10,
        cornerRadius: 8,
        callbacks: {
          label: (ctx) => {
            const val = Number(ctx.parsed || 0);
            return ` ${ctx.label}: ${currencyPrefix ? '₹' : ''}${val.toLocaleString('en-IN')}`;
          },
        },
      },
    },
  };

  return (
    <div style={{ height }} className="relative w-full min-w-0 overflow-hidden">
      <Doughnut data={data} options={options} />
      {centerValue && (
        <div
          className={`pointer-events-none absolute inset-0 flex flex-col items-center justify-center ${
            hideLegend ? '' : 'pb-7'
          }`}
        >
          <span className="text-xl font-bold font-mono tabular-nums text-[#1C1719] dark:text-[#F5EFF1] leading-none">
            {centerValue}
          </span>
          {centerLabel && (
            <span className="text-[10px] font-medium text-[#63555A] dark:text-[#A5989E] mt-1">
              {centerLabel}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
