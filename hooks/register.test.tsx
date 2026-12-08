import { expect, test } from 'claude-code/testing'

import { bandParts, bandText, barColorOf, cells, fit, levelOf, usageLine } from './register'
import { LIGHTS, buildScene, lightsOn } from './scene'

const AT = Date.parse('2026-12-08T10:00:00Z')
const LIMITS = [
  { kind: 'five_hour', percentUsed: 23.5, resetsAt: '2026-12-08T11:12:00Z' },
  { kind: 'seven_day', percentUsed: 41, resetsAt: '2026-12-11T14:30:00Z' },
]

test('the line shows both windows and the time to each reset', async () => {
  expect(usageLine(LIMITS, AT)).toBe('5시간 23.5% · 1시간 12분 후 (화) 오후 8:12 초기화   |   주간 41% · 3일 4시간 후 (금) 오후 11:30 초기화')
  expect(usageLine([], AT)).toBe(undefined)
})

test('the lights go out with the 5-hour usage', async () => {
  expect(lightsOn(0)).toBe(LIGHTS)
  expect(lightsOn(undefined)).toBe(LIGHTS)
  expect(lightsOn(100)).toBe(0)
  expect(lightsOn(50)).toBe(LIGHTS - Math.round(LIGHTS / 2))
})

test('every scene stays well under the size the desktop draws', async () => {
  for (const p of [0, 50, 100]) {
    expect(buildScene(p).length < 55000).toBe(true)
  }
})

test('the band reads the official rate limits', async ($, on) => {
  on('session.usage', () => ({
    value: { startedAt: AT, context: { window: 200000 }, rateLimits: LIMITS },
  }))
  on('clock.now', () => ({ value: AT }))
  on('clock.every', () => ({ value: undefined }))
  on('theme.set', () => ({ value: { isDrawn: true, requestId: 't' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  const ui = await $.ui.mount({
    plugin: 'christmas-night',
    component: 'AbovePrompt',
    requestId: 'band',
    surface: 'desktop',
    props: { hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 10, bodyColumns: 120 },
  } as never)
  const band = await ui.find({ type: 'Text', text: /^5시간/ })
  expect(band?.text).toBe('5시간 23.5% ■■■■■■■■■■  (화) 오후 8:12에 초기화   /   주간 41% ■■■■■■■■■■  (금) 오후 11:30에 초기화')
  expect(band?.text?.includes('불빛')).toBe(false)
  await ui.unmount()
})

test('the snow on the cards follows the 5-hour usage', async () => {
  expect(levelOf(undefined)).toBe(0)
  expect(levelOf(32.4)).toBe(32)
  expect(levelOf(140)).toBe(100)
})

test('the band reads like the app, and drops the reset time when narrow', async () => {
  const parts = bandParts(LIMITS, AT)
  expect(fit(parts, 400)).toBe('when')
  expect(bandText(parts, 'when')).toBe(
    '5시간 23.5% ■■■■■■■■■■  (화) 오후 8:12에 초기화   /   주간 41% ■■■■■■■■■■  (금) 오후 11:30에 초기화',
  )
  expect(fit(parts, 60)).toBe('none')
  expect(bandText(parts, 'none')).toBe('5시간 23.5% ■■■■■■■■■■   /   주간 41% ■■■■■■■■■■')
})

test('each window gets a ten-step bar', async () => {
  const parts = bandParts(LIMITS, AT)
  expect(parts.map(p => p.filled)).toEqual([2, 4])
  expect(bandParts([{ kind: 'seven_day', percentUsed: 0.4 }], AT)[0]?.filled).toBe(1)
  expect(bandParts([{ kind: 'seven_day', percentUsed: 0 }], AT)[0]?.filled).toBe(0)
})

test('the colour follows the usage', async () => {
  expect(barColorOf(10)).toBe('#5dff95')
  expect(barColorOf(50)).toBe('#ffd84d')
  expect(barColorOf(80)).toBe('#ff6b5b')
})
