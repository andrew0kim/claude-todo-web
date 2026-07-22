# My Todo List

간단한 순수 HTML/CSS/JavaScript로 만든 할 일 목록(Todo List) 웹 애플리케이션입니다.

## 기능

- 할 일 추가 / 수정 / 삭제
- 완료 처리 (체크박스)
- 카테고리 분류: 🏠 개인, 📚 공부, 💼 업무, 🎮 취미
- 🔴 긴급 표시 및 긴급 항목 상단 정렬
- 마감일 설정 및 마감일 임박(오늘/내일/기한 초과) 강조
- 카테고리별 / 마감일별 필터링 탭
- 진행률 표시 바 (완료율에 따라 색상 변경)
- Supabase(PostgreSQL) `todo_tbl` 테이블을 이용한 데이터 저장 (기기/브라우저와 무관하게 유지)

## 사용 방법

별도의 설치나 빌드 과정 없이 `index.html` 파일을 브라우저로 열면 바로 사용할 수 있습니다. (인터넷 연결 필요)

```
git clone https://github.com/andrew0kim/claude-todo-web.git
cd claude-todo-web
# index.html 파일을 브라우저로 열기
```

## Supabase 연동

이 앱은 할 일 데이터를 브라우저 `localStorage`가 아닌 Supabase 데이터베이스에 저장합니다.

- 테이블: `todo_tbl` (`id`, `title`, `category`, `is_urgent`, `is_completed`, `due_date`, `created_at`)
- `app.js` 상단의 `SUPABASE_URL`, `SUPABASE_ANON_KEY` 값으로 클라이언트에서 직접 Supabase REST API에 접근합니다.
- 로그인 기능이 없는 개인용 앱이므로, `todo_tbl`에는 `anon` 역할에 대해 전체 CRUD를 허용하는 RLS 정책이 적용되어 있습니다. 여러 사용자가 데이터를 공유해도 되는 용도로만 사용하세요.

## 파일 구성

| 파일 | 설명 |
| --- | --- |
| `index.html` | 페이지 구조 및 마크업 |
| `style.css` | 스타일링 |
| `app.js` | 할 일 목록 로직 (상태 관리, 렌더링, 이벤트 처리) |

## 기술 스택

- HTML5
- CSS3
- Vanilla JavaScript (프레임워크 없음)
