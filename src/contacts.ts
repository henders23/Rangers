import type { Ship } from './campaign.ts'

export const newContacts = (day = 1) => ({
  open: '',
  port: -1,
  // The last day it's still there, and the first day anything else can be.
  until: 0,
  next: day + 2,
  page: 'start',
  // What's waiting for the squad or the guns to finish.
  job: null as null | { deck?: string; fight?: Ship[] },
  told: {} as Record<string, string>,
  hulks: 0,
})
export type Contacts = ReturnType<typeof newContacts>
export function validContacts(c: Contacts) {
  const nat = (n: unknown) => Number.isSafeInteger(n) && (n as number) >= 0
  if (!c || !nat(c.until) || !nat(c.next) || !nat(c.hulks)) return false
  if (!c.told || typeof c.told !== 'object' || Array.isArray(c.told) || !Object.values(c.told).every((v) => typeof v === 'string')) return false
  return c.open === '' && c.job === null
}
