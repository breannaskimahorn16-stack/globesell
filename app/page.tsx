import { Storefront, type PromoPlan } from '@/components/storefront'
import { cms } from '@/lib/cms'

const categoryOrder: Record<PromoPlan['category'], number> = {
  'Go+': 0,
  GoEXTRA: 1,
  GoSURF: 2,
}

export default async function Page() {
  const entries = await cms.getEntries('promos')
  const plans: PromoPlan[] = entries
    .map((entry) => ({
      id: entry.slug,
      name: entry.data.name,
      category: entry.data.category,
      data: entry.data.data,
      validity: entry.data.validity,
      originalPrice: entry.data.originalPrice,
      price: entry.data.price,
    }))
    .sort((a, b) => categoryOrder[a.category] - categoryOrder[b.category] || a.originalPrice - b.originalPrice)

  return <Storefront plans={plans} />
}
