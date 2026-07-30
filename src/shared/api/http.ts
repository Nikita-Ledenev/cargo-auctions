import type { z } from 'zod'
import {
  problemDetailSchema,
  validationProblemSchema,
  type ProblemDetail,
  type ValidationError,
} from './contracts'

export class ApiError extends Error {
  readonly status: number
  readonly problem: ProblemDetail | null
  readonly fieldErrors: ValidationError[]

  constructor(status: number, problem: ProblemDetail | null, fieldErrors: ValidationError[] = []) {
    super(problem?.message ?? `Запрос завершился ошибкой (${status})`)
    this.name = 'ApiError'
    this.status = status
    this.problem = problem
    this.fieldErrors = fieldErrors
  }
}

interface RequestOptions<T> {
  method?: 'GET' | 'POST'
  body?: unknown
  schema: z.ZodType<T>
  signal?: AbortSignal
}

export async function apiRequest<T>(
  path: string,
  { method = 'GET', body, schema, signal }: RequestOptions<T>,
): Promise<T> {
  const response = await fetch(path, {
    method,
    signal,
    headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })

  if (!response.ok) {
    const payload = await response.json().catch(() => null)
    const validation = validationProblemSchema.safeParse(payload)
    if (validation.success) {
      throw new ApiError(response.status, validation.data, validation.data.errors)
    }
    const problem = problemDetailSchema.safeParse(payload)
    throw new ApiError(response.status, problem.success ? problem.data : null)
  }

  return schema.parse(await response.json())
}
