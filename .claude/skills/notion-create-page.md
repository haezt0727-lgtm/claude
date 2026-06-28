# /notion-create-page

Notion에 새 페이지를 생성합니다.

## 사용법
```
/notion-create-page [제목] [부모 페이지 URL 또는 ID]
```

## 동작
1. 제목과 부모 위치를 파악 (없으면 질문)
2. 부모 ID가 있으면 해당 페이지 아래에 생성, 없으면 워크스페이스 최상위에 생성
3. `mcp__Notion__notion-create-pages` 도구로 페이지 생성
4. 생성된 페이지 URL 반환

## 예시
```
/notion-create-page 주간 회의록
/notion-create-page "2024 로드맵" https://notion.so/...
```

$ARGUMENTS 를 분석하여:
- 첫 번째 인자를 페이지 제목으로 사용
- 두 번째 인자(있으면)를 부모 페이지로 사용
- 인자가 없으면 제목을 물어본 후 페이지를 생성하세요.
