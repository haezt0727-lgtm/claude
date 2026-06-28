# /notion-daily-note

오늘 날짜의 일일 노트 페이지를 Notion에 생성합니다.

## 사용법
```
/notion-daily-note [부모 페이지 URL 또는 ID]
```

## 동작
1. 오늘 날짜를 `YYYY-MM-DD (요일)` 형식으로 확인
2. 부모 페이지가 지정되면 해당 위치에, 없으면 워크스페이스 최상위에 생성
3. 아래 템플릿으로 페이지 생성:

```markdown
## 오늘의 목표
- 

## 회의 및 일정
- 

## 완료한 일
- 

## 메모
```

4. 생성된 페이지 URL 반환

## 예시
```
/notion-daily-note
/notion-daily-note https://notion.so/my-journal-page-id
```

$ARGUMENTS 가 있으면 부모 페이지 ID로 사용하세요. 오늘 날짜(YYYY-MM-DD, 한국 시간 기준)로 제목을 설정하고 위 템플릿 내용으로 Notion 페이지를 생성하세요.
