# /notion-update-page

Notion 페이지 내용을 업데이트합니다.

## 사용법
```
/notion-update-page <페이지 URL 또는 ID>
```

## 동작
1. 페이지 URL/ID를 받아 현재 내용을 먼저 fetch
2. 사용자에게 변경할 내용 확인
3. `mcp__Notion__notion-update-page` 도구로 업데이트 (update_content 또는 insert_content 사용)
4. 성공 여부 반환

## 모드
- **append**: 기존 내용 뒤에 추가 (`insert_content`, position: end)
- **prepend**: 기존 내용 앞에 추가 (`insert_content`, position: start)
- **replace**: 특정 텍스트를 찾아 교체 (`update_content`)
- **전체 교체**: 페이지 전체 내용 교체 (`replace_content`)

## 예시
```
/notion-update-page https://notion.so/My-Page-abc123
```

$ARGUMENTS 를 페이지 URL 또는 ID로 사용하세요. 먼저 현재 내용을 fetch하고, 어떻게 수정할지 사용자에게 물어본 후 업데이트하세요.
