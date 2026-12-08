import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, SessionRateLimit, ThemeMessageRule, ThemeSetArgs } from 'claude-code'

import type { Limit } from '../types'
import { LIGHTS, buildScene, lightsOn } from './scene'
import { SIDE, W, snowCap } from './snowcap'

// Only Claude Code's own rate-limit readings (`$.session.usage()` and
// `session.measure`) are kept here; nothing is estimated.
const limits = atom({ plugin: 'christmas-night', key: 'limits' } as const, [], { shape: 'limits-1' })
const now = atom({ plugin: 'christmas-night', key: 'now' } as const, 0)
// The snow on the cards, in whole percent of the 5-hour window: it piles up as
// that window is used and is gone again when it resets.
const level = atom({ plugin: 'christmas-night', key: 'level' } as const, 0)

export const levelOf = (fiveHour: number | undefined) => Math.round(Math.min(100, Math.max(0, fiveHour ?? 0)))

const toLimits = (list: SessionRateLimit[]): Limit[] =>
  list.map(({ kind, percentUsed, resetsAt }) => (resetsAt === undefined ? { kind, percentUsed } : { kind, percentUsed, resetsAt }))

const fiveHourOf = (list: Limit[]) => list.find(l => l.kind === 'five_hour')?.percentUsed

export const remaining = (resetsAt: string | undefined, at: number) => {
  if (resetsAt === undefined) {
    return undefined
  }
  const ms = Date.parse(resetsAt) - at
  if (Number.isNaN(ms)) {
    return undefined
  }
  const minutes = Math.max(0, Math.ceil(ms / 60000))
  const days = Math.floor(minutes / 1440)
  const hours = Math.floor((minutes % 1440) / 60)
  const mins = minutes % 60
  if (days > 0) {
    return `${days}일 ${hours}시간`
  }
  if (hours > 0) {
    return `${hours}시간 ${mins}분`
  }
  return `${mins}분`
}

const LABELS: Record<string, string> = { five_hour: '5시간', seven_day: '주간' }

// The reset moment in the machine's own time zone, as the app writes it: "(토) 오전 5:00".
export const resetAt = (resetsAt: string | undefined) => {
  if (resetsAt === undefined) {
    return undefined
  }
  const t = Date.parse(resetsAt)
  return Number.isNaN(t) ? undefined : new Date(t).toLocaleString('ko-KR', { weekday: 'short', hour: 'numeric', minute: '2-digit' })
}

const resetText = (resetsAt: string | undefined, at: number) => {
  const left = remaining(resetsAt, at)
  if (left === undefined) {
    return undefined
  }
  const when = resetAt(resetsAt)
  return `${left} 후${when === undefined ? '' : ` ${when}`} 초기화`
}

export const usageLine = (list: Limit[], at: number) => {
  const parts = ['five_hour', 'seven_day'].flatMap(kind => {
    const l = list.find(x => x.kind === kind)
    if (l === undefined) {
      return []
    }
    const left = resetText(l.resetsAt, at)
    return [`${LABELS[kind]} ${l.percentUsed}%${left === undefined ? '' : ` · ${left}`}`]
  })
  return parts.length === 0 ? undefined : parts.join('   |   ')
}

export type BandPart = { name: string; pct: string; filled: number; percent: number; when?: string }

export const bandParts = (list: Limit[], _at: number): BandPart[] =>
  ['five_hour', 'seven_day'].flatMap(kind => {
    const l = list.find(x => x.kind === kind)
    if (l === undefined) {
      return []
    }
    const p = Math.min(100, Math.max(0, l.percentUsed))
    const filled = p > 0 ? Math.max(1, Math.round(p / 10)) : 0
    const when = resetAt(l.resetsAt)
    return [{ name: LABELS[kind] ?? kind, pct: `${l.percentUsed}%`, filled, percent: p, ...(when === undefined ? {} : { when }) }]
  })

export const BAR = 10
const CREAM = '#ffe9b8'
const SEP = '   /   '
// Green under 50 percent, yellow from 50, red from 80: the bar and its percent.
// Filled and empty cells are the same square, told apart by colour alone.
const barColor = (p: number) => (p >= 80 ? '#ff6b5b' : p >= 50 ? '#ffd84d' : '#5dff95')
const BAR_EMPTY = '#454d61'
export const barColorOf = barColor

// With the reset time when the line has room for it, without when it does not.
export const DETAIL = ['when', 'none'] as const
export type Detail = (typeof DETAIL)[number]

// The reset as the app writes it: "(수) 오전 3:20에 초기화".
const resetWords = (part: BandPart, detail: Detail) =>
  detail === 'when' && part.when !== undefined ? `${part.when}에 초기화` : undefined

// Cells a string takes: wide (Korean, squares) count two.
export const cells = (s: string) => [...s].reduce((n, ch) => n + (/[\u1100-\u11ff\u3000-\uffef\u25a0-\u25ff]/.test(ch) ? 2 : 1), 0)

// One window: "5시간 39% ■■■■□□□□□□ (수) 오전 3:20에 초기화".
const partText = (p: BandPart, detail: Detail) => {
  const words = resetWords(p, detail)
  return `${p.name} ${p.pct} ${'■'.repeat(BAR)}${words === undefined ? '' : `  ${words}`}`
}

export const bandText = (parts: BandPart[], detail: Detail) => parts.map(p => partText(p, detail)).join(SEP)

export const fit = (parts: BandPart[], columns: number): Detail =>
  DETAIL.find(detail => cells(bandText(parts, detail)) <= columns) ?? 'none'

// A card with snow drifted on its top edge, deeper as more has settled.
const snowCard = (body: `#${string}`, step: number, seed: number): ThemeMessageRule => {
  const cap = snowCap(step / 100, seed)
  const b = cap.base
  return {
    backgroundColor: body,
    paddingTop: b + 8,
    paddingX: 14,
    paddingBottom: 8,
    fill: {
      vector: {
        viewBox: [W, 96],
        slice: [b + 10, SIDE, 16, SIDE],
        repeat: true,
        paths: [
          { d: `M0 ${b + 12}Q0 ${b} 12 ${b}H${W - 12}Q${W} ${b} ${W} ${b + 12}V82Q${W} 96 ${W - 14} 96H14Q0 96 0 82Z`, color: body },
          { d: cap.shadow, color: '#b4c2db' },
          { d: cap.snow, color: '#dce5f2' },
          { d: cap.crust, color: '#f8fbff' },
        ],
      },
    },
  }
}

const LOOK: ThemeSetArgs = {
  backdrop: { scene: 'christmas-night', glass: { blur: 6, opacity: 0.3 } },
  overrideColorScheme: 'dark',
}

// Claude's replies sit on night blue, the person's own messages on wine red.
const PLAIN: ThemeSetArgs['style'] = {
  Text: { color: '#eef1f8' },
  AssistantMessage: { backgroundColor: '#0b1020', radius: 12, paddingX: 14, paddingY: 8 },
  UserMessage: { backgroundColor: '#4a1a26', color: '#fdf0f2', radius: 12, borderColor: '#d9b45a', borderWidth: 1 },
  ToolUse: { color: '#d9deea', backgroundColor: '#0b1020', radius: 8, paddingX: 8 },
}

const applyLook = async ($: EngineInterface, step: number) => {
  let set
  try {
    set = await $.theme.set({
      ...LOOK,
      style: {
        ...PLAIN,
        AssistantMessage: snowCard('#0b1020', step, 3),
        UserMessage: { ...snowCard('#4a1a26', step, 17), color: '#fdf0f2' },
      },
    })
  } catch (error) {
    $.ui.log(`christmas-night: snow caps refused, plain cards instead: ${String(error)}`)
    try {
      set = await $.theme.set({ ...LOOK, style: PLAIN })
    } catch (again) {
      $.ui.log(`christmas-night: ${String(again)}`)
      set = await $.theme.set(LOOK)
    }
  }
  if (!set.isDrawn) {
    $.ui.log(`christmas-night: ${set.reason}`)
  }
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const usage = await $.session.usage()
    await update($, limits, () => toLimits(usage.rateLimits))
    const at = await $.clock.now()
    await update($, now, () => at)

    // The countdown moves once a minute; only the band reads `now`.
    $.clock.every(60_000, () => {
      void $.clock.now().then(t => update($, now, () => t))
    })

    const step = levelOf(fiveHourOf(toLimits(usage.rateLimits)))
    await update($, level, () => step)
    await applyLook($, step)

    return next(e)
  })

  on('session.measure', async ($, e, next) => {
    if (e.changed.includes('rateLimits')) {
      const list = toLimits(e.rateLimits)
      await update($, limits, () => list)
      const at = await $.clock.now()
      await update($, now, () => at)
      const step = levelOf(fiveHourOf(list))
      if (step !== (await read($, level))) {
        await update($, level, () => step)
        await applyLook($, step)
      }
    }
    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, async ($, e, next) => {
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.scene !== 'christmas-night') {
      return next(e)
    }
    const { Svg } = $.ui.resolve(e)
    const list = await read($, limits)
    const fiveHour = fiveHourOf(list)
    const alt = `눈 내리는 밤, 전구 ${LIGHTS}개 중 ${lightsOn(fiveHour)}개가 켜진 크리스마스 트리`

    return <Svg source={buildScene(fiveHour, fiveHour, (await read($, level)) / 100)} alt={alt} isInteractive />
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey) {
      return next(e)
    }
    const { Box, Text } = $.ui.resolve(e)
    const list = await read($, limits)
    const parts = bandParts(list, await read($, now))
    // The reset time always shows: the app measured the band narrower than it
    // draws, so leaving it out on that measure hid it on wide windows too.
    const detail: Detail = 'when'

    // One Text with coloured runs inside, so the band stays a single line.
    return (
      <Box flexDirection="row" justifyContent="center" flexGrow={1}>
        <Text color={CREAM} wrap="truncate-end">
          {parts.length === 0 ? '사용량: 첫 응답을 받으면 표시돼요' : null}
          {parts.map((part, i) => {
            const words = resetWords(part, detail)
            return (
              <Text key={part.name}>
                {i > 0 ? <Text color="#ffffff" weight="bold">{SEP}</Text> : null}
                <Text weight="medium">{part.name}</Text>
                <Text weight="medium" color={barColor(part.percent)}>{` ${part.pct} `}</Text>
                <Text color={barColor(part.percent)}>{'■'.repeat(part.filled)}</Text>
                <Text color={BAR_EMPTY}>{'■'.repeat(BAR - part.filled)}</Text>
                {words === undefined ? null : `  ${words}`}
              </Text>
            )
          })}
        </Text>
      </Box>
    )
  })
}
