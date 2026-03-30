export type InventoryItem = {
  id: string
  name: string
  category: string
  price: number
}

export type SearchParams = {
  q?: string
  category?: string
  minPrice?: number
  maxPrice?: number
}

const baseUrl =
  import.meta.env.VITE_API_URL?.replace(/\/$/, '') ?? 'http://localhost:3000'

export function buildSearchUrl(params: SearchParams): string {
  const sp = new URLSearchParams()
  const q = params.q?.trim()
  if (q) sp.set('q', q)
  const category = params.category?.trim()
  if (category) sp.set('category', category)
  if (params.minPrice !== undefined) {
    sp.set('minPrice', String(params.minPrice))
  }
  if (params.maxPrice !== undefined) {
    sp.set('maxPrice', String(params.maxPrice))
  }
  const query = sp.toString()
  return query ? `${baseUrl}/search?${query}` : `${baseUrl}/search`
}

export async function searchInventory(
  params: SearchParams,
): Promise<{ results: InventoryItem[] }> {
  const url = buildSearchUrl(params)
  const res = await fetch(url)
  const data: unknown = await res.json().catch(() => ({}))
  if (!res.ok) {
    const err =
      typeof data === 'object' &&
      data !== null &&
      'error' in data &&
      typeof (data as { error: unknown }).error === 'string'
        ? (data as { error: string }).error
        : `Request failed (${res.status})`
    throw new Error(err)
  }
  if (
    typeof data === 'object' &&
    data !== null &&
    'results' in data &&
    Array.isArray((data as { results: unknown }).results)
  ) {
    return data as { results: InventoryItem[] }
  }
  throw new Error('Invalid response shape')
}
