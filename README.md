# 원스 다이브

원먼스 다이빙&투어의 상담용 웹사이트입니다. React와 Vite로 만들었고 Vercel Functions, Firebase Authentication, Cloud Firestore를 사용합니다. 결제나 예약 확정은 사이트에서 처리하지 않습니다.

## 실행과 배포

Node.js 22 LTS 또는 20.19 이상에서 실행합니다.

### Firebase 환경변수

로컬에서는 프로젝트 루트의 `.env`를 사용합니다. 새로 복제한 경우 `.env.example`을 `.env`로 복사하고 Firebase 콘솔의 프로젝트 설정 → 내 앱 → 웹 앱 SDK 설정에서 6개 값을 채우세요. 실제 값을 담은 `.env`와 로컬 Firebase CLI 설정 `.firebaserc`는 Git에서 제외합니다.

Vercel에서 프로젝트를 가져올 때 Environment Variables에 `.env`의 여섯 줄을 붙여넣으세요. 기존 프로젝트는 Settings → Environment Variables에서 Production과 필요한 Preview 환경에 같은 이름으로 등록하고 다시 배포하세요. 캘린더 서버 함수도 `VITE_FIREBASE_PROJECT_ID`를 사용합니다. 필수 변수 누락 시 빌드가 중단됩니다.

`VITE_` 변수는 브라우저용 번들에 포함됩니다. 관리자 비밀번호나 서비스 계정 개인 키를 이 파일에 넣지 마세요. 데이터 접근 권한은 Firestore 규칙에서 제어합니다.

### 실행 명령

```sh
npm ci
npm run dev
npm test
npm run build
npm run preview
```

[Vercel 가져오기](https://vercel.com/new) 또는 Vercel 대시보드의 Add New → Project에서 기존 GitHub 저장소 `Leeseryong88/onemonth`를 **Import**합니다. 루트 폴더에서 Vite를 선택하고 나머지는 기본값으로 배포합니다. 브랜치는 main, 빌드는 npm run build, 출력은 dist입니다. 지원하는 서버리스 함수는 api/calendar.js와 api/videos.js입니다. 정적 dist 폴더만 업로드하면 피드 API가 빠집니다. Firebase 웹 앱은 src/db.js에서 환경변수를 읽습니다.

배포 후 실제 도메인을 Firebase Authentication → Settings → Authorized domains에 추가하고 /admin, /courses/basic 등 주소를 직접 열어 확인합니다. 추후 Firestore 규칙 변경은 해당 프로젝트에서 `firebase deploy --only firestore:rules --project <프로젝트-ID>`로 적용합니다. Firebase Hosting은 사용하지 않습니다.

## 최초 관리자 지정

1. [Firebase Authentication 사용자](https://console.firebase.google.com/)에서 이메일·비밀번호 방식으로 운영자 계정을 만들고 사용자 UID를 복사합니다.
2. [Firestore 데이터](https://console.firebase.google.com/)에서 **admins** 컬렉션을 만듭니다. 문서 ID에는 위 UID를 그대로 넣고 예를 들어 label 문자열을 운영자로 입력해 저장합니다. 이메일이 아닌 UID가 문서 ID입니다.
3. 사이트의 **/admin**에서 그 계정으로 로그인합니다. 관리자 권한을 해제할 때는 해당 admins 문서를 삭제합니다. 운영자는 본인 계정만 사용하세요. Firebase 로그인만 성공한 일반 계정에는 관리자 권한이 없습니다.

## 관리자 빠른 안내

관리자 화면에서 PC는 왼쪽 메뉴, 휴대폰은 상단의 진한 남색 메뉴를 사용합니다. 저장을 누르면 변경 내용이 바로 공개됩니다.

- **사진** → **추가**에서 풀장 또는 바다를 고른 후 기기 사진을 선택하거나 끌어 놓습니다. 한 번에 최대 20장까지 순서를 바꿔 저장할 수 있습니다. 대표 사진과 배너는 한 장씩 지정합니다. 사진 보관함에서 기존 업로드 또는 기본 사진을 다시 사용할 수 있습니다. 파일당 35MB 이내, 브라우저에서 열리는 JPG, PNG, WebP 등을 지원합니다. 긴 변 2160px 이내, 결과물 3MB 이하로 최적화합니다. 원본과 위치 메타데이터는 전송하지 않습니다.
- **메인 슬라이드**에서 사진, 두 줄 제목, 소개, 버튼, 연결 페이지를 설정합니다. 1~5장까지 지원하며 목록 화살표로 순서를 바꿉니다. **홈·소개글**, **서비스 카드**, **선택 이유**, **페이지 배너**, **수강 후기**, **자주 묻는 질문**을 각각 편집할 수 있습니다.
- **캘린더**에서 날짜 → **이 날짜에 추가** → 종류와 시간 → **저장**을 선택합니다. 시간대 버튼과 매주 최대 12회 반복을 지원합니다. 종료일을 지정하면 해당 기간 전체에 표시합니다. 반복은 개별 일정으로 등록되어 각 회차를 따로 수정할 수 있습니다. **일정 목록**에서는 여러 달의 직접 등록한 일정을 검색합니다.
- **투어**에서 출발·귀국일, 모집 상태, 사진, 정원, 현재 인원 등을 입력합니다. 날짜를 정하지 않았다면 안내 문구만 입력할 수 있습니다. 사이트 캘린더 자동 표시는 Google 캘린더에 따로 쓰지 않습니다. 투어를 복제할 때 날짜와 예약 인원은 초기화됩니다.
- 갤러리나 투어 항목에서 사진을 빼도 업로드된 파일은 보관함에 남습니다. 업로드 도중 문제가 생긴 경우 저장 전에 올라간 사진을 보관함에서 확인하세요. 사용하지 않는 사진은 보관함 휴지통으로 삭제할 수 있습니다. 업로드는 공개할 권리가 있는 사진에만 사용하세요.
- Cloud Storage의 site-media 폴더에서 개별 사진은 공개 조회되며 목록·등록·삭제는 기존 관리자만 가능합니다. 새 프로젝트에서는 Firebase Storage를 준비하고 `firebase deploy --only storage --project <프로젝트-ID>`로 규칙을 배포합니다. 서비스 간 규칙 조회를 요청하면 Firebase Storage 서비스 계정에 Firestore 규칙 조회 역할이 있어야 합니다.

## 운영 방법

- **과정·가격**, **투어**, **강사**, **공지**, **사진**, **캘린더**에서 등록·변경·삭제합니다. 저장 즉시 공개됩니다. 초기 자료는 src/data.js와 src/content.js, 최초 저장 이후에는 Firestore site/public 문서가 기준입니다. 동시에 편집하면 나중에 저장하는 편집자에게 충돌을 알립니다. 여러 문단은 줄바꿈으로 입력합니다. 등록된 사진이 없는 경우 보관함의 기본 이미지를 골라 사용할 수 있습니다. 개인정보나 비공개 링크를 공개 설정에 저장하지 마세요.
- **연결·사이트 정보**에서 카카오톡 채팅 URL, 캘린더 ID, 스마트스토어, 기사, 회원 기준, 촬영 가격 및 사업자 정보를 설정합니다. 채팅 URL을 비워 두면 양식과 인스타그램 DM을 안내합니다. 관리자가 직접 입력한 캘린더 일정도 제공됩니다.
- Google Calendar에서 수업 일정, 수업 가능, 투어 일정, 수업 불가용 캘린더 4개를 별도로 만들고 각각 전체 일정 세부정보를 공개합니다. 각 캘린더 설정 → 캘린더 통합에서 **캘린더 ID**를 복사합니다. 비공개 iCal 주소나 API 키를 입력하지 마세요. 공개 ICS의 제목과 시각만 표시하며 메모는 노출하지 않습니다. 캘린더 자체가 공개되므로 수강생 이름이나 연락처를 제목·메모에 적지 마세요. 사이트는 한국 시간으로 표시하며 Vercel 캐시는 3분입니다. Google 자체 피드 갱신 시간이 더 걸릴 수 있습니다.
- **상담 문의**에서 처리 여부를 변경하고 상담 종료 후 30일 이내 수동 삭제합니다. 새로운 문의는 관리자 화면에 실시간으로 들어옵니다. 이메일이나 카카오 알림 발송은 하지 않습니다. 공개 접수 스팸이 발생하면 Firebase App Check 등을 추가로 구성하세요.
- 모집 중인 투어는 홈에 최대 3개 표시됩니다. 모집 중인 항목이 없을 때에는 오픈 예정 및 지난 투어를 구분해 함께 소개합니다. 확정되지 않은 출발 연도, 금액과 잔여석은 실제 확인 후 입력하세요. 모집 중이며 잔여석이 있는 투어의 신청 양식에는 취소 규정 동의가 필요합니다.
- 유튜브 피드는 원먼스 채널에서 3개를 불러옵니다. 접근이 제한되면 확인한 기존 영상 3개를 보여줍니다. 네이버 블로그는 src/Stories.jsx에 직접 선별한 원문 3개를 연결합니다.
- 첫 화면과 일부 서비스·투어 사진은 생성한 홍보용 이미지입니다. 실제 사진은 참고자료에서 발췌했고 수강 후기는 제공된 자료에서 인용했습니다. 강사 개인 사진, 투어별 실제 사진과 운영 세부 정보는 관리자에서 변경할 수 있습니다. 공개 전에 사진 사용 권한, 연락처, 누락된 신고번호, 환불 및 개인정보처리방침 초안을 실제 운영 기준과 대조해 주세요.

## 검증

`npm test`는 날짜 경계, 반복 일정, 비공개 일정과 메모 제외, 종일 투어를 검증합니다. Firebase CLI, JDK 21과 Playwright Chromium을 설치한 환경에서는 다음 명령으로 실제 서비스와 분리된 관리자 흐름 테스트도 실행할 수 있습니다.

```sh
npx playwright install chromium --only-shell
firebase emulators:exec --project demo-ones-dive --only auth,firestore,storage "node tests/flows.mjs"
```

Windows 독립 실행형 Firebase CLI가 자체 Node를 사용해 ES 모듈 오류가 나면 위 명령의 node를 C:/Progra~1/nodejs/node.exe로 바꿉니다. 에뮬레이터에만 가상 계정과 문의를 생성합니다. npm의 @grpc/grpc-js 버전 고정은 Firebase 하위 의존성 보안 수정용입니다.

## 자료

[대표 인터뷰](https://www.themosttimes.co.kr/56090) · [네이버 블로그](https://blog.naver.com/onemonth_1212) · [유튜브](https://www.youtube.com/@onemonth1212) · [AIDA 교육](https://education.aidainternational.org/) · [PADI](https://www.padi.com/) · [DAN 비행 지침](https://dan.org/health-medicine/health-resources/diseases-conditions/flying-after-diving/) · [Pretendard](https://github.com/orioncactus/pretendard)
