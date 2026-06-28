# /notion-fetch-page

Notion 페이지의 내용을 가져와 보여줍니다.

## 사용법
```
/notion-fetch-page <페이지 URL 또는 ID>
```

## 동작
1. 페이지 URL 또는 ID를 받아 `mcp__Notion__notion-fetch` 도구로 내용 가져오기
2. 제목, 마지막 수정일, 본문 내용을 마크다운으로 출력
3. 데이터베이스인 경우 스키마 정보도 함께 표시

## 예시
```
/notion-fetch-page https://notion.so/My-Page-abc123
/notion-fetch-page abc123def456
```

$ARGUMENTS 를 페이지 URL 또는 ID로 사용하여 Notion 페이지 내용을 가져오세요. URL/ID가 없으면 입력을 요청하세요.
