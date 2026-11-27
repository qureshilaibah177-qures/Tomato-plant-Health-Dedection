import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { TOMATO_DISEASES } from '../data/diseases'

const CATEGORIES = ['All', 'Fungal', 'Bacterial', 'Viral', 'Pest', 'Healthy']

export default function GuidePage() {
  const [category, setCategory] = useState('All')
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return TOMATO_DISEASES.filter((item) => {
      const matchesCat = category === 'All' || item.category === category
      const matchesText =
        !q ||
        item.displayName.toLowerCase().includes(q) ||
        item.symptoms.toLowerCase().includes(q) ||
        item.care.toLowerCase().includes(q)
      return matchesCat && matchesText
    })
  }, [category, query])

  return (
    <div className="container page">
      <section className="hero hero-left">
        <p className="eyebrow">Condition Reference</p>
        <h1>Ten recognized leaf conditions.</h1>
        <p className="hero-subtitle">
          Browse field symptoms and recommended care steps for every class
          supported by the leaf classifier.
        </p>
      </section>

      <div className="toolbar">
        <div className="segmented-control" role="tablist" aria-label="Filter by category">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={category === cat}
              className={`segment ${category === cat ? 'active' : ''}`}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <label className="search-field">
          <Search size={15} />
          <input
            type="search"
            placeholder="Search conditions or symptoms"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
      </div>

      <div className="reference-grid">
        {filtered.map((item) => (
          <article key={item.className} className="surface reference-card">
            <span className={`category-label cat-${item.category.toLowerCase()}`}>
              {item.category}
            </span>
            <h3>{item.displayName}</h3>
            <div className="reference-block">
              <span className="field-label">Symptoms</span>
              <p>{item.symptoms}</p>
            </div>
            <div className="reference-block">
              <span className="field-label">Care</span>
              <p>{item.care}</p>
            </div>
          </article>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="surface empty-search">
          <p>No conditions matched "{query}".</p>
        </div>
      )}
    </div>
  )
}
