# 주탐

학생이 웹에서 원문을 찾아 읽고, 출처와 근거 문장을 기록하는 수업용 검색 페이지입니다. 로그인이나 API 키 없이 쓸 수 있습니다. [주탐 열기](https://jooquest.contenjoo.workers.dev/)

## 수업에서 쓰기

1. 조사할 주제를 입력합니다. 기본 설정에서는 검색어에 `site:go.kr`을 붙여 정부기관 자료를 찾습니다. 스위치를 끄면 전체 웹을 검색합니다.
2. 검색 결과에서 원문을 읽은 뒤 주탐으로 돌아옵니다. **내 조사 기록**에 문서 제목, 원문 주소, 근거 문장을 담습니다. 작성 기관이나 저자도 함께 적을 수 있습니다.
3. 조사 기록을 텍스트 파일로 저장합니다. 기록은 브라우저 탭의 `sessionStorage`에 보관되므로 공용 기기에서는 파일과 방문 기록을 정리하세요.

검색어는 브라우저에서 DuckDuckGo의 AI 기능을 끈 검색 주소로 직접 전달되며 엄격한 성인 콘텐츠 필터를 요청합니다. 필터가 모든 결과의 적합성을 보장하지는 않습니다. 주탐은 검색어, 검색 결과, 조사 기록을 AI 학습에 사용하지 않습니다. 외부 검색과 접속 정보 처리에는 각 서비스의 정책이 적용됩니다. [DuckDuckGo 정책](https://duckduckgo.com/privacy) · [Cloudflare 정책](https://www.cloudflare.com/privacypolicy/)

## 로컬 실행

저장소 루트에서 아래 명령을 실행하고 브라우저에서 http://127.0.0.1:8000 을 엽니다. 앱에 별도 빌드 단계는 없습니다.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory public
```

## 수정과 배포

화면과 검색 동작은 `public/index.html`에 있습니다. 인라인 CSS 또는 JavaScript를 수정하면 브라우저가 새 코드를 실행할 수 있도록 보안 정책 해시도 갱신하세요.

```sh
python3 scripts/csp.py --write
python3 scripts/csp.py
```

Cloudflare Workers Static Assets에 배포하려면 `wrangler.json`의 `name`을 자신의 Worker 이름으로 설정하고, Node.js가 설치된 환경에서 다음 명령을 실행합니다.

```sh
npx wrangler@4 login
npx wrangler@4 deploy
```

배포 주소가 정해지면 `public/index.html`의 `og:url`과 `og:image`를 새 주소로 바꾸고 다시 배포하세요. 다른 정적 호스팅에서도 `public/` 폴더를 제공할 수 있습니다. 그 경우 `public/_headers`의 보안 정책을 해당 서버에 적용하고 개인정보 안내의 호스팅사도 수정하세요. Python 개발 서버는 이 헤더 파일을 자동으로 적용하지 않습니다.

## 라이선스

오늘배움이 공개한 이 저장소의 파일은 MIT 라이선스를 따릅니다. 복사하거나 재배포할 때 저작권 표시와 라이선스 문구를 함께 제공하세요. [라이선스 전문](LICENSE)
