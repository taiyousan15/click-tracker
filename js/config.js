/**
 * Click Tracker - Configuration
 * リンク設定とGoogle Apps Script URLを管理
 */
const TRACKER_CONFIG = Object.freeze({
  // Google Apps Script Web App URL（デプロイ後に設定）
  GAS_URL: 'https://script.google.com/macros/s/AKfycbzUR6l6-COYVASpJKaYWsN8waa6i1yXdDxg3jRPBQ7VoEMdI44JZlkgl85XaFMgzjWl/exec',

  // リダイレクト遅延（ミリ秒）- トラッキング送信の猶予
  REDIRECT_DELAY_MS: 300,

  // リンク定義: id -> { url, name, campaign }
  links: Object.freeze({
    'ai-marketing': {
      url: 'https://cyn.lpro-pm3.com/mem/access',
      name: 'AI自動化マーケティング革命 - メイン',
      campaign: 'utage-lp-main'
    },
    'ai-marketing-2': {
      url: 'https://cyn.lpro-pm3.com/mem/access',
      name: 'AI自動化マーケティング革命 - CTA2',
      campaign: 'utage-lp-cta2'
    },
    'ai-marketing-3': {
      url: 'https://cyn.lpro-pm3.com/mem/access',
      name: 'AI自動化マーケティング革命 - CTA3',
      campaign: 'utage-lp-cta3'
    },
    'ai-marketing-footer': {
      url: 'https://cyn.lpro-pm3.com/mem/access',
      name: 'AI自動化マーケティング革命 - フッター',
      campaign: 'utage-lp-footer'
    }
    // 新しいリンクをここに追加:
    // 'link-id': {
    //   url: 'https://destination.com',
    //   name: '表示名',
    //   campaign: 'キャンペーン名'
    // }
  })
});
