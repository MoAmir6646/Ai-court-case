import { useEffect, useState } from 'react'
import { Search } from 'lucide-react'
import { lawyerService } from '../services/lawyerService'
import LawyerCard from '../components/LawyerCard'

const SPECIALIZATIONS = ['criminal', 'civil', 'family', 'corporate', 'property', 'tax', 'labor', 'cyber']

export default function LawyerList() {
  const [lawyers, setLawyers] = useState([])
  const [filters, setFilters] = useState({ specialization: '', city: '' })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    lawyerService.getAll(filters)
      .then(res => setLawyers(res.data.data.lawyers))
      .finally(() => setLoading(false))
  }, [filters])

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <h1 className="font-display text-3xl mb-2">Find your advocate</h1>
      <p className="text-[var(--color-slate)] mb-8">Bar Council verified lawyers, matched to your case type.</p>

      <div className="flex flex-wrap gap-3 mb-8">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-slate-light)]" />
          <input placeholder="Search by city" className="input-field !pl-9"
            value={filters.city} onChange={(e) => setFilters({ ...filters, city: e.target.value })} />
        </div>
        <select className="input-field !w-auto capitalize" value={filters.specialization}
          onChange={(e) => setFilters({ ...filters, specialization: e.target.value })}>
          <option value="">All specializations</option>
          {SPECIALIZATIONS.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {loading ? (
        <p className="text-var(--color-slate)">Loading advocates…</p>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {lawyers.map((l) => <LawyerCard key={l._id} lawyer={l} />)}
        </div>
      )}
    </div>
  )
}