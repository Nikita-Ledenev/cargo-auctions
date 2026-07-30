import { z } from 'zod'

export const loadingTypesSchema = z.object({
  side: z.boolean(),
  top: z.boolean(),
  rear: z.boolean(),
  full: z.boolean(),
})
export type LoadingTypes = z.infer<typeof loadingTypesSchema>

export const docsSchema = z.object({
  tir: z.boolean(),
  cmr: z.boolean(),
  t1: z.boolean(),
  med: z.boolean(),
})
export type Docs = z.infer<typeof docsSchema>

export const carRequirementsSchema = z.object({
  type: z.string(),
  weight: z.number().nullable(),
  volume: z.number().nullable(),
  width: z.number().nullable(),
  length: z.number().nullable(),
  height: z.number().nullable(),
})
export type CarRequirements = z.infer<typeof carRequirementsSchema>

export const contactSchema = z.object({
  name: z.string().nullable(),
  phone: z.string().nullable(),
  work_phone: z.string().nullable(),
  uid: z.string().nullable(),
  email: z.string().nullable(),
})
export type Contact = z.infer<typeof contactSchema>
