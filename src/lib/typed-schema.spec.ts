import { afterEach, beforeAll, describe, expect, it } from 'vitest'
import { z } from 'zod'
import { setLocale } from '@/i18n'
import { toTypedSchema } from './typed-schema'
import { installZodI18n } from './zod-i18n'

const schema = z
  .object({
    email: z.string().min(1).email(),
    password: z.string().min(8),
    password_confirmation: z.string().min(1),
  })
  .refine((data) => data.password === data.password_confirmation, {
    message: 'Passwords differ',
    path: ['password_confirmation'],
  })

type Input = z.input<typeof schema>

const valid: Input = {
  email: 'user@example.com',
  password: '12345678',
  password_confirmation: '12345678',
}

const typed = toTypedSchema(schema)

describe('toTypedSchema', () => {
  it('returns the value and no errors when valid', async () => {
    expect(await typed.parse(valid)).toEqual({ value: valid, errors: [] })
  })

  it('groups multiple errors of the same field together', async () => {
    const result = await typed.parse({ ...valid, email: '' })

    expect(result.errors).toEqual([{ path: 'email', errors: expect.any(Array) }])
    expect(result.errors[0]?.errors).toHaveLength(2)
  })

  it('places a refine error on the field given in its path', async () => {
    const result = await typed.parse({ ...valid, password_confirmation: '87654321' })

    expect(result.errors).toEqual([{ path: 'password_confirmation', errors: ['Passwords differ'] }])
  })
})

describe('installZodI18n', () => {
  beforeAll(() => {
    installZodI18n()
  })

  afterEach(() => {
    setLocale('en')
  })

  it.each([
    {
      locale: 'en' as const,
      required: 'This field is required.',
      email: 'Enter a valid email address.',
      minLength: 'Must be at least 8 characters.',
    },
    {
      locale: 'pt' as const,
      required: 'Este campo é obrigatório.',
      email: 'Informe um e-mail válido.',
      minLength: 'Deve ter no mínimo 8 caracteres.',
    },
  ])('translates validation messages to $locale', async (texts) => {
    setLocale(texts.locale)

    const missing = await typed.parse({} as Input)
    const invalidEmail = await typed.parse({ ...valid, email: 'not-an-email' })
    const shortPassword = await typed.parse({
      ...valid,
      password: '123',
      password_confirmation: '123',
    })

    expect(missing.errors.find((e) => e.path === 'email')?.errors).toEqual([texts.required])
    expect(invalidEmail.errors).toEqual([{ path: 'email', errors: [texts.email] }])
    expect(shortPassword.errors).toEqual([{ path: 'password', errors: [texts.minLength] }])
  })
})
