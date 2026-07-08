import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronDown, MapPin, Search } from 'lucide-react'
import { DISCIPLINES } from '@/lib/constants'
import { Button } from '@/components/ui/Button'

export function SearchBar() {
  const navigate = useNavigate()
  const [keyword, setKeyword] = useState('')
  const [location, setLocation] = useState('')
  const [category, setCategory] = useState('')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const params = new URLSearchParams()
    if (keyword) params.set('q', keyword)
    if (location) params.set('location', location)
    if (category) params.set('discipline', category)
    navigate(`/jobs?${params.toString()}`)
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="grid gap-3 rounded-2xl bg-white p-3 shadow-panel sm:grid-cols-2 lg:grid-cols-[2fr_1.4fr_1.4fr_auto] lg:gap-2"
    >
      <div className="flex items-center gap-2 rounded-xl border border-midnight/10 px-3.5 py-3 focus-within:border-luster focus-within:ring-2 focus-within:ring-luster/20">
        <Search size={18} className="shrink-0 text-midnight/40" aria-hidden="true" />
        <label htmlFor="search-keyword" className="sr-only">
          Role or keyword
        </label>
        <input
          id="search-keyword"
          type="text"
          placeholder="Role or keyword"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          className="w-full border-none bg-transparent p-0 text-sm text-midnight-dark placeholder:text-midnight/40 focus:outline-none focus:ring-0"
        />
      </div>

      <div className="flex items-center gap-2 rounded-xl border border-midnight/10 px-3.5 py-3 focus-within:border-luster focus-within:ring-2 focus-within:ring-luster/20">
        <MapPin size={18} className="shrink-0 text-midnight/40" aria-hidden="true" />
        <label htmlFor="search-location" className="sr-only">
          Location
        </label>
        <input
          id="search-location"
          type="text"
          placeholder="Location"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className="w-full border-none bg-transparent p-0 text-sm text-midnight-dark placeholder:text-midnight/40 focus:outline-none focus:ring-0"
        />
      </div>

      <div className="relative rounded-xl border border-midnight/10 px-3.5 py-3 focus-within:border-luster focus-within:ring-2 focus-within:ring-luster/20">
        <label htmlFor="search-category" className="sr-only">
          Category
        </label>
        <select
          id="search-category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full appearance-none border-none bg-transparent p-0 pr-6 text-sm text-midnight-dark focus:outline-none focus:ring-0"
        >
          <option value="">All categories</option>
          {DISCIPLINES.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
        <ChevronDown size={16} className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-midnight/40" aria-hidden="true" />
      </div>

      <Button type="submit" variant="primary" size="lg" icon={<Search size={16} aria-hidden="true" />}>
        Search
      </Button>
    </form>
  )
}
