/**
 * Click Tracker - Core Tracking Logic
 * クリックデータを収集してGASに送信し、リダイレクトする
 */

/**
 * URLパラメータからlinkIdを取得
 * @returns {string}
 */
const getLinkId = () => {
  const params = new URLSearchParams(window.location.search);
  return params.get('id') || '';
};

/**
 * リンク設定を取得
 * @param {string} linkId
 * @returns {Object|null}
 */
const getLinkConfig = (linkId) => {
  const links = TRACKER_CONFIG.links;
  return links[linkId] || null;
};

/**
 * トラッキングデータを収集
 * @param {string} linkId
 * @returns {Object}
 */
const collectData = (linkId) => {
  const linkConfig = getLinkConfig(linkId);
  return Object.freeze({
    id: linkId,
    campaign: linkConfig ? linkConfig.campaign : '',
    referrer: document.referrer || '',
    ua: navigator.userAgent || '',
    lang: navigator.language || '',
    screen: `${screen.width}x${screen.height}`,
    tz: Intl.DateTimeFormat().resolvedOptions().timeZone || ''
  });
};

/**
 * Beacon APIでデータ送信（フォールバック: Image pixel）
 * @param {string} url
 * @param {Object} data
 * @returns {boolean} 送信成功フラグ
 */
const sendBeacon = (url, data) => {
  const queryString = new URLSearchParams({ action: 'track', ...data }).toString();
  const fullUrl = `${url}?${queryString}`;

  // Beacon API優先
  if (navigator.sendBeacon) {
    return navigator.sendBeacon(fullUrl);
  }

  // フォールバック: Image pixel
  const img = new Image();
  img.src = fullUrl;
  return true;
};

/**
 * GASにトラッキングデータを送信
 * @param {Object} data
 */
const sendTracking = (data) => {
  const gasUrl = TRACKER_CONFIG.GAS_URL;

  if (!gasUrl || gasUrl === 'YOUR_GAS_WEB_APP_URL_HERE') {
    // GAS未設定の場合はスキップ
    return;
  }

  try {
    sendBeacon(gasUrl, data);
  } catch (error) {
    // 送信失敗はサイレントに無視（リダイレクトを妨げない）
    void error;
  }
};

/**
 * 指定URLへリダイレクト
 * @param {string} url
 */
const redirect = (url) => {
  setTimeout(() => {
    window.location.replace(url);
  }, TRACKER_CONFIG.REDIRECT_DELAY_MS);
};

/**
 * エラー時のフォールバック表示
 * @param {string} linkId
 */
const showError = (linkId) => {
  const el = document.getElementById('status');
  if (el) {
    el.textContent = `リンクが見つかりません: ${linkId || '(未指定)'}`;
  }
};

/**
 * メイン初期化処理
 */
const init = () => {
  const linkId = getLinkId();
  const linkConfig = getLinkConfig(linkId);

  if (!linkConfig) {
    showError(linkId);
    return;
  }

  // データ収集・送信
  const data = collectData(linkId);
  sendTracking(data);

  // リダイレクト実行
  redirect(linkConfig.url);
};

// DOMContentLoadedで実行
document.addEventListener('DOMContentLoaded', init);
