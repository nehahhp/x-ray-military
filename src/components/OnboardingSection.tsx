const steps = [
  {
    step: 1,
    title: 'Choose career & assumptions',
    description:
      'Pick enlisted or officer, set income and base expenses, and adjust TSP and BAH placeholders.',
  },
  {
    step: 2,
    title: 'Add life choices',
    description:
      'Drag college, housing, car, marriage, and other events onto the timeline. Pick costs and spouse income.',
  },
  {
    step: 3,
    title: 'Review financial impact',
    description:
      'Read the X-Ray, risk score, and recommendations. Watch cashflow and net worth for warning signs.',
  },
  {
    step: 4,
    title: 'Save & compare scenarios',
    description:
      'Save different paths and compare them side-by-side to see which plan is healthier long-term.',
  },
]

export function OnboardingSection() {
  return (
    <div className="card">
      <h2 className="card-title">Getting started</h2>
      <p className="card-desc mb-4">Four steps to explore your financial life path</p>
      <div className="step-grid">
        {steps.map(({ step, title, description }) => (
          <div key={step} className="step-card">
            <span className="step-num">{step}</span>
            <h3 className="mt-3 text-sm font-semibold text-gray-900">{title}</h3>
            <p className="mt-1.5 text-xs leading-relaxed" style={{ color: 'var(--color-muted)' }}>
              {description}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}
