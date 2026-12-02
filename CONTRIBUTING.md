# 주탐에 기여하기

수업에서 어떤 자료를 찾고 있었는지, 어느 단계에서 막혔는지를 알려 주세요. 검색 범위, 출처를 담는 화면, 사용 설명에 관한 제안은 [GitHub 이슈](https://github.com/contenjoo/jootam/issues/new)로 받습니다. 오류를 제보할 때는 사용한 브라우저, 다시 해 볼 수 있는 순서, 기대한 결과와 실제 결과를 적어 주세요. 예시는 가상의 검색어나 조사 기록으로도 충분합니다.

## 코드를 바꾸려면

1. 저장소를 포크하고 새 브랜치에서 변경하세요. 화면과 검색 동작은 `public/index.html`에 있습니다.
2. 인라인 CSS나 JavaScript를 바꿨다면 `python3 scripts/csp.py --write`로 보안 정책 해시를 갱신한 뒤 `python3 scripts/csp.py`로 확인하세요.
3. 저장소 루트에서 `python3 -m http.server 8000 --bind 127.0.0.1 --directory public`을 실행하고 http://127.0.0.1:8000 에서 바꾼 부분을 확인하세요. 검색을 바꿨다면 두 검색 범위를, 조사 기록을 바꿨다면 출처 담기와 텍스트 파일 저장을 시험해 보세요.
4. 원본 저장소의 `main`을 대상으로 Pull Request를 열고 무엇을 바꿨는지와 어떻게 확인했는지 적어 주세요.

수업 예시와 GitHub Pages에 직접 배포하는 방법은 [사용 안내](README.md)에 있습니다.
