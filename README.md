# Double Text

Messenger-style chat for SillyTavern. In the middle of your story, text the character (📱) or trade short lines right where you are (💬): send several short messages in a row, and the character answers once, in separate bubbles. Turn it off and the story goes on; the chat stays where it was.

[한국어 설명은 아래에 있어요.](#한국어)

## What it does

- **Two modes**: 💬 **Short chat** keeps the scene as it is (you are together, or wherever the story says) and uses the chat's full width. 📱 **Texting** is texting from afar, in a phone-sized message box. Pick one in the settings window; each chat remembers its mode.
- **📱 button**: one button after the input box turns texting on from the next message, and off again (in short chat, it switches to texting). The ring around it shows texting is on.
- **"A text came" (off by default)**: while both modes are off, the AI may end a reply with a `[text start]` line when the character really texts you in the story. A note above the input asks whether to open it as texts; ignore it and nothing changes.
- **Message box**: the messages sent while texting show in a box about a phone's width (centred on PC), with the contact's name at the top, the start date and time, and "End of texts" once you stop. While you scroll through a long box, its name line stays at the top of the chat. The rest of the chat keeps your theme, and the box stays where it was after you turn texting off. Inside the box the look is the same in every theme: its own colors (auto, light or dark), plain font, avatar and name above the bubbles (or beside them, a setting), a small tail on the last bubble of a run. Avatar size and shape stay as your theme has them.
- **Send in a row**: send messages as usual. The AI waits instead of replying to each one.
- **One reply, many bubbles**: when you go quiet for a few seconds (or tap **Reply now**), the AI is called once. Its reply is split by blank lines into bubbles that arrive one by one with a typing indicator. Tap the chat to show them all at once.
- **Read receipts** (📱 only): your bubbles show a small "1" until the AI starts replying.
- **Messages during a reply**: while the AI is replying, press the extra send button (or Enter on PC). The message waits as a dashed bubble and is sent when the reply is done. The next reply is told these messages crossed it (written before it was read).
- **Tidy view**: your avatar and name show on the right (can be turned off), a run of messages shows the avatar and name once, and info blocks (status panels, small-text boxes) fold into one "📋 Info" line (or hide behind a small mark by the time, a setting). Windows that other extensions draw inside a message (ones you can tap) and panels the AI draws with HTML (a phone screen, a poster, buttons, pictures) show as they are, outside the bubbles (a setting can fold panels instead). Tap a bubble to show that message's buttons, extension icons and thinking box.
- **Optional messenger preset**: you don't need a special preset. If you have one, messenger mode can switch to it (or to a connection profile) and switch back when turned off.
- **Texting in the story** (📱 only): the AI is told you are texting each other with whatever fits the story's world. A line marks a new day inside the box, and a banner shows when a reply arrives while you are not looking at the chat (swipe it up to close). Now and then, when the story gives a reason, the character may leave your messages read but unanswered, or not read at all; send again and they reply. This only happens on replies that come by themselves, never when you press *Get reply*.
- **Their replies**: 💬 Talk only, or 🎭 Talk + short actions. Actions show in gray on the side of whoever did them.
- **Reply length**: Short (usually 1–3 messages, default) / Auto (fits the moment) / Follow the preset. The first two tell the AI that word counts your preset sets for roleplay do not apply to texts.
- **This character**: in a 1:1 chat, a character can have its own tempo (fast / normal / slow: bubble pace, and half or twice the text-first wait) and reply length. Saved in the character card's extension data, so it follows a rename, copies with a duplicate and goes with an exported card.
- **Text-first (off by default, 📱 only)**: if you send nothing for a while after their reply (1–180 minutes, default 5), the character texts you first. By default once until you reply; you can allow up to 3 in a row, with each later wait longer, the same, or shorter (the AI is told). If they had left you on read, they know it. A small **Text-first** button in the bar above the input turns it on or off and shows the minutes left. Works only while the page is open. **What it is about**: carry on, something new from their own day, or a mix (default). **Opened later**: if the quiet time already passed while the chat was closed, a **"They texted you · Get it"** note shows instead and the text is made only when you tap it (only then is the AI told how much real time passed).
- **Time gap line**: a thin "3 hours later" line where a message came after a long gap (default 1 hour or more; off / 30 min / 1 h / 3 h). On screen only, with Date & time: Real time.
- **Emoji reactions (📱 only)**: tap a bubble, then the small 🙂 button beside it (on a computer it shows when you point at a bubble), and pick ❤️ 😂 😮 😢 😡 👍. On a phone, a quick double tap adds ❤️. Your reactions on the replies right before your new messages are told to the AI with the next reply. The character can react to your last text too (off / sometimes / often).
- **Real-time chats (📱 only)**: set **This chat's time** to Real time and, with every reply, the AI is told the weekday and time now (never the year), and how long it was since the message before when that is 30 minutes or more. The story then moves with the real clock. Each chat remembers it.

Bubbles are display only. The saved chat text is never changed, so turning the extension off or removing it leaves your chat as it was.

## Install

In SillyTavern: **Extensions → Install extension**, then paste:

```
https://github.com/Near7707/Double-Text
```

## How to use

1. Open a one-on-one chat (group chats are not supported yet).
2. For texting, tap the 📱 button right after the input box. For short chat (or texting), open **Double Text settings** in the extensions (wand) menu and pick a mode at the top; **⏸ Turn off** stops it. In **📱 button** you can move the button to the left (beside the menu button), or keep it only in the wand menu if the input box gets too narrow.
3. Send a few messages. A bar above the input shows the countdown, **Reply now**, and **Cancel**.
4. Use the ⚙ button on that bar for quick settings (grouped: Conversation, Look, More). All settings are also in **Extensions → Double Text**.

### Settings

| Setting | What it does |
|---|---|
| This chat's mode | Off / 💬 Short chat / 📱 Texting. Saved per chat. |
| This chat's time | Story (default) / Real time (📱 only). Saved per chat, kept while texting is off. |
| "A text came" note | Off by default. Only while both modes are off. |
| Their replies | Talk only / Talk + short actions |
| Reply length | Short / Auto / Follow the preset |
| This character | Tempo (main / fast / normal / slow) and reply length (main / short / auto / preset), in the character card |
| Date & time | Real time (default): when each message was sent. From info blocks: the story's date and time read from the reply's info block (for example "Date: 2031-05-02", "Time: 09:30"). If none is found, nothing is shown. |
| Message box colors | Auto / Light / Dark |
| Avatar | Above bubbles (default): avatar and name on one line, bubbles below with more room. Beside bubbles: the avatar next to the run of bubbles. |
| Show my avatar and name | On by default, on the right, once per run of messages. For both modes. |
| Bubble tails | On by default. A small tail on the last bubble of a run. |
| 📱 button | Right of input (default) / Left of input / Wand menu only. The wand menu always has **Double Text settings**, where texting can be turned on too. |
| Solid message box | On by default. Turn off to let the chat background show through the box a little. |
| Hide the thinking box | On by default. The model's thinking box is hidden in the message box; tap a bubble to see it. Nothing is deleted. |
| Info blocks | Fold (default): one "📋 Info" line. Hide: a small mark by the time; tap it to see them. As is: always open. Display only: the AI still writes them. |
| HTML panels | Show (default) / Fold into Info. Plain status boxes follow the Info blocks setting; other extensions' windows always show. |
| Swipe arrows | Tidy (default): hide "1/1" when there is only one reply. Fold: show the arrows when you tap a bubble. As is: SillyTavern's own look. Finger swipes on phones work in every mode. |
| Reply timing | Auto (reply after the wait time) / Manual only |
| Wait time | 3–30 seconds, default 8. Shorter means more AI calls. |
| Bubble pace | Slow / Normal / Fast |
| Ask the AI to skip info blocks | Off by default. Adds one line to the AI instruction. |
| 📱 Text-first | Off by default (also on the bar button while texting). Quiet for: 3 / 5 / 10 / 30 minutes or type any number from 1 to 180. Up to: 1 / 2 / 3 times in a row (default 1). Next ones: calmer (wait doubles) / same / pushier (wait halves, at least 1 minute). Text-first avatar: show (starts with avatar and name, default) / hide (joins the bubbles above; the message before keeps its time). "Texted first" label above that reply: off by default. What it is about: carry on / something new / mix (default). Opened later: ask with a note (default) / wait again. |
| Time gap line | Off / 30 min / 1 h (default) / 3 h. On screen only; shown with Date & time: Real time. |
| Their reactions | 📱 only. Off / Sometimes (default) / Often: how often the character puts an emoji on your last text. |
| When turned on, switch to (optional) | No change (default) / Preset / Connection profile |
| AI instruction | A short instruction added near the end of the prompt while short chat or texting is on. You can edit it. |
| Language | Auto (follows SillyTavern) / English / 한국어 |

### Tips

- If your preset asks for long, detailed narration, replies may sometimes come out longer than chat messages. The messenger instruction usually wins, but not always. A preset with long narration turned off fits best, if you want one.
- "Ask the AI to skip info blocks" saves tokens, but may clash with a preset that requires info blocks, or with extensions that read them.
- "A text came" adds one fixed line to the prompt while both modes are off. The `[text start]` line is hidden on screen but stays in the saved reply, so the AI sees it in the history too.
- Each chat remembers its mode with a small flag in that chat's own data (only this extension's key; your messages are not changed). Renamed and branched chats keep it. Group chats always stay normal.
- If you use preset switching, turning texting on (or entering a chat where it is on) switches the preset, and turning it off or leaving switches back.
- If you change the preset yourself while texting is on, turning it off leaves your choice alone.
- Text-first can only send while SillyTavern is open. If your phone is locked or in another app (or your PC sleeps), it can't send then; it usually comes when you come back, if the time has passed (only one, even if more were due). Typing in the input box starts the wait again. It does not happen in group chats, in short chat, while a reply or another extension's generation is running, or while text sits in the input box. Each text-first message is one AI reply and costs like one. A new swipe or regenerate of it is made as text-first again.
- With "Opened later: Ask", a text-first whose time came while the chat was closed or the phone slept waits for you to tap **Get it**. Typing puts the note away and the wait starts over; ✕ skips text-first until you send something. Getting it tells the AI that hours passed, so the character and any info-block clock move on with it; to carry on the scene as it was, just ignore the note and send.
- The time gap line uses real send times only. The AI is not told about it, so the story's own clock does not jump when you come back later and continue.
- In a Real-time chat, the AI is told the real time on every reply, so the story's clock (and any info-block time) can jump forward once when you turn it on, and moves on when you come back hours later. The weekday and time go to your AI service with each request, only in chats set to Real time. Your device's clock and time zone are used. The time gap line shows there even with Date & time: From info blocks.

## About cost

- Every AI call sends your preset, character card and chat history, just like normal RP. So one messenger turn costs about the same as one RP turn.
- Replies are short, so getting the same amount of story takes more turns. Per word, messenger chat usually costs more.
- Double Text calls the AI once for a whole run of your messages, not once per message. A longer wait time means fewer calls.
- Short replies make the chat history grow slowly.
- Often most of each call is the preset. Switching to a light messenger preset (**When turned on, switch to**) can cut the cost a lot.

## Good to know

- While messenger mode holds a message, SillyTavern still sends its "generation started" event, so other extensions that react to that event may see a start without a reply.
- Messages waiting during a reply are kept in this browser until they are sent. If you leave the chat, they are put back in the input box when you come back.
- Theme decorations attached to the message row itself are hidden inside the message box. Anything another extension draws on the row in the same way may be hidden there too.
- Messages sent while texting are marked in the message's extra data (the text is not changed), so they stay in the box later. Chats from before 0.1.16 only marked replies, so your messages right before a marked reply go into the box with it.
- Your own message is marked when you send it and saved with the chat's next save (usually when the reply arrives).
- A chat's mode is saved the same way: with SillyTavern's next save of that chat (when you send a message or a reply arrives). If you switch the mode and then reload or leave without sending anything, the chat keeps its earlier mode.
- Your emoji reactions are kept in the message's extra data (per swipe for replies) and the chat is saved right away, using SillyTavern's own save, only after checking it is still the same, fully opened chat. While a reply is being written, or in a group chat, they are saved with SillyTavern's next save instead. If SillyTavern saves at the very same moment, a message sent in that instant may be saved a moment later than usual. If a save ever fails SillyTavern's chat integrity check (for example the same chat was changed in another tab) and you then switch chats and type OVERWRITE in SillyTavern's warning, SillyTavern retries the save on the chat open at that moment. It keeps a backup of the overwritten file, but avoid typing OVERWRITE right after switching chats.
- The character's reaction is a `[react: …]` mark at the very start of its reply (the same words later in the text are left alone). It is hidden in the messenger view but stays in the saved text, so it shows in other views and the AI sees it in the history. If you edit a message after reacting to it, your reactions on it are no longer shown (a translation view does not count as an edit). Messages from chats before 0.1.16 that have no texting mark cannot get reactions.
- 0.1.16 removed the *Situation* setting; 0.1.20 brought the old "keep the scene" way back as 💬 Short chat. Short-chat messages from before 0.1.16 had no mode mark, so they show as texting boxes.
- Right after you turn short chat or texting off, recent history is short chat lines, so the next one or two RP replies may come out shorter than usual.
- Messages waiting during a reply are remembered by the chat's name. If you rename the chat before they are sent, they are not put back in the input box.

Tested with SillyTavern 1.19.1 (staging).

## License

See [LICENSE](LICENSE).

---

## 한국어

실리태번에서 이야기 중간에 캐릭터와 문자를 주고받거나(📱), 그 자리에서 짧은 말을 주고받는(💬) 확장이에요. 짧은 메시지를 여러 개 연달아 보내면 캐릭터가 한 번에 답하고, 그 답을 말풍선 여러 개로 나눠 보여 줘요. 끄면 이야기가 이어지고, 주고받은 대화는 그 자리에 남아요.

### 할 수 있는 것

- **모드 두 가지**: 💬 **짧은 대화**는 장면·있는 곳을 그대로 두고 짧은 말로 주고받아요. 채팅 폭을 넓게 써요. 📱 **문자**는 떨어져서 문자를 주고받고, 폰 크기 메시지 상자에 보여요. 설정 창에서 고르고, 방마다 기억해요.
- **📱 버튼**: 입력칸 오른쪽 📱 버튼을 누르면 다음 메시지부터 문자가 시작되고, 다시 누르면 끝나요(짧은 대화 중에 누르면 문자로 바뀌어요). 켜져 있으면 버튼에 테두리가 생겨요.
- **"문자 왔다" 알림(기본 꺼짐)**: 모드가 꺼져 있을 때, 이야기 속에서 캐릭터가 정말 문자를 보내면 AI가 답 끝에 `[text start]` 한 줄을 남겨요. 그러면 입력칸 위에 "문자로 보기" 알림이 떠요. 무시하면 아무 일도 없어요.
- **메시지 상자**: 문자로 주고받은 메시지는 폰 폭 정도의 상자 안에 보여요(PC에서는 가운데). 상자 위에는 상대 이름과 시작 날짜·시간, 끝나면 "문자 끝"이 붙어요. 긴 상자를 스크롤하는 동안에는 상대 이름 줄이 채팅 맨 위에 붙어 있어요. 나머지 채팅은 테마 그대로이고, 문자를 꺼도 상자는 그 자리에 남아요. 상자 안은 어떤 테마든 같아요: 확장의 색(자동/밝게/어둡게), 기본 고딕 글꼴, 프사와 이름은 말풍선 위(설정에서 옆으로), 묶음의 마지막 말풍선에 작은 꼬리. 프사 크기와 모양은 테마 그대로예요.
- **이야기 속 문자**(📱만): AI에게는 그 세계에 맞는 수단으로 문자를 주고받는다고 알려요. 상자 안에서 날이 바뀌면 날짜 줄이 생기고, 채팅을 안 보고 있을 때 답이 오면 새 메시지 알림이 떠요(위로 밀면 닫혀요). 이야기상 이유가 있으면 가끔 캐릭터가 읽고 답을 안 하거나(읽씹) 아예 안 읽기도(안읽씹) 해요. 다시 보내면 답이 와요. 저절로 오는 답에서만 생기고, "답 받기"를 누르면 항상 답이 와요.
- **연달아 보내기**: 평소처럼 보내면 돼요. AI는 메시지마다 답하지 않고 기다려요.
- **한 번 생성, 여러 말풍선**: 몇 초 동안 조용하면(또는 **지금 답 받기**를 누르면) AI를 한 번만 불러요. 답은 빈 줄 기준으로 나뉘어 "입력 중" 표시와 함께 하나씩 도착해요. 채팅을 누르면 한꺼번에 보여요.
- **읽음 "1"**(📱만): AI가 답을 쓰기 시작할 때까지 내 말풍선에 작은 "1"이 붙어요.
- **답장 중에 보내기**: AI가 답하는 동안에는 추가로 생기는 보내기 버튼(PC는 Enter)으로 보내요. 점선 말풍선으로 기다렸다가 답이 끝나면 보내져요. 다음 답에는 이 메시지들이 답을 읽기 전에 쓴 것(엇갈린 메시지)이라고 알려 줘요.
- **깔끔한 화면**: 내 프사와 이름은 오른쪽에 보여요(끌 수 있어요). 연달아 온 메시지는 프사와 이름을 한 번만 보여 줘요. 인포블럭(상태창, 작은 글씨 상자)은 "📋 정보" 한 줄로 접혀요(설정에서 시간 옆 작은 표시로 숨기거나 펼쳐 둘 수도 있어요). 다른 확장이 메시지 안에 그린 누르는 창과 AI가 HTML로 그린 패널(폰 화면, 포스터, 버튼, 그림)은 말풍선 밖에 그대로 보여요(설정에서 패널을 접을 수도 있어요). 말풍선을 누르면 그 메시지의 버튼, 확장 아이콘, 생각 칸이 나와요(생각 칸 숨기기는 끌 수 있어요). 스와이프 화살표는 정리(기본, 답이 하나면 "1/1" 숨김)·접기(말풍선을 누르면 나옴)·그대로 중에 고를 수 있어요.
- **메신저 프리셋은 선택**: 따로 만들 필요 없어요. 있으면 켤 때 그 프리셋(또는 연결 프로필)으로 바꾸고, 끌 때 원래대로 돌려놔요.
- **상대 답장**: 💬 말만 / 🎭 말 + 짧은 행동. 행동은 그 사람 말풍선 쪽에 회색 글씨로 보여요.
- **답 길이**: 짧게(보통 1~3개, 기본) / 알아서(그 순간에 맞게) / 프리셋 길이 따르기. 앞의 두 개는 프리셋이 RP에 정한 단어 수가 문자에는 적용되지 않는다고 AI에게 알려요.
- **이 캐릭터**: 1:1 채팅에서 캐릭터마다 템포(빠름·보통·느림: 말풍선 간격, 선톡 대기 절반·두 배)와 답 길이를 따로 정할 수 있어요. 캐릭터 카드의 확장 칸에 저장돼서 이름을 바꿔도 따라가고, 복제하면 같이 복사되고, 카드를 내보내면 같이 나가요.
- **선톡 받기(기본 꺼짐, 📱만)**: 상대 답 뒤로 한동안 내가 아무것도 안 보내면(1~180분, 기본 5분) 캐릭터가 먼저 문자해요. 기본은 내가 답할 때까지 한 번만이고, 최대 3번까지 늘릴 수 있어요. 두 번째부터는 기다리는 시간을 늘리거나·그대로·줄일 수 있고 AI도 그걸 알아요. 읽씹했던 뒤라면 그 맥락도 이어 가요. 입력칸 위 막대의 **선톡** 버튼으로 바로 켜고 끄고, 남은 분도 볼 수 있어요. 화면이 열려 있을 때만 돼요. **선톡 내용**은 이어서 / 새 이야기(캐릭터의 하루에서) / 섞어서(기본) 중에 골라요. **늦게 열었을 때**: 방을 닫아 둔 사이 조용한 시간이 이미 지났으면 **"문자가 와 있어요 · 받기"** 알약이 뜨고, 받기를 누를 때만 만들어요(이때만 실제로 얼마나 지났는지 AI에게 알려요).
- **시간 줄**: 오래 비었다가 메시지가 오간 곳에 "3시간 뒤" 같은 얇은 줄이 생겨요(기본 1시간 이상, 끔·30분·1시간·3시간). 화면에만 보이고, 날짜·시간이 "실제 시간"일 때만 나와요.
- **이모지 반응(📱만)**: 말풍선을 누른 뒤 옆에 뜨는 작은 🙂 버튼(PC는 말풍선에 마우스를 올리면 보여요)으로 ❤️ 😂 😮 😢 😡 👍 중에 골라요. 폰에서는 두 번 톡 하면 바로 ❤️. 내 새 메시지 바로 앞 답에 단 반응은 다음 답 때 AI에게 알려 줘요. 캐릭터도 내 마지막 말풍선에 반응을 달 수 있어요(끔 / 가끔 / 자주).
- **실시간 방(📱만)**: ⚙의 **이 방 시간**을 실시간으로 두면, 답할 때마다 AI에게 지금 요일·시각(연도는 빼고)과, 앞 메시지에서 30분 넘게 지났으면 흐른 시간을 알려요. 이야기가 실제 시계에 맞춰 흘러가요. 방마다 기억해요.

말풍선은 화면에서만 나눠요. 저장된 채팅 글은 고치지 않아서, 확장을 끄거나 지워도 채팅은 그대로예요.

### 설치

실리태번 **확장 → 확장 설치**에 아래 주소를 넣어요.

```
https://github.com/Near7707/Double-Text
```

### 쓰는 법

1. 1:1 채팅방을 열어요(그룹 채팅은 아직 지원하지 않아요).
2. 문자는 입력칸 바로 오른쪽의 📱 버튼을 눌러요. 짧은 대화(또는 문자)는 마법봉(확장) 메뉴의 **Double Text 설정**을 열고 맨 위에서 모드를 골라요. **⏸ 끄기**로 꺼요. **📱 버튼 위치**에서 입력칸 왼쪽(☰ 옆)으로 옮기거나, 입력칸이 너무 좁아지면 *마법봉 메뉴에만*으로 바꿀 수 있어요.
3. 메시지를 몇 개 보내요. 입력칸 위 막대에 남은 시간, **지금 답 받기**, **취소**가 보여요.
4. 막대의 ⚙ 버튼으로 빠른 설정을 열어요(대화·모양·기타로 묶여 있어요). 전체 설정은 **확장 → Double Text**에도 있어요.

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
- "문자 왔다" 알림을 켜면, 모드가 꺼져 있을 때 프롬프트에 고정 문구 한 줄이 들어가요. `[text start]` 줄은 화면에선 숨지만 저장된 답에는 남아서, AI도 대화 기록에서 봐요.
- 방마다 기억하는 건 그 채팅방 데이터에 확장 전용 표시 하나를 넣는 방식이에요(대화 내용은 안 건드려요). 이름을 바꾸거나 분기한 방도 이어지고, 그룹 채팅은 항상 꺼져 있어요.
- 프리셋 전환을 쓰면 문자를 켤 때(또는 문자가 켜진 방에 들어갈 때) 바꾸고, 끄거나 나올 때 되돌려요.
- 문자 중에 프리셋을 직접 바꿨다면, 끌 때 그 선택을 그대로 둬요.
- 선톡 받기는 실리태번 화면이 열려 있을 때만 보낼 수 있어요. 폰을 잠그거나 다른 앱으로 넘어가면(PC는 절전) 그동안은 못 보내고, 시간이 지났다면 보통 돌아왔을 때 와요(밀린 게 여러 개여도 한 번만). 입력칸에 글자를 치면 처음부터 다시 세요. 그룹 채팅, 짧은 대화, 답이나 다른 확장의 생성이 돌고 있을 때, 입력칸에 글자가 남아 있을 때는 오지 않아요. 선톡 한 번은 AI 답 한 번이라 그만큼 비용이 들어요. 선톡을 스와이프·재생성하면 다시 선톡으로 만들어져요.
- 빠른 설정의 "조용한 시간"은 3·5·10·30분 버튼을 누르거나 옆 칸에 1~180 사이 숫자를 직접 넣어요. "최대 횟수"는 1·2·3번(기본 1번), "다음 선톡"은 느긋하게(두 배씩 길게)·그대로·조급하게(반씩 짧게, 최소 1분)예요. "선톡 프사·이름"은 보이기(기본, 프사·이름부터 새로)·숨기기(위 말풍선에 이어 붙임, 앞 메시지 시간은 남음)예요. "선톡" 표시를 켜면 선톡 말풍선 위에 작은 글자가 붙어요(기본 꺼짐).
- "늦게 열었을 때: 알약으로 묻기"면, 방을 닫아 뒀거나 폰이 잠든 사이 선톡 시간이 된 경우 알약의 **받기**를 눌러야 와요. 글을 치면 알약이 사라지고 처음부터 다시 세요. ✕를 누르면 내가 보낼 때까지 선톡이 쉬어요. 받기를 누르면 AI가 몇 시간 지난 걸 알아서 캐릭터 반응과 인포블럭 시간도 그만큼 흘러가요. 장면을 그대로 이어 가고 싶으면 알약을 무시하고 보내면 돼요.
- 시간 줄은 실제 보낸 시각으로만 계산하고 AI에게는 알리지 않아요. 그래서 나중에 돌아와 이어 써도 이야기 속 시간이 갑자기 넘어가지 않아요.
- 내 이모지 반응은 메시지의 확장 데이터에 저장되고(답은 스와이프마다 따로), 같은 방이 다 열려 있는지 확인한 뒤 실리태번 저장 기능으로 바로 저장돼요. 답을 쓰는 중이거나 그룹 채팅이면 실리태번이 다음에 저장할 때 같이 저장돼요. 실리태번이 똑같은 순간에 저장하면, 그 순간 보낸 메시지가 평소보다 조금 늦게 저장될 수 있어요. 저장이 실리태번 무결성 검사에 걸린 상태(예: 같은 채팅을 다른 탭에서 바꿈)에서 방을 옮긴 뒤 경고창에 OVERWRITE를 입력하면, 실리태번은 그 순간 열린 방에 다시 저장해요. 덮인 파일은 백업이 남지만, 방을 옮긴 직후엔 OVERWRITE를 입력하지 마세요.
- 캐릭터 반응은 답 맨 앞의 `[react: …]` 표시예요(글 중간에 같은 글자가 나오면 그냥 글로 둬요). 메신저 화면에선 숨기지만 저장된 글에는 남아서, 다른 화면에선 보이고 AI도 기록에서 봐요. 반응을 단 뒤 그 메시지를 고치면 내 반응은 안 보여요(번역 화면으로 바뀌는 건 고친 걸로 안 쳐요). 0.1.16 전 채팅에서 문자 표시가 없는 메시지에는 반응을 달 수 없어요.
- 실시간 방은 답마다 AI에게 실제 시각을 알려서, 켜는 순간 이야기 속 시간(인포블럭 시간도)이 한 번 크게 넘어갈 수 있고, 몇 시간 뒤 돌아오면 그만큼 흘러가요. 요일·시각은 요청마다 AI 서비스로 가요(실시간으로 둔 방만). 기기의 시계와 시간대를 써요. 실시간 방에서는 날짜·시간이 "인포블럭에서"여도 시간 줄이 보여요.
- 메시지를 붙잡아 두는 동안에도 실리태번은 "생성 시작" 알림을 보내요. 그 알림에 반응하는 다른 확장은 답 없는 시작을 받을 수 있어요.
- 메시지 줄 자체에 붙은 테마 장식은 메시지 상자 안에서 숨겨요. 다른 확장이 같은 방식으로 메시지 줄에 그린 것도 상자 안에서는 같이 숨겨질 수 있어요.
- 답장 중에 기다리는 메시지는 보낼 때까지 이 브라우저에 보관돼요. 채팅방을 나갔다 돌아오면 입력칸으로 돌려놔요.
- 답장 중에 기다리는 메시지는 채팅방 이름으로 기억해요. 보내기 전에 방 이름을 바꾸면 입력칸에 돌려놓지 못해요.
- 짧은 대화나 문자를 끈 직후에는 최근 기록이 짧은 말투라서, RP 답이 1~2턴 정도 평소보다 짧게 나올 수 있어요.
- 문자 중에 주고받은 메시지에는 표시가 붙어서(글은 안 바뀌어요) 나중에도 상자 안에 보여요. 0.1.16 전 채팅은 답에만 표시가 있어서, 표시 있는 답 바로 앞의 내 메시지도 같이 상자에 넣어요.
- 내 메시지의 표시는 보낼 때 붙고, 채팅이 다음에 저장될 때(보통 답이 올 때) 같이 저장돼요.
- 0.1.16에서 "상황" 설정이 없어졌고, 0.1.20에서 예전 "그대로" 방식이 💬 짧은 대화로 돌아왔어요. 0.1.16 전에 짧은 대화로 주고받은 메시지는 모드 표시가 없어서 문자 상자로 보여요.
- 내 프사·이름 설정은 짧은 대화와 문자에 같이 적용돼요.

실리태번 1.19.1(staging)에서 시험했어요.
