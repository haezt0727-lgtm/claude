# /notion-search

Notion에서 페이지/데이터베이스를 검색합니다.

## 사용법
```
/notion-search <검색어>
```

## 동작
1. `mcp__Notion__notion-search` 도구로 검색어 전달
2. 결과 목록(제목, URL, 타입)을 표 형태로 출력
3. 원하는 페이지를 선택하면 내용 fetch

## 예시
```
/notion-search 프로젝트 회의록
/notion-search Tasks database
```

$ARGUMENTS 를 검색어로 사용하여 Notion을 검색하세요. 결과가 없으면 검색어를 다르게 시도해보라고 안내하세요.
