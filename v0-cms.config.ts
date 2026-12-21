import { z } from 'zod'
import { defineCollection, defineConfig } from 'v0-cms/config'

export default defineConfig({
  collections: {
    promos: defineCollection({
      label: 'Data promos',
      titleField: 'name',
      body: false,
      schema: z.object({
        name: z.string().min(1),
        category: z.enum(['Go+', 'GoEXTRA', 'GoSURF']),
        data: z.string().min(1),
        validity: z.string().min(1),
        originalPrice: z.number().positive(),
        price: z.number().positive(),
      }),
    }),
  },
})
