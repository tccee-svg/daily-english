# The Daily English (web)

로그인 없이 바로 여는 The Daily English 웹판입니다. 매일 아침 영어 뉴스로 듣기 · 읽기 · 단어시험 · 작문을 하고, B2와 C1 중 수준을 고를 수 있어요.

- 웹판: https://rhombusbork.github.io/daily-english/
- AI 첨삭 · 단어 뜻 풀이 · BBC 기사로 수업 만들기는 Claude판에서: https://claude.ai/artifact/4PUtPWqja3MG454oMu3oyx

매일 오전 6시 40분 예약 작업이 새 호를 `data/days/<날짜>.json`에 넣고 이 저장소에 올립니다. 뉴스는 AP · Reuters · AFP 등의 기사에서 사실만 가져와 새 문장으로 다시 썼고, 각 호에 출처 링크가 있습니다.

`index.html`은 Claude판과 같은 화면이고, `shim.js`가 데이터 읽기와 브라우저 음성을 대신합니다.
