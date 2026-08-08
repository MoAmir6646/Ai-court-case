
import { useEffect, useState } from 'react'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import { lawyerService } from '../services/lawyerService'
import LawyerCard from '../components/LawyerCard'
import './LawyerList.css'

const SPECIALIZATIONS = ['criminal', 'civil', 'family', 'corporate', 'property', 'tax', 'labor', 'cyber']

const SORT_OPTIONS = [
  { value: '', label: 'Most relevant' },
  { value: 'rating', label: 'Highest rated' },
  { value: 'experience', label: 'Most experienced' },
  { value: 'fee', label: 'Lowest fee' },
]

const DEFAULT_FILTERS = {
  city: '',
  specialization: '',
  minRating: '',
  maxFee: '',
  sort: '',
}

export default function LawyerList() {
  const [lawyers, setLawyers] = useState([])
  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const [loading, setLoading] = useState(true)
  const [showMoreFilters, setShowMoreFilters] = useState(false)

  useEffect(() => {
    setLoading(true)
    // strip empty values so we don't send useless query params
    const params = Object.fromEntries(
      Object.entries(filters).filter(([, v]) => v !== '')
    )
    lawyerService.getAll(params)
      .then(res => setLawyers(res.data.data.lawyers))
      .finally(() => setLoading(false))
  }, [filters])

  const updateFilter = (key, value) => setFilters((prev) => ({ ...prev, [key]: value }))

  const clearFilters = () => setFilters(DEFAULT_FILTERS)

  const activeFilterCount = Object.values(filters).filter((v) => v !== '').length

  return (
    <div className="lawyer-list">
      <h1 className="lawyer-list__title">Find your advocate</h1>
      <p className="lawyer-list__subtitle">Bar Council verified lawyers, matched to your case type.</p>

      <div className="lawyer-list__filter-bar">
        <div className="lawyer-list__search-wrap">
          <Search size={16} className="lawyer-list__search-icon" />
          <input
            placeholder="Search by city"
            className="lawyer-list__search-input"
            value={filters.city}
            onChange={(e) => updateFilter('city', e.target.value)}
          />
        </div>

        <select
          className="lawyer-list__select"
          value={filters.specialization}
          onChange={(e) => updateFilter('specialization', e.target.value)}
        >
          <option value="">All specializations</option>
          {SPECIALIZATIONS.map(s => <option key={s} value={s}>{s}</option>)}
        </select>

        <select
          className="lawyer-list__select"
          value={filters.sort}
          onChange={(e) => updateFilter('sort', e.target.value)}
        >
          {SORT_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
        </select>

        <button
          onClick={() => setShowMoreFilters((v) => !v)}
          className="lawyer-list__filters-btn"
        >
          <SlidersHorizontal size={14} />
          Filters {activeFilterCount > 0 && `(${activeFilterCount})`}
        </button>

        {activeFilterCount > 0 && (
          <button
            onClick={clearFilters}
            className="lawyer-list__clear-btn"
          >
            <X size={14} /> Clear
          </button>
        )}
      </div>

      {showMoreFilters && (
        <div className="lawyer-list__advanced-filters">
          <div className="lawyer-list__field">
            <label className="lawyer-list__label">Minimum rating</label>
            <select
              className="lawyer-list__select lawyer-list__select--full"
              value={filters.minRating}
              onChange={(e) => updateFilter('minRating', e.target.value)}
            >
              <option value="">Any rating</option>
              <option value="4.5">4.5+ stars</option>
              <option value="4">4+ stars</option>
              <option value="3">3+ stars</option>
              <option value="2">2+ stars</option>
            </select>
          </div>

          <div className="lawyer-list__field">
            <label className="lawyer-list__label">Max consultation fee</label>
            <input
              type="number"
              placeholder="e.g. 1000"
              className="lawyer-list__number-input"
              value={filters.maxFee}
              onChange={(e) => updateFilter('maxFee', e.target.value)}
              min={0}
            />
          </div>
        </div>
      )}

      {loading ? (
        <p className="lawyer-list__loading">Loading advocates…</p>
      ) : lawyers.length === 0 ? (
        <div className="lawyer-list__empty">
          <Search size={32} className="lawyer-list__empty-icon" />
          <h3 className="lawyer-list__empty-title">No advocates found</h3>
          <p className="lawyer-list__empty-desc">Try adjusting your filters.</p>
          {activeFilterCount > 0 && (
            <button onClick={clearFilters} className="lawyer-list__empty-clear-btn">Clear filters</button>
          )}
        </div>
      ) : (
        <>
          <p className="lawyer-list__count">
            {lawyers.length} advocate{lawyers.length !== 1 ? 's' : ''} found
          </p>
          <div className="lawyer-list__grid">
            {lawyers.map((l) => <LawyerCard key={l._id} lawyer={l} />)}
          </div>
        </>
      )}
    </div>
  )
}