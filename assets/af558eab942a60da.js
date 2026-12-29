// Only the public web build loads this module. Group membership and opt-in are managed by Google.
(() => {
  'use strict';
  const app = document.getElementById('app');
  const zh = () => document.documentElement.lang.toLowerCase().startsWith('zh');
  const language = (cn, en) => typeof uiWords === 'function' ? uiWords(cn, en) : (zh() ? cn : en);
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
  let launcher;
  function showSteps() {
    const t = language;
    const steps = [
      [t('加入测试群组','Join the test group'), t('在 Google 群组页面点「加入群组」','Choose “Join group” in Google Groups.')],
      [t('成为测试人员','Become a tester'), t('回到这里，打开此步并确认参加','Open this link and confirm on Google Play.')],
      [t('从 Google Play 安装','Install on Google Play'), t('完成前两步后，再进入应用商店','After steps 1 and 2, open the store.')]
    ];
    modal.innerHTML = '<div class="opc-heading"><small>WEFUNLY &nbsp; / &nbsp; ANDROID</small>' +
      '<h2 id="opc-title">' + t('安装安卓测试版','Install the Android beta') + '</h2>' +
      '<button type="button" class="opc-close" autofocus aria-label="' + t('关闭','Close') + '">×</button></div>' +
      '<div class="opc-sheet"><p>' + t('请用安卓手机上的同一个 Google Play 账号完成三步。每步完成后回到这里。','Use the same Google Play account as on your Android phone. Return here after each step.') + '</p>' +
      '<ol>' + steps.map(([title, hint],i) =>
        '<li><a href="' + routes[i] + '" target="_blank" rel="noopener noreferrer"><strong>' + (i+1) +
        '</strong><span><b>' + title + '</b><small>' + hint + '</small></span>' + arrow + '</a></li>').join('') +
      '</ol><p class="opc-info">' +
      t('请保持参加 14 天，分几天试玩并反馈。若商店打不开，请确认前两步和账号，稍后再试。网页试玩不计入封测。','Please stay opted in for 14 days, play on different days and share feedback. If the store is unavailable, check steps 1–2 and your account, then retry. Web play doesn’t count.') +
      '</p><button type="button" class="opc-return">' + t('返回游戏首页','Back to the game') + '</button></div>';
    modal.querySelectorAll('button').forEach(button => button.addEventListener('click', () => modal.close()));
    if (!modal.open) modal.showModal();
    modal.scrollTop = 0;
  }
  modal.addEventListener('close', () => {
    if (location.hash === '#android') history.replaceState(null,'',location.pathname + location.search);
    if (launcher && launcher.isConnected) launcher.focus({preventScroll:true});
  });
  function decorate() {
    const start = app.querySelector('.home .hometail [data-act="continue"]');
    if (!start) {
      if (modal.open) modal.close();
      return;
    }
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
    if(home.classList.contains('sky-island')){
      invite.classList.remove('action');
      invite.classList.add('opc-secondary');
      start.after(invite);
      if(location.hash==='#android')showSteps();
      return;
    }
    start.before(invite);
    start.classList.remove('action');
    start.classList.add('opc-browser');
    if (home.classList.contains('first-home')) {
      const links = home.querySelector('.footlinks');
      links.prepend(start, document.createElement('em'));
    }
    start.prepend(document.createTextNode(language('网页试玩','Web')+' · '));
    if (location.hash === '#android') showSteps();
  }
  new MutationObserver(decorate).observe(app,{childList:true});
  window.addEventListener('hashchange', () => {
    if (location.hash === '#android' && app.querySelector('.home')) showSteps();
    else if (modal.open) modal.close();
  });
  decorate();
})();
