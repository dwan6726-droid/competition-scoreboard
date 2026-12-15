# 2인 대회 점수판
GitHub 새 저장소에 package.json, server.js, public 폴더를 올립니다.
Render에서 New > Web Service > GitHub 저장소 연결, Runtime Node, Build Command `npm install`, Start Command `npm start`.
Environment에 ADMIN_PASSWORD (강력한 비밀번호)를 설정합니다. 영구 저장을 위해 Render PostgreSQL을 생성하고 Internal Database URL을 DATABASE_URL에 설정합니다. 데이터베이스 없이 실행하면 서버 재시작 시 점수가 초기화됩니다. 무료 서비스는 절전 또는 DB 만료 정책이 있을 수 있습니다.
배포 URL을 관람자에게 공유합니다. 관리자는 같은 주소에서 관리자 버튼으로 로그인합니다. 동시에 한 관리자 연결만 허용됩니다. 연결이 끊기면 재로그인합니다.
