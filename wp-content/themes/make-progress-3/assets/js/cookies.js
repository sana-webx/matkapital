/**
 * Скрипт для cookies и предотвращения запуска Яндекс Метрики
 * до получения осознанного согласия юзера
 */

document.addEventListener('DOMContentLoaded', function () {
  var cookieBox = document.getElementById('cookiesbox');
  var btnAccept = document.getElementById('cookiesok');
  var btnDecline = document.getElementById('cookiesno');
  var btnReset = document.getElementById('cookiesboxreset');

  // Единое имя cookie для всего скрипта
  var COOKIE_NAME = 'mp3-cookies';

  // Текст кнопки сброса выставляем по фактическому значению cookie.
  function setResetBtnText(status) {
    if (!btnReset) return;
    var text = status === 'off'
      ? btnReset.getAttribute('data-text-off')
      : btnReset.getAttribute('data-text-on');
    if (text) btnReset.textContent = text;
  }

  // Вспомогательная функция установки cookie 
  function setCookie(name, value, days, path) {
    var expires = '';
    if (days) {
      var date = new Date();
      date.setTime(date.getTime() + days * 24 * 60 * 60 * 1000);
      expires = '; expires=' + date.toUTCString();
    }
    document.cookie = name + '=' + value + expires + '; path=' + (path || '/') + '; SameSite=Lax';
  }

  // Вспомогательная функция чтения cookie
  function getCookie(name) {
    var nameEQ = name + '=';
    var ca = document.cookie.split(';');
    for (var i = 0; i < ca.length; i++) {
      var c = ca[i];
      while (c.charAt(0) === ' ') c = c.substring(1, c.length);
      if (c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length, c.length);
    }
    return null;
  }

  // Обёртка для вставки Метрики
  var metrikaWrapper = null;

  // ID счётчиков, найденные в коде Метрики (нужны для остановки через API)
  var metrikaIds = [];

  // Ищем номера счётчиков в разметке кода Метрики
  function extractCounterIds(html) {
    var ids = [];
    if (!html) return ids;

    var patterns = [
      /\bym\(\s*['"]?(\d{4,})/g,   // ym(12345678, 'init', ...)
      /\byaCounter(\d{4,})/g,       // yaCounter12345678
      /["']id["']\s*:\s*(\d{4,})/g, // "id": 12345678
      /\bid\s*:\s*(\d{4,})/g        // id: 12345678
    ];

    patterns.forEach(function (re) {
      var m;
      while ((m = re.exec(html)) !== null) {
        if (ids.indexOf(m[1]) === -1) ids.push(m[1]);
      }
    });

    return ids;
  }

 
  function getRunningCounterIds() {
    var ids = metrikaIds.slice();
    try {
      Object.keys(window).forEach(function (key) {
        var m = /^yaCounter(\d{4,})$/.exec(key);
        if (m && ids.indexOf(m[1]) === -1) ids.push(m[1]);
      });
    } catch (e) { /* ignore */ }
    return ids;
  }

  // Останавливаем счётчики штатным API Метрики
  function stopMetrikaCounters() {
    getRunningCounterIds().forEach(function (id) {
      try {
        if (typeof window.ym === 'function') {
          window.ym(Number(id), 'destruct');
        }
      } catch (e) { /* ignore */ }
      try { delete window['yaCounter' + id]; } catch (e) { /* ignore */ }
    });
  }

  // Удаляем cookie Метрики (в них хранятся персональные идентификаторы)
  function clearMetrikaCookies() {
    var host = location.hostname;
    var base = host.replace(/^www\./, '');
    var domains = ['', host, '.' + host, base, '.' + base];

    var names = [];
    try {
      document.cookie.split(';').forEach(function (pair) {
        var name = pair.split('=')[0].replace(/^\s+|\s+$/g, '');
        if (/^_?ym/i.test(name) && names.indexOf(name) === -1) names.push(name);
      });
    } catch (e) { /* ignore */ }

    // Подстраховка, если cookie ещё не были прочитаны
    ['_ym_uid', '_ym_d', '_ym_isad', '_ym_visorc', '_ym_synced', 'ymex', '_ymex'].forEach(function (n) {
      if (names.indexOf(n) === -1) names.push(n);
    });

    names.forEach(function (name) {
      domains.forEach(function (domain) {
        var c = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; SameSite=Lax';
        if (domain) c += '; domain=' + domain;
        document.cookie = c;
      });
    });
  }

  // Функция запуска Метрики из <template id="ym-template">
  function activateMetrika() {
    var template = document.getElementById('ym-template');
    if (!template || template.dataset.loaded === 'true') return;

    // Запоминаем ID счётчиков до вставки кода в DOM
    metrikaIds = extractCounterIds(template.innerHTML);

    // Создаём обёртку, чтобы потом легко удалить всё
    if (!metrikaWrapper) {
      metrikaWrapper = document.createElement('div');
      metrikaWrapper.setAttribute('data-metrika', 'true');
      metrikaWrapper.style.display = 'none';
    }

    var clone = template.content.cloneNode(true);
    var scripts = clone.querySelectorAll('script');

    scripts.forEach(function (oldScript) {
      var newScript = document.createElement('script');
      Array.from(oldScript.attributes).forEach(function (attr) {
        newScript.setAttribute(attr.name, attr.value);
      });
      if (oldScript.textContent) {
        newScript.textContent = oldScript.textContent;
      }
      oldScript.parentNode.replaceChild(newScript, oldScript);
    });

    metrikaWrapper.appendChild(clone);
    document.body.appendChild(metrikaWrapper);
    template.dataset.loaded = 'true';
  }

  // Функция остановки и удаления Метрики
  function deactivateMetrika() {
    // 1. Останавливаем счётчики, иначе они продолжат слать данные
    stopMetrikaCounters();

    // 2. Убираем код Метрики из DOM
    if (metrikaWrapper && metrikaWrapper.parentNode) {
      metrikaWrapper.parentNode.removeChild(metrikaWrapper);
    }
    metrikaWrapper = null;

    var tmpl = document.getElementById('ym-template');
    if (tmpl) tmpl.dataset.loaded = 'false';

    // 3. Удаляем cookie Метрики
    clearMetrikaCookies();

    // 4. Очищаем localStorage/sessionStorage от данных Метрики
    try {
      var ymKeys = [];
      for (var i = 0; i < localStorage.length; i++) {
        var key = localStorage.key(i);
        if (key && (key.indexOf('ym_') === 0 || key.indexOf('__utm') === 0 || key.indexOf('_ym') === 0 || key.indexOf('ymex') === 0)) {
          ymKeys.push(key);
        }
      }
      ymKeys.forEach(function (k) { localStorage.removeItem(k); });
    } catch (e) { /* ignore */ }

    try {
      var ymSessionKeys = [];
      for (var j = 0; j < sessionStorage.length; j++) {
        var sKey = sessionStorage.key(j);
        if (sKey && (sKey.indexOf('ym_') === 0 || sKey.indexOf('__utm') === 0 || sKey.indexOf('_ym') === 0 || sKey.indexOf('ymex') === 0)) {
          ymSessionKeys.push(sKey);
        }
      }
      ymSessionKeys.forEach(function (k) { sessionStorage.removeItem(k); });
    } catch (e) { /* ignore */ }

    metrikaIds = [];
  }

  // Проверяем статус куки при загрузке страницы
  var status = getCookie(COOKIE_NAME);

  setResetBtnText(status);

  if (status === 'on') {
    // Согласие уже дано -> оставляем баннер скрытым, включаем Метрику
    if (cookieBox) cookieBox.style.display = 'none';
    activateMetrika();
  } else if (status === 'off') {
    // Отказ -> оставляем баннер скрытым, Метрику НЕ включаем, чистим следы
    deactivateMetrika();
    if (cookieBox) cookieBox.style.display = 'none';
  } else {
    // Выбора еще не было -> снимаем inline display:none, показываем баннер
    if (cookieBox) cookieBox.style.display = '';
  }

  // Клик «Согласен»
  if (btnAccept) {
    btnAccept.addEventListener('click', function () {
      setCookie(COOKIE_NAME, 'on', 365, '/');
      setResetBtnText('on');
      if (cookieBox) cookieBox.style.display = 'none';
      activateMetrika();
    });
  }

  // Клик «Отказаться»
  if (btnDecline) {
    btnDecline.addEventListener('click', function () {
      // Сначала останавливаем счётчик, чтобы он не успел отправить данные
      deactivateMetrika();
      setCookie(COOKIE_NAME, 'off', 365, '/');
      if (cookieBox) cookieBox.style.display = 'none';
      window.location.reload();
    });
  }

  // Кнопка сброса — удалить cookie и перезагрузить страницу
  if (btnReset) {
    btnReset.addEventListener('click', function () {
      // Пока согласия нет, счётчик не должен работать
      deactivateMetrika();
      document.cookie = COOKIE_NAME + '=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax';
      window.location.reload();
    });
  }
});
