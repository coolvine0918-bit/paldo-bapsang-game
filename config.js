/**
 * 팔도 맛 기행 - 환경 설정 파일
 *
 * [구글 시트 연동 방법]
 * 1. 생성된 구글 시트(팔도 맛 기행 - 학생 기록표)에서 [확장 프로그램] -> [Apps Script]를 엽니다.
 * 2. google-apps-script.gs 파일의 내용을 복사해 붙여넣고 저장합니다.
 * 3. [배포] -> [새 배포] -> 유형: [웹 앱], 액세스 권한: [모든 사용자]로 배포합니다.
 * 4. 발급된 웹 앱 URL(https://script.google.com/macros/s/.../exec)을 아래 GOOGLE_SHEET_WEBAPP_URL에 붙여넣습니다.
 *
 * (참고) config.js를 수정하지 않고도 게임 주소 뒤에 ?sheet=웹앱URL 을 붙여 접속하면 바로 연동됩니다.
 */
window.PALDO_CONFIG = {
  GOOGLE_SHEET_WEBAPP_URL: "https://script.google.com/macros/s/AKfycbxyfIx4jqfuzCIGse_FBpSP1ed0XaYcxXA-9LJLOeo35gPXU0F7gWPST8ic6ZuqTZnsoA/exec",
  TIME_ATTACK_SECONDS: 300
};
