/**
 * Click Tracker - Google Apps Script
 * Google Sheetsにクリックデータを記録するWeb App
 *
 * セットアップ:
 * 1. Google Sheetsを新規作成
 * 2. 拡張機能 > Apps Script を開く
 * 3. このコードを貼り付けて保存
 * 4. デプロイ > 新しいデプロイ > ウェブアプリ
 *    - 実行するユーザー: 自分
 *    - アクセスできるユーザー: 全員
 * 5. デプロイURLをコピーしてconfig.jsに設定
 */

const SHEET_NAME = 'clicks';
const LINKS_SHEET_NAME = 'links';

function doGet(e) {
  return handleRequest(e);
}

function doPost(e) {
  return handleRequest(e);
}

function handleRequest(e) {
  const params = e.parameter;
  const action = params.action || 'track';

  try {
    if (action === 'track') {
      return trackClick(params);
    }
    if (action === 'stats') {
      return getStats(params);
    }
    if (action === 'links') {
      return getLinks();
    }
    return jsonResponse({ success: false, error: 'Unknown action' });
  } catch (error) {
    return jsonResponse({ success: false, error: error.message });
  }
}

function trackClick(params) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = getOrCreateSheet(ss, SHEET_NAME, [
    'timestamp', 'link_id', 'campaign', 'referrer',
    'user_agent', 'language', 'screen', 'country', 'ip'
  ]);

  const now = new Date();
  const row = [
    Utilities.formatDate(now, 'Asia/Tokyo', 'yyyy-MM-dd HH:mm:ss'),
    params.id || '',
    params.campaign || '',
    params.referrer || '',
    params.ua || '',
    params.lang || '',
    params.screen || '',
    getCountryFromTimezone(params.tz || ''),
    ''
  ];

  sheet.appendRow(row);

  updateLinkStats(ss, params.id || '');

  return jsonResponse({ success: true, tracked: true });
}

function updateLinkStats(ss, linkId) {
  if (!linkId) return;

  const clickSheet = ss.getSheetByName(SHEET_NAME);
  if (!clickSheet) return;

  const data = clickSheet.getDataRange().getValues();
  const totalClicks = data.filter(function(row) {
    return row[1] === linkId;
  }).length;

  const today = Utilities.formatDate(new Date(), 'Asia/Tokyo', 'yyyy-MM-dd');
  const todayClicks = data.filter(function(row) {
    return row[1] === linkId && String(row[0]).indexOf(today) === 0;
  }).length;

  const linksSheet = getOrCreateSheet(ss, LINKS_SHEET_NAME, [
    'link_id', 'total_clicks', 'today_clicks', 'last_click', 'created_at'
  ]);

  const linksData = linksSheet.getDataRange().getValues();
  var found = false;

  for (var i = 1; i < linksData.length; i++) {
    if (linksData[i][0] === linkId) {
      linksSheet.getRange(i + 1, 2).setValue(totalClicks);
      linksSheet.getRange(i + 1, 3).setValue(todayClicks);
      linksSheet.getRange(i + 1, 4).setValue(
        Utilities.formatDate(new Date(), 'Asia/Tokyo', 'yyyy-MM-dd HH:mm:ss')
      );
      found = true;
      break;
    }
  }

  if (!found) {
    var now = Utilities.formatDate(new Date(), 'Asia/Tokyo', 'yyyy-MM-dd HH:mm:ss');
    linksSheet.appendRow([linkId, totalClicks, todayClicks, now, now]);
  }
}

function getStats(params) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var clickSheet = ss.getSheetByName(SHEET_NAME);

  if (!clickSheet || clickSheet.getLastRow() <= 1) {
    return jsonResponse({ success: true, data: { total: 0, links: {} } });
  }

  var data = clickSheet.getDataRange().getValues();
  var headers = data[0];
  var rows = data.slice(1);

  var linkId = params.id || null;
  var days = parseInt(params.days || '30', 10);
  var cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);

  var filtered = rows.filter(function(row) {
    var rowDate = new Date(row[0]);
    var matchDate = rowDate >= cutoff;
    var matchId = linkId ? row[1] === linkId : true;
    return matchDate && matchId;
  });

  var linkStats = {};
  filtered.forEach(function(row) {
    var id = row[1];
    if (!linkStats[id]) {
      linkStats[id] = { total: 0, daily: {} };
    }
    linkStats[id].total++;
    var day = String(row[0]).substring(0, 10);
    linkStats[id].daily[day] = (linkStats[id].daily[day] || 0) + 1;
  });

  return jsonResponse({
    success: true,
    data: {
      total: filtered.length,
      period_days: days,
      links: linkStats
    }
  });
}

function getLinks() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var linksSheet = ss.getSheetByName(LINKS_SHEET_NAME);

  if (!linksSheet || linksSheet.getLastRow() <= 1) {
    return jsonResponse({ success: true, data: [] });
  }

  var data = linksSheet.getDataRange().getValues();
  var links = data.slice(1).map(function(row) {
    return {
      link_id: row[0],
      total_clicks: row[1],
      today_clicks: row[2],
      last_click: row[3],
      created_at: row[4]
    };
  });

  return jsonResponse({ success: true, data: links });
}

function getOrCreateSheet(ss, name, headers) {
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length)
      .setFontWeight('bold')
      .setBackground('#4285f4')
      .setFontColor('#ffffff');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function getCountryFromTimezone(tz) {
  var tzMap = {
    'Asia/Tokyo': 'JP',
    'America/New_York': 'US',
    'America/Los_Angeles': 'US',
    'Europe/London': 'GB',
    'Asia/Shanghai': 'CN',
    'Asia/Seoul': 'KR'
  };
  return tzMap[tz] || tz || 'Unknown';
}

function jsonResponse(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
