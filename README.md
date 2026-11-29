# Double Text

Messenger-style chat for SillyTavern. Send several short messages in a row, and the character answers once, in separate bubbles, like a real messaging app.

[한국어 설명은 아래에 있어요.](#한국어)

## What it does

- **Messenger mode**: one button next to the menu button turns your chat into message bubbles. Each chat remembers whether it was on. Turn it off and the normal chat is back.
- **Messenger look**: while it is on, the chat area uses its own plain colors (auto, light or dark), plain font, and no theme lines, so it looks like a messaging app whatever theme you use. Messages are laid out the same way in every theme: the avatar and name sit above the bubbles (or beside them, a setting), the last bubble of a run gets a small tail, and theme decorations on messages (header bars, stickers, divider lines, text glow) are hidden while it is on. Avatar size and shape stay as your theme has them.
- **Send in a row**: send messages as usual. The AI waits instead of replying to each one.
- **One reply, many bubbles**: when you go quiet for a few seconds (or tap **Reply now**), the AI is called once. Its reply is split by blank lines into bubbles that arrive one by one with a typing indicator. Tap the chat to show them all at once.
- **Read receipts**: your bubbles show a small "1" until the AI starts replying.
- **Messages during a reply**: while the AI is replying, press the extra send button (or Enter on PC). The message waits as a dashed bubble and is sent when the reply is done.
- **Tidy view**: your avatar and name show on the right (can be turned off), a run of messages shows the avatar and name once, and info blocks (status panels, small-text boxes) fold into one "📋 Info" line. Windows that other extensions draw inside a message (ones you can tap) stay as they are. Tap a bubble to show that message's buttons, extension icons and thinking box.
- **Optional messenger preset**: you don't need a special preset. If you have one, messenger mode can switch to it (or to a connection profile) and switch back when turned off.
- **Situation**: *As is* keeps the current scene (talking face to face is fine), *Texting* tells the AI you are messaging each other, and adds a contact header, a line between days, and a new-message banner when a reply arrives while you are not looking at the chat (swipe it up to close). Now and then, when the story gives a reason, the character may leave your messages read but unanswered, or not read at all; send again and they reply. This only happens on replies that come by themselves, never when you press *Get reply*.
- **Their replies**: 💬 Talk only, or 🎭 Talk + short actions. Actions show in gray on the side of whoever did them.

Bubbles are display only. The saved chat text is never changed, so turning the extension off or removing it leaves your chat as it was.

## Install

In SillyTavern: **Extensions → Install extension**, then paste:

```
https://github.com/Near7707/Double-Text
```

## How to use

1. Open a one-on-one chat (group chats are not supported yet).
2. Tap the 💬 button next to the menu button below the chat, or pick **Messenger mode** in the extensions (wand) menu. If the input box gets too narrow, set **💬 button** to *Wand menu only*.
3. Send a few messages. A bar above the input shows the countdown, **Reply now**, and **Cancel**.
4. Use the ⚙ button on that bar for quick settings. All settings are also in **Extensions → Double Text**.

### Settings

| Setting | What it does |
|---|---|
| Situation | As is / Texting |
| Their replies | Talk only / Talk + short actions |
| Date & time | Real time (default): when each message was sent. From info blocks: the story's date and time read from the reply's info block (for example "Date: 2031-05-02", "Time: 09:30"). If none is found, nothing is shown. |
| Messenger colors | Auto / Light / Dark |
| Avatar | Above bubbles (default): avatar and name on one line, bubbles below with more room. Beside bubbles: the avatar next to the run of bubbles. |
| Show my avatar and name | On by default, on the right, once per run of messages |
| Bubble tails | On by default. A small tail on the last bubble of a run. |
| 💬 button | Next to input (default) / Wand menu only. Messenger mode is always in the wand menu too. |
| Plain chat background | On by default. Turn off to keep your theme's or another extension's background. |
| Hide the thinking box | On by default. The model's thinking box is hidden in messenger mode; tap a bubble to see it. Nothing is deleted. |
| Swipe arrows | Tidy (default): hide "1/1" when there is only one reply. Fold: show the arrows when you tap a bubble. As is: SillyTavern's own look. Finger swipes on phones work in every mode. |
| Reply timing | Auto (reply after the wait time) / Manual only |
| Wait time | 3–30 seconds, default 8. Shorter means more AI calls. |
| Bubble pace | Slow / Normal / Fast |
| Ask the AI to skip info blocks | Off by default. Adds one line to the AI instruction. |
| When turned on, switch to (optional) | No change (default) / Preset / Connection profile |
| AI instruction | A short instruction added near the end of the prompt while messenger mode is on. You can edit it. |
| Language | Auto (follows SillyTavern) / English / 한국어 |

### Tips

- If your preset asks for long, detailed narration, replies may sometimes come out longer than chat messages. The messenger instruction usually wins, but not always. A preset with long narration turned off fits best, if you want one.
- "Ask the AI to skip info blocks" saves tokens, but may clash with a preset that requires info blocks, or with extensions that read them.
- Each chat remembers messenger mode with a small flag in that chat's own data (only this extension's key; your messages are not changed). Renamed and branched chats keep it. Group chats always stay normal.
- If you use preset switching, entering a messenger chat switches the preset, and leaving it switches back.
- If you change the preset yourself while messenger mode is on, turning it off leaves your choice alone.

## About cost

- Every AI call sends your preset, character card and chat history, just like normal RP. So one messenger turn costs about the same as one RP turn.
- Replies are short, so getting the same amount of story takes more turns. Per word, messenger chat usually costs more.
- Double Text calls the AI once for a whole run of your messages, not once per message. A longer wait time means fewer calls.
- Short replies make the chat history grow slowly.
- Often most of each call is the preset. Switching to a light messenger preset (**When turned on, switch to**) can cut the cost a lot.

## Good to know

- While messenger mode holds a message, SillyTavern still sends its "generation started" event, so other extensions that react to that event may see a start without a reply.
- Messages waiting during a reply are kept in this browser until they are sent. If you leave the chat, they are put back in the input box when you come back.
- Theme decorations attached to the message row itself are hidden in messenger mode. Anything another extension draws on the row in the same way may be hidden too; turning messenger mode off brings it back.
- Replies made in messenger mode are marked in the message's extra data so they can be shown as bubbles later. Older replies show as one bubble.
- Right after you turn messenger mode off, recent history is short chat lines, so the next one or two RP replies may come out shorter than usual.
- Messages waiting during a reply are remembered by the chat's name. If you rename the chat before they are sent, they are not put back in the input box.

Tested with SillyTavern 1.19.1 (staging).

## License

See [LICENSE](LICENSE).

---

## 한국어

실리태번에서 메신저처럼 대화하는 확장이에요. 짧은 메시지를 여러 개 연달아 보내면, 캐릭터가 한 번에 답하고 그 답을 말풍선 여러 개로 나눠서 보여 줘요.

### 할 수 있는 것

- **메신저 모드**: 메뉴 버튼 옆 버튼 하나로 채팅이 말풍선 화면으로 바뀌어요. 방마다 켜 둔 걸 기억하고, 끄면 원래 화면으로 돌아와요.
- **메신저 화면**: 켜 있는 동안 채팅 영역은 테마와 상관없이 확장의 색(자동/밝게/어둡게), 기본 고딕 글꼴, 선 없는 화면으로 바뀌어요. 어떤 테마든 메시지 배치는 같아요: 프사와 이름은 말풍선 위에 있고(설정에서 옆으로 바꿀 수 있어요), 묶음의 마지막 말풍선에는 작은 꼬리가 붙고, 메시지에 붙은 테마 장식(머리 띠, 스티커, 밑줄, 글자 그림자)은 켜 있는 동안 숨겨요. 프사 크기와 모양은 테마 그대로예요.
- **상황**: "그대로"는 지금 장면을 이어가고(마주 보고 대화해도 돼요), "문자로 대화"는 메신저로 주고받는 상황이라고 AI에게 알리고, 위쪽 이름 막대·날짜 줄과 채팅을 안 보고 있을 때 오는 새 메시지 알림을 띄워요(위로 밀면 닫혀요). 이야기상 이유가 있으면 가끔 캐릭터가 읽고 답을 안 하거나(읽씹) 아예 안 읽기도(안읽씹) 해요. 다시 보내면 답이 와요. 저절로 오는 답에서만 생기고, "답 받기"를 누르면 항상 답이 와요.
- **연달아 보내기**: 평소처럼 보내면 돼요. AI는 메시지마다 답하지 않고 기다려요.
- **한 번 생성, 여러 말풍선**: 몇 초 동안 조용하면(또는 **지금 답 받기**를 누르면) AI를 한 번만 불러요. 답은 빈 줄 기준으로 나뉘어 "입력 중" 표시와 함께 하나씩 도착해요. 채팅을 누르면 한꺼번에 보여요.
- **읽음 "1"**: AI가 답을 쓰기 시작할 때까지 내 말풍선에 작은 "1"이 붙어요.
- **답장 중에 보내기**: AI가 답하는 동안에는 추가로 생기는 보내기 버튼(PC는 Enter)으로 보내요. 점선 말풍선으로 기다렸다가 답이 끝나면 보내져요.
- **깔끔한 화면**: 내 프사와 이름은 오른쪽에 보여요(끌 수 있어요). 연달아 온 메시지는 프사와 이름을 한 번만 보여 줘요. 인포블럭(상태창, 작은 글씨 상자)은 "📋 정보" 한 줄로 접혀요. 다른 확장이 메시지 안에 그린 누르는 창은 접지 않고 그대로 보여요. 말풍선을 누르면 그 메시지의 버튼, 확장 아이콘, 생각 칸이 나와요(생각 칸 숨기기는 끌 수 있어요). 스와이프 화살표는 정리(기본, 답이 하나면 "1/1" 숨김)·접기(말풍선을 누르면 나옴)·그대로 중에 고를 수 있어요.
- **메신저 프리셋은 선택**: 따로 만들 필요 없어요. 있으면 켤 때 그 프리셋(또는 연결 프로필)으로 바꾸고, 끌 때 원래대로 돌려놔요.
- **상대 답장**: 💬 말만 / 🎭 말 + 짧은 행동. 행동은 그 사람 말풍선 쪽에 회색 글씨로 보여요.

말풍선은 화면에서만 나눠요. 저장된 채팅 글은 고치지 않아서, 확장을 끄거나 지워도 채팅은 그대로예요.

### 설치

실리태번 **확장 → 확장 설치**에 아래 주소를 넣어요.

```
https://github.com/Near7707/Double-Text
```

### 쓰는 법

1. 1:1 채팅방을 열어요(그룹 채팅은 아직 지원하지 않아요).
2. 채팅 아래 메뉴 버튼 옆의 💬 버튼을 누르거나, 마법봉(확장) 메뉴에서 **메신저 모드**를 골라요. 입력칸이 너무 좁아지면 **💬 버튼 위치**를 *마법봉 메뉴에만*으로 바꿔요.
3. 메시지를 몇 개 보내요. 입력칸 위 막대에 남은 시간, **지금 답 받기**, **취소**가 보여요.
4. 막대의 ⚙ 버튼으로 빠른 설정을 열어요. 전체 설정은 **확장 → Double Text**에도 있어요.

### 비용에 대해

- AI를 부를 때마다 프리셋, 캐릭터 카드, 대화 기록을 같이 보내요. 일반 RP와 같아서, 메신저 한 턴 비용은 RP 한 턴과 비슷해요.
- 다만 답이 짧아서 같은 분량의 이야기를 받으려면 턴이 더 많이 필요해요. 그래서 글자당 비용은 보통 더 비싸요.
- Double Text는 메시지를 여러 개 보내도 AI를 한 번만 불러요. 기다리는 시간을 길게 하면 부르는 횟수가 줄어요.
- 답이 짧아서 대화 기록은 천천히 늘어나요.
- 한 번 보낼 때 대부분을 프리셋이 차지하는 경우가 많아요. **켤 때 바꿀 것** 설정으로 가벼운 메신저 프리셋을 쓰면 비용을 많이 줄일 수 있어요.

### 알아 두면 좋은 것

- **날짜·시간** 설정을 "인포블럭에서"로 바꾸면, 말풍선 옆 시간과 날짜 줄이 실제 시간 대신 인포블럭 속 이야기 날짜·시간(예: "날짜: 2031-05-02", "시간: 09:30")을 따라가요. 못 찾으면 비워 둬요.
- 프리셋이 길고 자세한 묘사를 요구하면 가끔 답이 길게 나올 수 있어요. 보통은 메신저 안내 문구가 이기지만 완전히 막지는 못해요.
- "AI에게 인포블럭 빼 달라고 하기"는 토큰을 아껴 주지만, 인포블럭을 쓰라는 프리셋이나 인포블럭을 읽는 확장과 부딪힐 수 있어요.
- 방마다 기억하는 건 그 채팅방 데이터에 확장 전용 표시 하나를 넣는 방식이에요(대화 내용은 안 건드려요). 이름을 바꾸거나 분기한 방도 이어지고, 그룹 채팅은 항상 꺼져 있어요.
- 프리셋 전환을 쓰면 메신저 방에 들어갈 때 바꾸고 나올 때 되돌려요.
- 메신저 모드 중에 프리셋을 직접 바꿨다면, 끌 때 그 선택을 그대로 둬요.
- 메시지를 붙잡아 두는 동안에도 실리태번은 "생성 시작" 알림을 보내요. 그 알림에 반응하는 다른 확장은 답 없는 시작을 받을 수 있어요.
- 메시지 줄 자체에 붙은 테마 장식은 메신저 모드에서 숨겨요. 다른 확장이 같은 방식으로 메시지 줄에 그린 것도 같이 숨겨질 수 있어요. 메신저 모드를 끄면 돌아와요.
- 답장 중에 기다리는 메시지는 보낼 때까지 이 브라우저에 보관돼요. 채팅방을 나갔다 돌아오면 입력칸으로 돌려놔요.
- 답장 중에 기다리는 메시지는 채팅방 이름으로 기억해요. 보내기 전에 방 이름을 바꾸면 입력칸에 돌려놓지 못해요.
- 메신저 모드를 끈 직후에는 최근 기록이 짧은 말투라서, RP 답이 1~2턴 정도 평소보다 짧게 나올 수 있어요.
- 메신저 모드에서 만든 답에는 표시가 붙어서 나중에도 말풍선으로 보여요. 표시 없는 옛 답은 말풍선 하나로 보여요.

실리태번 1.19.1(staging)에서 시험했어요.
