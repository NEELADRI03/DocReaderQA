import { useRef, useState, type FormEvent } from 'react'

import { ApiError } from './api'
import type { FieldErrors } from './validation'

// Field errors and a form-level error for one form, shared by the login and register screens
export function useFormErrors() {
  const formRef = useRef<HTMLFormElement>(null)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string | null>(null)

  function showErrors(fields: FieldErrors, form: string | null = null) {
    setFieldErrors(fields)
    setFormError(form)
    // Move focus to the first field with a problem, in the order the fields appear
    const elements = Array.from(formRef.current?.elements ?? []) as HTMLInputElement[]
    elements.find((element) => fields[element.name])?.focus()
  }

  // Turns a failed API call into messages. fieldForCode puts a code's message under a field,
  // such as EMAIL_TAKEN under the email input.
  function showServerError(error: Error, fieldForCode: Record<string, string> = {}) {
    if (!(error instanceof ApiError)) {
      showErrors({}, 'Something went wrong. Please try again.')
    } else if (error.code === 'VALIDATION_ERROR' && error.details.length > 0) {
      showErrors(Object.fromEntries(error.details.map((d) => [d.field, d.message])))
    } else if (fieldForCode[error.code]) {
      showErrors({ [fieldForCode[error.code]]: error.message })
    } else {
      showErrors({}, error.message)
    }
  }

  // onChange on the <form>: typing in a field hides that field's error
  function clearFieldError(event: FormEvent<HTMLFormElement>) {
    const { name } = event.target as HTMLInputElement
    if (fieldErrors[name]) setFieldErrors((errors) => ({ ...errors, [name]: undefined }))
  }

  return { formRef, fieldErrors, formError, showErrors, showServerError, clearFieldError }
}
