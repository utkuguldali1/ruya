import { beforeEach, describe, expect, it } from 'vitest'
import { markTestDone, pickTest, REALITY_TESTS, testsDone } from './reality'

beforeEach(() => localStorage.clear())

describe('gerçeklik testleri', () => {
  it('günlük sayacı artırır ve günleri ayırır', () => {
    expect(testsDone('2026-11-29')).toBe(0)
    markTestDone('2026-11-29')
    expect(markTestDone('2026-11-29')).toBe(2)
    expect(testsDone('2026-11-28')).toBe(0)
  })
  it('az önceki testi tekrar önermez', () => {
    for (let i = 0; i < 30; i++) expect(pickTest(REALITY_TESTS[0].title).title).not.toBe(REALITY_TESTS[0].title)
  })
})
