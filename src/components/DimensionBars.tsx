import type { Dimension, DimensionScores } from '../domain/types'

const DIMENSION_LABELS: Record<Dimension, string> = {
  pace: '心动节奏',
  distance: '亲密距离',
  expression: '表达浓度',
  novelty: '新鲜偏好',
}

export function DimensionBars({ scores }: { scores: DimensionScores }) {
  return (
    <div className="dimension-bars">
      {(Object.entries(DIMENSION_LABELS) as [Dimension, string][]).map(([dimension, label]) => {
        const value = scores[dimension]
        return (
          <div key={dimension}>
            <div className="dimension-copy">
              <span>{label}</span>
              <strong>{value}</strong>
            </div>
            <div
              className="dimension-track"
              role="progressbar"
              aria-label={label}
              aria-valuemin={-10}
              aria-valuemax={10}
              aria-valuenow={value}
            >
              <span style={{ width: `${(value + 10) * 5}%` }} />
            </div>
          </div>
        )
      })}
    </div>
  )
}
