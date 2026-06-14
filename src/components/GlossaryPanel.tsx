import { Card, CardHeader } from './ui/Card'

const terms = [
  {
    term: 'Cashflow',
    definition:
      'Money coming in versus money going out over time. Positive cashflow means you have money left each month.',
  },
  {
    term: 'Net cash',
    definition:
      'Monthly income minus all expenses and TSP contributions — what is left or short each month.',
  },
  {
    term: 'Net worth',
    definition:
      'Projected total wealth from accumulated savings, TSP, and investment growth minus deficits.',
  },
  {
    term: 'Investment growth',
    definition:
      'Annual return assumed on positive savings (8% in this simulator). Illustrative, not a guarantee.',
  },
  {
    term: 'Lifetime income',
    definition: 'Total income earned across all ages in the current timeline view.',
  },
  {
    term: 'Lifetime expenses',
    definition:
      'Total spending including base costs, life choice costs, and TSP across the view.',
  },
  {
    term: 'Scenario',
    definition:
      'A saved snapshot of career path, assumptions, and life choices. Compare scenarios to test paths.',
  },
]

export function GlossaryPanel() {
  return (
    <Card>
      <CardHeader title="Glossary" description="Plain-language definitions for key terms" />
      <dl className="space-y-4">
        {terms.map(({ term, definition }) => (
          <div key={term} className="border-b pb-4 last:border-0 last:pb-0" style={{ borderColor: '#f4f4f4' }}>
            <dt className="text-sm font-semibold text-gray-900">{term}</dt>
            <dd className="mt-1 text-sm leading-relaxed" style={{ color: 'var(--color-muted)' }}>
              {definition}
            </dd>
          </div>
        ))}
      </dl>
    </Card>
  )
}
