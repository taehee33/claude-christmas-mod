# christmas-night — 눈 내리는 크리스마스 밤 (Claude Code mod)

**한국어** · [English](README.en.md)

Claude Code 데스크톱 앱의 배경과 입력창 위 한 줄을 바꾸는 mod예요.

![눈 내리는 밤, 빛나는 트리, 대화 카드 위에 쌓인 눈, 입력창 위 사용량 한 줄](docs/screen.jpg)

- **배경**: 눈 내리는 어두운 밤에 빛나는 크리스마스 트리가 하나 있어요.
- **트리 전구 79개**: 5시간 사용량 %만큼 하나씩 꺼지고, 100%가 되면 꼭대기 별까지 꺼져요.
- **눈**: 5시간 사용량이 높을수록 많이 내려요. 대화 카드 위, 바닥 눈밭, 트리 가지, 선물 상자에 듬성듬성 쌓이고, 5시간 창이 초기화되면 녹아요.
- **입력창 위 한 줄**: 5시간·주간 사용량을 막대와 초기화 시각으로 보여 줘요.
  - 예: `5시간 42% ■■■■■■■■■■  (수) 오전 3:20에 초기화   /   주간 6% ■■■■■■■■■■  (토) 오전 5:00에 초기화`
  - 색은 50% 미만이면 초록, 50% 이상이면 노랑, 80% 이상이면 빨강이에요.
- **대화 카드**: 내 메시지는 와인색, Claude 답변은 남색이에요.
- 앱은 다크 모드로 바뀌어요.

사용량 값은 Claude Code가 주는 공식 값(`rateLimits`의 `five_hour`, `seven_day`)만 써요. 모델을 부르지 않아서 사용량을 쓰지 않아요.

## 설치

터미널에서 Claude Code를 실행한 뒤 프롬프트에 입력해요.

```
/plugin install christmas-night --marketplace taehee33/claude-christmas-mod
```

셸에서 설치할 수도 있어요.

```bash
claude plugin install christmas-night --marketplace taehee33/claude-christmas-mod
```

데스크톱 앱에서는 `/plugin` 명령이 동작하지 않아요. 대신 이렇게 설치해요.

1. 프롬프트 창 옆 **+** → **Plugins** → **Add marketplace**를 눌러요.
2. `taehee33/claude-christmas-mod`를 입력해요.
3. **Add plugin**을 눌러요.

## 참고

- 배경, 카드 스타일, 다크 모드 같은 모습은 데스크톱 앱과 모바일 앱에서만 보여요. 터미널에서는 입력창 위 사용량 줄만 보여요.
- 사용량 값은 구독 계정에서만 나와요. 세션의 첫 응답을 받은 뒤부터 표시돼요.

## 라이선스

MIT — [LICENSE](LICENSE)
