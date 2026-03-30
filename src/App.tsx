import { useState } from 'react'
import { searchInventory, type InventoryItem } from './api'
import './App.css'

const CATEGORIES = [
  'Fasteners',
  'Pumps',
  'Conveyors',
  'Bearings',
  'Raw Materials',
  'Safety',
  'Hydraulics',
] as const

function parseOptionalPrice(value: string): number | undefined {
  const t = value.trim()
  if (t === '') return undefined
  const n = Number(t)
  return Number.isFinite(n) ? n : undefined
}

function App() {
  const [q, setQ] = useState('')
  const [category, setCategory] = useState('')
  const [minPriceStr, setMinPriceStr] = useState('')
  const [maxPriceStr, setMaxPriceStr] = useState('')

  const [results, setResults] = useState<InventoryItem[] | null>(null)
  const [loading, setLoading] = useState(false)
  const [clientError, setClientError] = useState<string | null>(null)
  const [apiError, setApiError] = useState<string | null>(null)

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    setClientError(null)
    setApiError(null)

    const minPrice = parseOptionalPrice(minPriceStr)
    const maxPrice = parseOptionalPrice(maxPriceStr)

    if (
      minPrice !== undefined &&
      maxPrice !== undefined &&
      minPrice > maxPrice
    ) {
      setClientError('Minimum price cannot be greater than maximum price.')
      return
    }

    setLoading(true)
    try {
      const { results: next } = await searchInventory({
        q: q.trim() || undefined,
        category: category || undefined,
        minPrice,
        maxPrice,
      })
      setResults(next)
    } catch (err) {
      setResults(null)
      setApiError(err instanceof Error ? err.message : 'Search failed')
    } finally {
      setLoading(false)
    }
  }

  const showNoResults =
    results !== null && results.length === 0 && !loading && !apiError

  return (
    <div className="app">
      <header className="app-header">
        <h1>Zeerostock</h1>
        <p className="tagline">Search surplus inventory across suppliers</p>
      </header>

      <form className="search-form" onSubmit={handleSearch}>
        <div className="field">
          <label htmlFor="q">Product name</label>
          <input
            id="q"
            type="search"
            placeholder="Partial match, case-insensitive"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            autoComplete="off"
          />
        </div>

        <div className="field">
          <label htmlFor="category">Category</label>
          <select
            id="category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="field-row">
          <div className="field">
            <label htmlFor="minPrice">Min price</label>
            <input
              id="minPrice"
              type="number"
              inputMode="decimal"
              min={0}
              step="0.01"
              placeholder="Any"
              value={minPriceStr}
              onChange={(e) => setMinPriceStr(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="maxPrice">Max price</label>
            <input
              id="maxPrice"
              type="number"
              inputMode="decimal"
              min={0}
              step="0.01"
              placeholder="Any"
              value={maxPriceStr}
              onChange={(e) => setMaxPriceStr(e.target.value)}
            />
          </div>
        </div>

        {(clientError || apiError) && (
          <p className="error" role="alert">
            {clientError ?? apiError}
          </p>
        )}

        <button type="submit" className="submit" disabled={loading}>
          {loading ? 'Searching…' : 'Search'}
        </button>
      </form>

      <section className="results" aria-live="polite">
        {results === null && !loading && (
          <p className="hint">Run a search to see inventory.</p>
        )}

        {loading && <p className="loading">Loading results…</p>}

        {showNoResults && (
          <p className="empty">No results found</p>
        )}

        {results !== null && results.length > 0 && (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th scope="col">ID</th>
                  <th scope="col">Name</th>
                  <th scope="col">Category</th>
                  <th scope="col" className="numeric">
                    Price
                  </th>
                </tr>
              </thead>
              <tbody>
                {results.map((row) => (
                  <tr key={row.id}>
                    <td>{row.id}</td>
                    <td>{row.name}</td>
                    <td>{row.category}</td>
                    <td className="numeric">
                      {row.price.toLocaleString(undefined, {
                        style: 'currency',
                        currency: 'USD',
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}

export default App
