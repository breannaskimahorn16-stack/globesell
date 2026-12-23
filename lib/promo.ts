export type PromoPlan = {
  id: string
  name: string
  category: 'Go+' | 'GoEXTRA' | 'GoSURF'
  data: string
  validity: string
  originalPrice: number
  price: number
}
