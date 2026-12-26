import { z } from 'zod'
import { i18n } from '@/i18n'

/**
 * Routes every zod validation message through vue-i18n, so form errors are
 * translated automatically without repeating messages per schema/field.
 */
export function installZodI18n() {
  z.config({
    customError: (issue) => {
      const { t } = i18n.global

      if (issue.code === 'invalid_type' && issue.input === undefined) {
        return t('validation.required')
      }
      if (issue.code === 'invalid_format' && issue.format === 'email') {
        return t('validation.email')
      }
      if (issue.code === 'too_small' && issue.origin === 'string') {
        return t('validation.minLength', { min: issue.minimum })
      }

      return undefined
    },
  })
}
