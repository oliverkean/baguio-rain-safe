import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { RiskLevel, WeatherPoint } from '../../domain/types'
import { riskClass } from '../ui/status'

type ForecastChartProps = {
  forecast: WeatherPoint[]
  weatherRisk: RiskLevel
}

export function ForecastChart({ forecast, weatherRisk }: ForecastChartProps) {
  return (
    <article className="panel chart-panel">
      <div className="section-heading">
        <div>
          <h2>Next hours rain forecast</h2>
          <p>Hourly rain amount with precipitation probability.</p>
        </div>
        <span className={riskClass(weatherRisk)}>{weatherRisk}</span>
      </div>
      <div className="chart-frame" aria-label="Rain forecast chart">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={forecast} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
            <defs>
              <linearGradient id="rainFill" x1="0" x2="0" y1="0" y2="1">
                <stop offset="5%" stopColor="#1f7a8c" stopOpacity={0.32} />
                <stop offset="95%" stopColor="#1f7a8c" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#d8e2e2" strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="time" tickLine={false} axisLine={false} tick={{ fill: '#60706d', fontSize: 12 }} />
            <YAxis tickLine={false} axisLine={false} tick={{ fill: '#60706d', fontSize: 12 }} />
            <Tooltip
              contentStyle={{
                borderRadius: 8,
                border: '1px solid #cad8d7',
                boxShadow: '0 12px 30px rgba(29, 47, 48, 0.12)',
              }}
            />
            <Area type="monotone" dataKey="rainMm" stroke="#1f7a8c" strokeWidth={3} fill="url(#rainFill)" name="Rain mm" />
            <Area type="monotone" dataKey="probability" stroke="#d18b1f" strokeWidth={2} fill="transparent" name="Rain chance %" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </article>
  )
}
