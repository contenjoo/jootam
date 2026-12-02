# 주탐 · Jootam

주탐은 학생이 AI 요약 없이 웹에서 원문을 찾아 읽고, 과제에 쓸 출처와 근거 문장을 기록하는 수업용 검색 페이지입니다. 휴대폰과 PC에서 로그인 없이 쓸 수 있습니다.

**[주탐 바로 쓰기](https://contenjoo.github.io/jootam/)** · [릴리스](https://github.com/contenjoo/jootam/releases) · [기여 안내](CONTRIBUTING.md) · [MIT 라이선스](LICENSE)

![정부기관 검색을 켜고 철새 이동 경로를 입력한 주탐 화면](docs/preview.png)

## 학생용 · 자료를 찾아 기록하기

1. **검색하기.** 예를 들어 검색창에 **철새 이동 경로**를 입력하고 **검색**을 누르세요. 기본 설정인 **정부기관만 검색**은 검색어에 `site:go.kr`을 붙입니다. 다른 출처도 살펴보려면 스위치를 꺼서 **전체 웹 검색**으로 바꾸세요.
2. **원문 읽기.** 검색 결과의 제목을 눌러 자료를 연 뒤, 원문 제목과 주소를 확인하고 내 답을 뒷받침하는 문장 한 개를 골라 두세요.
3. **출처 담기.** 같은 탭에서 원문을 읽었다면 브라우저의 뒤로 가기로 주탐까지 돌아오세요. 새 탭에서 읽었다면 원래 주탐 탭을 여세요. **내 조사 기록**을 펼치세요. **문서 제목**, **원문 주소**, **내 답의 근거가 되는 문장**을 채우고 **출처 담기**를 누르세요. **기관·작성자**는 선택 사항입니다.
4. **과제에 인용하기.** 담은 자료의 **출처 복사**를 누르면 근거 문장과 제목, 기관·작성자(입력한 경우), 원문 주소, 열람일을 함께 붙여 넣을 수 있습니다. 오타는 **수정 → 수정 저장**으로 고치세요. 수정하는 동안 작성 중이던 새 출처는 임시로 보관됩니다.
5. **기록 저장하기.** 자료를 모두 담았으면 탭을 닫기 전에 **조사 기록 저장 (.txt)**을 누르세요. 내려받은 파일에 각 자료의 제목, 원문 주소, 근거 문장이 함께 들어갑니다.

조사 기록은 브라우저 탭의 `sessionStorage`에 보관됩니다. 공용 기기에서는 사용을 마친 뒤 내려받은 파일과 방문 기록을 정리하세요. 주탐은 검색어, 검색 결과, 조사 기록을 AI 학습에 사용하지 않습니다. 검색하면 학생의 브라우저가 DuckDuckGo의 공개 검색 페이지로 직접 이동합니다. 운영자의 계정이나 API 키는 필요하지 않습니다. 주탐은 AI 기능을 끈 검색 주소와 엄격한 성인 콘텐츠 필터를 사용합니다. GitHub Pages는 보안을 위해 방문자의 IP 주소를 기록합니다. [DuckDuckGo 정책](https://duckduckgo.com/privacy) · [GitHub 정책](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement)

## 교사용 · 내 GitHub Pages 주소 만들기

공개 저장소는 GitHub 무료 계정으로 배포할 수 있습니다. 아래 과정은 선생님이 자신의 계정에 주탐을 복사해 별도 주소로 운영할 때 한 번만 하면 됩니다.

1. GitHub에 로그인해 **Fork → Create fork**를 눌러 내 계정에 저장소를 복사하세요. [주탐 Fork 열기](https://github.com/contenjoo/jootam/fork)
2. **내 계정에 복사된 저장소**의 **Actions** 탭을 여세요. 워크플로 활성화 안내가 보이면 **I understand my workflows, go ahead and enable them**을 누르세요.
3. 같은 저장소에서 **Settings → Pages → Build and deployment → Source**를 열고 **GitHub Actions**를 선택하세요.
4. **Actions → GitHub Pages → Run workflow**를 열고 브랜치 **main**을 선택한 뒤 **Run workflow**를 누르세요.
5. 실행 항목에 초록색 체크가 뜨면 **Settings → Pages → Visit site**를 누르세요. 열린 페이지 주소를 학생에게 공유하세요. 일반적인 주소 형식은 `https://계정명.github.io/저장소명/`입니다.

이후 `main`에 사이트 변경을 올리면 자동 배포됩니다. 링크 미리보기용 페이지와 이미지 주소는 배포할 저장소의 Pages 주소에 맞춰집니다. [GitHub Pages 공식 안내](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

## 로컬 실행

저장소 루트에서 아래 명령을 실행하고 브라우저에서 http://127.0.0.1:8000 을 엽니다. 앱에 별도 빌드 단계는 없습니다.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory public
```

## 코드 수정

화면과 검색 동작은 `public/index.html`에 있습니다. 인라인 CSS 또는 JavaScript를 수정하면 브라우저가 새 코드를 실행할 수 있도록 보안 정책 해시도 갱신하세요.

```sh
python3 scripts/csp.py --write
python3 scripts/csp.py
```

조사 기록을 바꿨다면 Google Chrome이 설치된 환경에서 뒤로 가기 후 기록이 유지되는지 검사할 수 있습니다.

```sh
npm install --no-save --package-lock=false playwright-core
node --test tests/notes-history.cjs
```

## 참여하기

수업 중 불편했던 점이나 개선 아이디어는 [이슈](https://github.com/contenjoo/jootam/issues)에 남겨 주세요. 화면, 코드, 사용 설명을 직접 개선하려면 [기여 안내](CONTRIBUTING.md)를 참고하세요.

## 라이선스

이 저장소의 파일은 MIT 라이선스를 따릅니다. 복사하거나 재배포할 때 저작권 표시와 라이선스 문구를 함께 제공하세요. [라이선스 전문](LICENSE)

만든 곳 · 오늘배움
