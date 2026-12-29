# 2027 새해 해돋이 소원 웹사이트

GitHub Pages 정적 사이트 + Supabase 데이터베이스로 동작하는 프로토타입입니다.

## 현재 포함된 기능
- 해돋이 해변 콘셉트의 반응형 메인 화면
- 캐릭터 자리 30개
- 닉네임(최대 12자), 소원(최대 80자) 입력
- 이미 등록된 캐릭터는 선택 불가
- 공개 소원 말풍선 및 참여 현황
- Supabase Realtime 구독으로 다른 방문자의 등록 내용 반영
- DB가 연결되지 않은 경우 브라우저 내 미리보기 모드

## 1. Supabase 연결
1. https://supabase.com 에서 프로젝트를 생성합니다.
2. 프로젝트의 SQL Editor에서 `supabase-setup.sql` 내용을 실행합니다.
3. Project Settings > API에서 Project URL과 anon/publishable key를 복사합니다.
4. `app.js` 맨 위의 `SUPABASE_URL`, `SUPABASE_ANON_KEY` 값을 교체합니다.
   - 브라우저에 공개되는 anon/publishable key만 사용하세요.
   - `service_role` 키는 절대 넣으면 안 됩니다.
5. Database > Replication에서 `new_year_wishes` 테이블의 Realtime 변경 이벤트가 활성화되어 있는지 확인합니다. 필요하면 Realtime 설정에서 해당 테이블을 켭니다.

## 2. GitHub Pages 배포
1. 저장소에 `index.html`, `style.css`, `app.js`, `supabase-setup.sql`, `README.md`를 업로드합니다.
2. GitHub 저장소 Settings > Pages로 이동합니다.
3. Build and deployment에서 Deploy from a branch를 선택합니다.
4. 배포할 브랜치(예: `main`)와 폴더(`/root`)를 선택하고 Save를 누릅니다.
5. 생성된 GitHub Pages 주소에서 테스트합니다.

## 공개 운영 전 확인할 점
- 현재 캐릭터는 별 모양의 임시 일러스트입니다. 공식 꿈별이 이미지로 교체하면 브랜드 일관성이 좋아집니다.
- 공개 입력창은 누구나 등록할 수 있으므로 운영 전 욕설/개인정보 필터, 신고·삭제를 위한 관리자 절차, CAPTCHA 또는 별도 서버 검증을 추가하는 것을 권장합니다.
- SQL 정책은 공개 읽기/등록만 허용하며 공개 수정/삭제는 허용하지 않습니다. 관리자는 Supabase 대시보드에서 관리할 수 있습니다.
- DB 연결 전 등록한 미리보기 데이터는 현재 브라우저 메모리에만 존재하며 공개되지 않습니다.
