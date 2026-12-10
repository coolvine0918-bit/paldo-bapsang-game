/**
 * 팔도 맛 기행 - 학생 기록 Google Sheets 자동 저장용 Apps Script
 *
 * [설정 방법]
 * 1. "팔도 맛 기행 - 학생 기록표" 구글 시트 상단 메뉴 [확장 프로그램] -> [Apps Script] 클릭
 * 2. 기존 코드를 모두 지우고 이 파일의 내용을 그대로 붙여넣기 후 저장 (Ctrl+S)
 * 3. 오른쪽 상단 [배포] -> [새 배포] 클릭
 * 4. 톱니바퀴 아이콘 -> [웹 앱] 선택
 *    - 다음 사용자 권한으로 실행: 나
 *    - 액세스 권한이 있는 사용자: 모든 사용자
 * 5. [배포] 클릭 후 권한 승인 -> 생성된 웹 앱 URL을 config.js의 GOOGLE_SHEET_WEBAPP_URL에 입력
 */

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    const timestamp = Utilities.formatDate(new Date(), "Asia/Seoul", "yyyy-MM-dd HH:mm:ss");

    sheet.appendRow([
      timestamp,
      data.studentName || "미입력",
      data.modeLabel || "",
      data.rank || "",
      Number(data.totalScore) || 0,
      Number(data.quizScore) || 0,
      Number(data.bapsangScore) || 0,
      Number(data.timeBonus) || 0,
      data.solvedText || "0/20",
      Number(data.accuracy) || 0,
      Number(data.maxCombo) || 0,
      data.elapsedText || "00:00",
      data.bapsangTitle || ""
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: err.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  return ContentService
    .createTextOutput(JSON.stringify({
      ok: true,
      message: "팔도 맛 기행 기록 서버가 정상 작동 중입니다."
    }))
    .setMimeType(ContentService.MimeType.JSON);
}
