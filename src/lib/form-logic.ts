import type { FormField, LogicCondition, LogicRule } from '@/types/forms'

/**
 * Conditional ("show if…") logic shared by the public form renderer and the builder preview,
 * so both always behave identically.
 */

export function evalCondition(cond: LogicCondition, data: Record<string, unknown>): boolean {
  // Arrays (checkbox answers) stringify as "a,b,c", so `contains` works for multi-select too
  const val = String(data[cond.fieldId] ?? '')
  const cmp = String(cond.value ?? '')
  switch (cond.operator) {
    case 'equals':       return val === cmp
    case 'not_equals':   return val !== cmp
    case 'contains':     return val.includes(cmp)
    case 'greater_than': return Number(val) > Number(cmp)
    case 'less_than':    return Number(val) < Number(cmp)
    case 'is_empty':     return val === '' || val === 'undefined'
    case 'is_not_empty': return val !== '' && val !== 'undefined'
    default:             return true
  }
}

export function evalRule(rule: LogicRule, data: Record<string, unknown>): boolean {
  const results = rule.conditions.map(c => evalCondition(c, data))
  return rule.combinator === 'and' ? results.every(Boolean) : results.some(Boolean)
}

/** A field with no rules is always visible; "hide" rules win; if there are "show" rules, one must match */
export function isFieldVisible(field: FormField, data: Record<string, unknown>): boolean {
  const rules = field.logic ?? []
  if (rules.length === 0) return true
  const showRules = rules.filter(r => r.action === 'show')
  const hideRules = rules.filter(r => r.action === 'hide')
  if (hideRules.some(r => evalRule(r, data))) return false
  if (showRules.length > 0) return showRules.some(r => evalRule(r, data))
  return true
}
