export function buildUsageQuery({ service, from, to, search }) {
  const params = new URLSearchParams();
  if (service && service !== 'all') params.set('service', service);
  if (from) params.set('from', from);
  if (to) params.set('to', to);
  const trimmedSearch = search.trim();
  if (trimmedSearch) params.set('q', trimmedSearch);
  return params;
}

export async function fetchUsage(filters, { signal } = {}) {
  const params = buildUsageQuery(filters);
  const query = params.toString();
  const url = query ? `/api/usage?${query}` : '/api/usage';
  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error('Could not load usage data');
  }
  return response.json();
}
