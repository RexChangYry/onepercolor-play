// Only the public web build loads this module. Group membership and opt-in are managed by Google.
(() => {
  'use strict';
  const app = document.getElementById('app');
  // This small web-only script runs before the game and its locale tables.
  const requested = new URLSearchParams(location.search).get('lang');
  const initial = requested && requested !== 'auto' ? requested : navigator.languages?.[0] || navigator.language;
  const locale = () => typeof uiWords === 'function' ? document.documentElement.lang :
    (/^zh\b/i.test(initial) ? 'zh-Hans' : 'en');
  const language = (cn, en) => typeof uiWords === 'function' ? uiWords(cn, en) : (locale() === 'zh-Hans' ? cn : en);
  const isInvite = () => /^#android(?:$|[?&])/i.test(location.hash);
  const routes = [
    'https://groups.google.com/g/wefunly-onepercolor',
    'https://play.google.com/apps/testing/com.wefunly.onepercolor',
    'https://play.google.com/store/apps/details?id=com.wefunly.onepercolor'
  ];
  const modal = document.createElement('dialog');
  modal.id = 'opc-test';
  modal.setAttribute('aria-labelledby','opc-title');
  document.body.append(modal);
  const arrow = '<svg aria-hidden="true" viewBox="0 0 20 20" width="18" height="18"><path d="M5 15 15 5M5 5h10v10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  let launcher, displayedLanguage, deferredIntro = false;
  // Reading the invitation must not mark the Chinese opening film as watched.
  function deferIntro() {
    if (modal.open && typeof bayFilm !== 'undefined' && bayFilm && !bayFilm.replay) {
      bayFinish(false);
      deferredIntro = true;
    }
  }
  modal.addEventListener('close', () => {
    if (deferredIntro && !modal.open) {
      deferredIntro = false;
      bayMount();
    }
  });
  function dismiss(play) {
    if (isInvite()) {
      const path = location.pathname + location.search;
      // Back from a web trial should lead to the same signup instructions.
      if (play) history.pushState(history.state, '', path);
      else history.replaceState(history.state, '', path);
    }
    modal.close();
    if (launcher?.isConnected) launcher.focus({preventScroll:true});
  }
  function showSteps() {
    if (modal.open && displayedLanguage === locale()) return;
    displayedLanguage = locale();
    const t = language;
    // Use the app artwork even when the browser badges the current tab.
    const icon = document.querySelector('link[rel="apple-touch-icon"]');
    const title = displayedLanguage === 'en' ? 'Join the Android beta' :
      t('报名参加安卓封测','Install the Android beta');
    const browserPlay = displayedLanguage === 'en' ? 'Play in browser' :
      t('网页试玩','Web') + (displayedLanguage.startsWith('zh') ? '' : ' · ' + t('返回游戏首页','Back to the game'));
    const steps = [
      [t('加入测试群组','Join the test group'), t('在 Google 群组页面点「加入群组」','Choose “Join group” in Google Groups.')],
      [t('成为测试人员','Become a tester'), t('在 Google Play 页面确认加入测试','Open this link and confirm on Google Play.')],
      [t('从 Google Play 安装','Install on Google Play'), t('完成前两步后，在安卓手机上点「安装」','After steps 1 and 2, open the store.')]
    ];
    modal.innerHTML = '<div class="opc-heading">' +
      (icon ? '<img alt="" src="' + icon.href + '" width="50" height="50">' : '') +
      '<div><small>One Per Color</small><h2 id="opc-title">' + title + '</h2></div>' +
      '<button type="button" class="opc-close" aria-label="' + t('关闭','Close') + '">×</button></div>' +
      '<div class="opc-sheet"><p>' + t('请用安卓手机上的同一个 Google Play 账号完成三步。每步完成后回到这里。','Use the same Google Play account as on your Android phone. Return here after each step.') + '</p>' +
      '<ol>' + steps.map(([title, hint],i) =>
        '<li><a href="' + routes[i] + '" target="_blank" rel="noopener noreferrer"' + (i===0?' autofocus':'') + '><strong>' + (i+1) +
        '</strong><span><b>' + title + '</b><small>' + hint + '</small></span>' + arrow + '</a></li>').join('') +
      '</ol><p class="opc-info">' +
      t('请连续参加 14 天，分几天试玩并反馈。若商店提示游戏不可用，请核对账号和前两步，稍后重试。网页试玩不计入封测。','Please stay opted in for 14 days, play on different days and share feedback. If the store is unavailable, check steps 1–2 and your account, then retry. Web play doesn’t count.') +
      '</p><button type="button" class="opc-return"><svg aria-hidden="true" viewBox="0 0 16 16" width="15" height="15"><path d="M3 2v12l10-6Z" fill="currentColor"/></svg>' + browserPlay + '</button></div>';
    modal.querySelector('.opc-close').addEventListener('click', () => dismiss(false));
    modal.querySelector('.opc-return').addEventListener('click', () => dismiss(true));
    if (!modal.open) modal.showModal();
    deferIntro();
    modal.scrollTop = 0;
  }
  modal.addEventListener('cancel', e => { e.preventDefault(); dismiss(false); });
  // Do not pass Escape or undo shortcuts through to the game underneath.
  modal.addEventListener('keydown', e => e.stopPropagation());
  function decorate() {
    deferIntro();
    const start = app.querySelector('.home .hometail [data-act="continue"]');
    if (!start) return;
    if (start.closest('.home').querySelector('.opc-join')) return;
    const invite = document.createElement('button');
    invite.type = 'button';
    invite.className = 'action opc-join';
    invite.setAttribute('aria-haspopup','dialog');
    invite.setAttribute('aria-controls','opc-test');
    invite.innerHTML = '<svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24"><path d="M12 3v12m-5-5 5 5 5-5M4 15v4q0 2 2 2h12q2 0 2-2v-4" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
      '<span>' + language('下载安卓测试版','Get the Android beta') + '<small>Google Play</small></span>';
    invite.addEventListener('click', e => { e.stopPropagation(); showSteps(); });
    launcher = invite;
    const home = start.closest('.home');
    if(home.classList.contains('sky-island')||home.classList.contains('first-home')){
      invite.classList.remove('action');
      invite.classList.add('opc-secondary');
      const menu=home.querySelector('.v-menu-body');
      if(menu)menu.append(invite);else start.after(invite);
      return;
    }
    start.before(invite);
    start.classList.remove('action');
    start.classList.add('opc-browser');
    start.prepend(document.createTextNode(language('网页试玩','Web')+' · '));
  }
  // Opening a shared link must never depend on which screen a save restores.
  function syncRoute() {
    if (isInvite()) showSteps();
    else if (modal.open) modal.close();
  }
  window.addEventListener('hashchange', syncRoute);
  document.addEventListener('DOMContentLoaded', () => {
    if (modal.open) showSteps(); // Reconcile the saved language once the game is ready.
  });
  new MutationObserver(decorate).observe(app,{childList:true});
  syncRoute();
  decorate();
})();
