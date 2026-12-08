# christmas-night — a snowy Christmas night (Claude Code mod)

[한국어](README.md) · **English**

A mod that changes the Claude Code desktop app's backdrop and adds one line above the prompt.

![A snowy night, a glowing tree, snow settled on the message cards, and the usage line above the prompt](docs/screen.jpg)

- **Backdrop**: one glowing Christmas tree on a dark, snowy night.
- **79 tree lights**: one goes out for each percent of your 5-hour usage. At 100% even the star on top goes dark.
- **Snow**: the higher your 5-hour usage, the harder it snows. Snow settles in patches on the message cards, the ground, the tree branches and the gift box, and melts when the 5-hour window resets.
- **One line above the prompt**: your 5-hour and weekly usage, each with a bar and the reset time.
  - Example: `5시간 42% ■■■■■■■■■■  (수) 오전 3:20에 초기화   /   주간 6% ■■■■■■■■■■  (토) 오전 5:00에 초기화`
  - Each cell of the 10-cell bar is 10% of usage. Filled and empty cells use the same ■, colored differently.
  - Green under 50%, yellow from 50%, red from 80%.
- **Message cards**: your messages are wine red, Claude's replies are navy.
- The app switches to dark mode.

The line is written in Korean: `5시간` is the 5-hour limit, `주간` the weekly limit, and `(수) 오전 3:20에 초기화` means "resets Wed 3:20 AM", shown in your computer's time zone.

Usage comes only from Claude Code's official values (`five_hour` and `seven_day` in `rateLimits`). The mod never calls a model, so it uses none of your usage.

## Install

In Claude Code in a terminal, type at the prompt:

```
/plugin install christmas-night --marketplace taehee33/claude-christmas-mod
```

Or from your shell:

```bash
claude plugin install christmas-night --marketplace taehee33/claude-christmas-mod
```

The `/plugin` command doesn't work in the desktop app. Install it there like this:

1. Click **+** next to the prompt → **Plugins** → **Add marketplace**.
2. Enter `taehee33/claude-christmas-mod`.
3. Click **Add plugin**.

## Notes

- The backdrop, card styles and dark mode show only in the desktop and mobile apps. In a terminal you see just the usage line.
- Usage values are available only on subscription accounts, and appear after the session's first reply.

## License

MIT — [LICENSE](LICENSE)
