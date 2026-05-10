// ==UserScript==
// @name         AH继续教育刷课助手
// @namespace    https://github.com/openclaw/ahjxjy-helper
// @version      1.1.0
// @description  v1.1.0 - 升级T5控制面板：渐变头部、白色主体、速度选择、复选框、日志面板、最小化
// @author       OpenClaw
// @match        https://jxjynew.ahjxjy.cn/app/jxjy-student-space-web*
// @grant        none
// @run-at       document-end
// ==/UserScript==

(function() {
  'use strict';

  // ============================================================
  //  CONFIG - 运行时配置（面板修改会同步更新+持久化）
  // ============================================================
  var CONFIG = {
    playbackRate: 1,
    autoMute:     true,
    autoNext:     true,
    autoPlay:     true,
    autoAnswer:   false,
    panelLogs:    true
  };

  // ============================================================
  //  STORAGE - localStorage封装
  // ============================================================
  var Storage = {
    prefix: 'ahjxjy_',
    get: function(key, def) {
      try { var v = localStorage.getItem(this.prefix + key); return v !== null ? JSON.parse(v) : def; }
      catch(e) { return def; }
    },
    set: function(key, val) {
      try { localStorage.setItem(this.prefix + key, JSON.stringify(val)); } catch(e) {}
    }
  };

  var saved = Storage.get('config', null);
  if (saved) for (var k in saved) { if (CONFIG.hasOwnProperty(k)) CONFIG[k] = saved[k]; }

  function saveConfig() { Storage.set('config', CONFIG); }

  // ============================================================
  //  LOGGER - 日志系统（面板显示+控制台输出）
  // ============================================================
  var Logger = {
    maxLogs: 200, logs: [],
    log: function(level, msg) {
      var e = { time: new Date().toLocaleTimeString('zh-CN', {hour12: false}), level: level, msg: msg };
      this.logs.push(e);
      if (this.logs.length > this.maxLogs) this.logs.shift();
      var fn = level === 'error' ? console.error : level === 'warn' ? console.warn : console.log;
      fn.call(console, '[AH] [' + level.toUpperCase() + '] ' + msg);
      this._upd();
    },
    info: function(m) { this.log('info', m); },
    warn: function(m) { this.log('warn', m); },
    error: function(m) { this.log('error', m); },
    _upd: function() {
      if (!CONFIG.panelLogs) return;
      var el = document.getElementById('ahjxjy-log-content');
      if (!el) return;
      var show = this.logs.slice(-50), html = '';
      for (var i = 0; i < show.length; i++) {
        var e = show[i], cls = e.level === 'error' ? 'ahjxjy-log-err' : e.level === 'warn' ? 'ahjxjy-log-warn' : 'ahjxjy-log-info';
        html += '<div class="' + cls + '">[' + e.time + '] ' + esc(e.msg) + '</div>';
      }
      el.innerHTML = html; el.scrollTop = el.scrollHeight;
    },
    clear: function() { this.logs = []; this._upd(); Logger.info('日志已清空'); }
  };
  function esc(s) { var d = document.createElement('div'); d.textContent = s; return d.innerHTML; }

  // ============================================================
  //  UTILITIES
  // ============================================================
  function getToken() {
    try { return JSON.parse(localStorage.token).encryptedAccessToken; } catch(e) { return ''; }
  }
  function getStudent() { return localStorage.Student || ''; }
  function pad2(n) { return n < 10 ? '0' + n : '' + n; }
  function fmtTime(s) {
    if (!s || isNaN(s)) return '00:00';
    var m = Math.floor(s / 60), sec = Math.floor(s % 60);
    return pad2(m) + ':' + pad2(sec);
  }
  function dplayerPlay(v, dp) {
    if (dp && dp.dplayer) { try { dp.dplayer.play(); } catch(e) { v.play().catch(function() {}); } }
    else { v.play().catch(function() {}); }
  }

  // ============================================================
  //  T1: ANTI-DETECTION
  // ============================================================
  function initT1() {
    if (window.__antiDetectionActive) return;
    window.__antiDetectionActive = true;
    Object.defineProperty(document, 'visibilityState', { get: function() { return 'visible'; }, configurable: true });
    Object.defineProperty(document, 'hasFocus', { value: function() { return true; }, configurable: true });
    Object.defineProperty(document, 'hidden', { get: function() { return false; }, configurable: true });
    document.addEventListener('visibilitychange', function(e) { e.stopImmediatePropagation(); e.preventDefault(); }, true);
    window.addEventListener('blur', function(e) { e.stopImmediatePropagation(); e.preventDefault(); }, true);
    document.addEventListener('webkitvisibilitychange', function(e) { e.stopImmediatePropagation(); e.preventDefault(); }, true);
    Logger.info('T1 反检测已激活');
  }

  // ============================================================
  //  T2: AUTO-PLAY (DPlayer-compatible, CONFIG联动)
  // ============================================================
  function initT2() {
    if (window.__t2Active) return;
    window.__t2Active = true;
    function ensurePlaying() {
      var v = document.querySelector('video');
      if (!v || v.ended) return;
      var dp = document.querySelector('.dplayer');
      if (v.paused) dplayerPlay(v, dp);
      if (v.playbackRate !== CONFIG.playbackRate) v.playbackRate = CONFIG.playbackRate;
      if (CONFIG.autoMute) { v.volume = 0.01; v.muted = true; }
    }
    var origPause = HTMLMediaElement.prototype.pause;
    HTMLMediaElement.prototype.pause = function() {
      if (this.currentTime >= this.duration - 1) return origPause.apply(this, arguments);
      var self = this;
      setTimeout(function() { try { self.play(); } catch(e) {} }, 100);
      return undefined;
    };
    document.addEventListener('pause', function(e) {
      var v = e.target;
      if (v.tagName === 'VIDEO' && v.currentTime < v.duration - 1) {
        setTimeout(function() { dplayerPlay(v, document.querySelector('.dplayer')); }, 200);
      }
    }, true);
    setInterval(ensurePlaying, 3000);
    ensurePlaying();
    setTimeout(ensurePlaying, 4000);
    Logger.info('T2 自动播放已激活（速度:' + CONFIG.playbackRate + 'x）');
  }
  function applySpeed() {
    var v = document.querySelector('video');
    if (v) v.playbackRate = CONFIG.playbackRate;
  }

  // ============================================================
  //  T3: AUTO-NAVIGATE (ended → next, CONFIG.autoNext联动)
  // ============================================================
  function initT3() {
    if (window.__t3 && window.__t3.cells) return;
    var COURSE_ID = new URLSearchParams(window.location.hash.substring(window.location.hash.indexOf('?'))).get('courseId');
    if (!COURSE_ID) { var m = location.hash.match(/courseId=([^&]+)/); COURSE_ID = m ? m[1] : null; }
    if (!COURSE_ID) { Logger.warn('T3: 未找到courseId'); setTimeout(initT3, 3000); return; }
    var token = getToken();
    if (!token) { Logger.warn('T3: 未找到token'); setTimeout(initT3, 3000); return; }

    function flatten(apiData) {
      var cells = [];
      (apiData.list || []).forEach(function(lg) {
        (lg.lessonList || []).forEach(function(ls) {
          (ls.cellList || []).forEach(function(cell) {
            if (cell.resType === 1) cells.push({
              cellId: cell.id, courseId: COURSE_ID, name: cell.title || '',
              lessonGroupName: lg.title || '', lessonName: ls.title || ''
            });
          });
        });
      });
      return cells;
    }

    // Async fetch with 15s timeout (prevents main-thread blocking from sync XHR)
    var FETCH_TIMEOUT = 15000;
    var aborter = new AbortController();
    var tid = setTimeout(function() { aborter.abort(); }, FETCH_TIMEOUT);

    fetch('/v1/jxjy-teacher-space-service/api/course-module/stu-design-list/' + COURSE_ID, {
      headers: {
        'Authorization': 'Bearer ' + token,
        'Student': getStudent(),
        'User-Type': '4'
      },
      signal: aborter.signal
    })
    .then(function(res) {
      clearTimeout(tid);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    })
    .then(function(data) {
      var cells = flatten(data);
      if (cells.length === 0) { Logger.warn('T3: 无视频cell'); setTimeout(initT3, 5000); return; }

      var hashCellId = (location.hash.match(/cellId=([^&]+)/) || [])[1] || '';
      var currentIdx = -1;
      for (var i = 0; i < cells.length; i++) { if (cells[i].cellId === hashCellId) { currentIdx = i; break; } }

      window.__t3 = {
        cells: cells, currentIdx: currentIdx, courseId: COURSE_ID, navigateTimer: null,
        navigateToNext: function() {
        if (!CONFIG.autoNext) return;
        var t3 = window.__t3; if (!t3 || t3.navigateTimer) return;
        var ni = t3.currentIdx + 1;
        if (ni >= t3.cells.length) { Logger.info('🎉 全部' + t3.cells.length + '个视频已完成！'); return; }
        var n = t3.cells[ni]; t3.navigateTimer = true;
        Logger.info('→ #' + (ni + 1) + ' ' + n.name);
        location.hash = '/myCourse/courseStudy?cellId=' + n.cellId + '&courseId=' + COURSE_ID;
        setTimeout(function() { t3.currentIdx = ni; t3.navigateTimer = null; }, 12000);
      },
      onEnded: function() {
        if (!CONFIG.autoNext) { Logger.info('自动下一节已关闭'); return; }
        var t3 = window.__t3; if (!t3 || t3.navigateTimer) return;
        var ni = t3.currentIdx + 1;
        if (ni >= t3.cells.length) { Logger.info('🎉 全部' + t3.cells.length + '个视频已完成！'); return; }
        var n = t3.cells[ni];
        Logger.info('→ #' + (ni + 1) + ' ' + n.name);
        t3.navigateTimer = setTimeout(function() {
          t3.navigateTimer = null; t3.currentIdx = ni;
          location.hash = '/myCourse/courseStudy?cellId=' + n.cellId + '&courseId=' + COURSE_ID;
          setTimeout(function() {
            if (!CONFIG.autoPlay) return;
            var v = document.querySelector('video');
            if (v && v.paused) dplayerPlay(v, document.querySelector('.dplayer'));
          }, 12000);
        }, 3000);
      }
      };

      document.addEventListener('ended', function(e) {
      if (e.target.tagName === 'VIDEO') { var t3 = window.__t3; if (t3 && t3.onEnded) t3.onEnded(); }
      }, true);
      setInterval(function() {
      var v = document.querySelector('video');
      if (v && v.ended) { var t3 = window.__t3; if (t3 && t3.onEnded) t3.onEnded(); }
      }, 5000);
      Logger.info('T3 自动跳转已激活 | ' + cells.length + '个视频 | 当前:#' + (currentIdx + 1));
    })
    .catch(function(err) {
      Logger.error('T3 API错误: ' + err.message);
      setTimeout(initT3, 5000);
    });
  }

  // ============================================================
  //  T4: POPUP HANDLER + API RETRY
  // ============================================================
  function initT4() {
    if (window.__t4Active) return;
    window.__t4Active = true;
    var SELECTORS = [
      '.brushingDialog', '.el-dialog', '.el-message-box', '.ant-modal',
      '[class*="brushing"]', '[class*="dialog"]', '[class*="modal"]',
      '.v-modal', '.face-recognition', '[class*="camera"]'
    ];
    function findBtn(p) {
      var btn = p.querySelector('.el-dialog__close, .el-message-box__close, .el-icon-close, [class*="close"]');
      if (btn) return btn;
      var all = p.querySelectorAll('button, .el-button, [role="button"]');
      for (var i = 0; i < all.length; i++) { if (/确定|确认|关闭|继续|知道了|好的|明白/.test(all[i].textContent || '')) return all[i]; }
      return p.querySelector('.el-button--primary, .ant-btn-primary, [class*="primary"]');
    }
    function handlePopups() {
      for (var si = 0; si < SELECTORS.length; si++) {
        var popups = document.querySelectorAll(SELECTORS[si]);
        for (var pi = 0; pi < popups.length; pi++) {
          var p = popups[pi];
          if (p.offsetParent !== null) {
            Logger.info('弹窗自动关闭');
            var btn = findBtn(p);
            if (btn) btn.click();
            else document.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape', keyCode: 27, bubbles: true}));
          }
        }
      }
    }
    setInterval(handlePopups, 2000);
    new MutationObserver(handlePopups).observe(document.body, {childList: true, subtree: true});
    setInterval(function() {
      var has = false;
      for (var i = 0; i < SELECTORS.length; i++) { if (document.querySelector(SELECTORS[i]) && document.querySelector(SELECTORS[i]).offsetParent !== null) { has = true; break; } }
      if (!has && CONFIG.autoPlay) {
        var v = document.querySelector('video');
        if (v && v.paused && v.currentTime < v.duration - 1) dplayerPlay(v, document.querySelector('.dplayer'));
      }
    }, 3000);
    new MutationObserver(function() {
      if (!CONFIG.autoPlay) return;
      var v = document.querySelector('video');
      if (v && v.paused) dplayerPlay(v, document.querySelector('.dplayer'));
    }).observe(document.body, {childList: true, subtree: true});
    (function() {
      var oS = XMLHttpRequest.prototype.send, oO = XMLHttpRequest.prototype.open;
      XMLHttpRequest.prototype.open = function(m, u) { this.__url = u; return oO.apply(this, arguments); };
      XMLHttpRequest.prototype.send = function(body) {
        var x = this;
        if (x.__url && x.__url.indexOf('study-video-record') >= 0) {
          x.addEventListener('load', function() {
            if (x.status >= 500 || x.status === 0) {
              Logger.warn('上报失败(status:' + x.status + ')，5s后重试');
              setTimeout(function() {
                var r = new XMLHttpRequest();
                r.open('POST', x.__url);
                r.setRequestHeader('Content-Type', 'application/json');
                r.setRequestHeader('Authorization', 'Bearer ' + getToken());
                r.setRequestHeader('Student', getStudent());
                r.setRequestHeader('User-Type', '4');
                r.send(body);
              }, 5000);
            }
          });
          x.addEventListener('error', function() {
            Logger.warn('上报网络错误，3s后重试');
            setTimeout(function() {
              var r = new XMLHttpRequest();
              r.open('POST', x.__url);
              r.setRequestHeader('Content-Type', 'application/json');
              r.setRequestHeader('Authorization', 'Bearer ' + getToken());
              r.setRequestHeader('Student', getStudent());
              r.setRequestHeader('User-Type', '4');
              r.send(body);
            }, 3000);
          });
        }
        return oS.apply(this, arguments);
      };
    })();
    Logger.info('T4 弹窗处理+API重试已激活');
  }

  // ============================================================
  //  T5: CONTROL PANEL UI v1.1.0
  //  渐变头部、白色主体、速度下拉、复选框、日志面板、最小化
  // ============================================================
  function initT5() {
    if (window.__t5Active) return;
    window.__t5Active = true;

    var css = document.createElement('style');
    css.textContent = [
      '#ahjxjy-panel{position:fixed;right:20px;top:80px;width:320px;z-index:99999;border-radius:12px;box-shadow:0 8px 32px rgba(0,0,0,.18);font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;font-size:13px;overflow:hidden;transition:box-shadow .3s;user-select:none}',
      '#ahjxjy-panel.minimized{width:56px!important;height:56px!important;border-radius:50%!important;cursor:pointer}',
      '#ahjxjy-panel.minimized #ahjxjy-body,#ahjxjy-panel.minimized #ahjxjy-header span,#ahjxjy-panel.minimized #ahjxjy-min-btn{display:none!important}',
      '#ahjxjy-panel.minimized #ahjxjy-header{padding:0!important;height:56px!important;border-radius:50%!important;display:flex!important;align-items:center;justify-content:center;background:linear-gradient(135deg,#667eea,#764ba2)!important;cursor:pointer!important}',
      '#ahjxjy-header{background:linear-gradient(135deg,#667eea,#764ba2);color:#fff;padding:12px 16px;cursor:move;display:flex;align-items:center;justify-content:space-between;font-weight:600;font-size:14px}',
      '#ahjxjy-header-l{display:flex;align-items:center;gap:6px}',
      '#ahjxjy-min-btn{background:rgba(255,255,255,.2);border:none;color:#fff;width:24px;height:24px;border-radius:50%;cursor:pointer;font-size:14px;display:flex;align-items:center;justify-content:center}',
      '#ahjxjy-min-btn:hover{background:rgba(255,255,255,.35)}',
      '#ahjxjy-body{background:#fff;color:#333;padding:14px 16px}',
      '.ahjxjy-row{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px}',
      '.ahjxjy-label{font-size:12px;color:#666}',
      '.ahjxjy-info{font-size:13px;font-weight:500;color:#333;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:220px}',
      '#ahjxjy-pg{margin:10px 0}',
      '#ahjxjy-pct{font-size:12px;color:#667eea;font-weight:600}',
      '#ahjxjy-bar{height:6px;background:#eee;border-radius:3px;margin-top:4px;overflow:hidden}',
      '#ahjxjy-bar-fill{height:100%;background:linear-gradient(90deg,#667eea,#764ba2);border-radius:3px;transition:width 1s linear;width:0%}',
      '#ahjxjy-time{font-size:11px;color:#999;margin-top:2px;display:block}',
      '.ahjxjy-stats{display:flex;gap:8px;margin:8px 0;font-size:12px}',
      '.ahjxjy-si{display:flex;align-items:center;gap:3px}',
      '.ahjxjy-dot{width:8px;height:8px;border-radius:50%;display:inline-block}',
      '.ahjxjy-dot.on{background:#4caf50}.ahjxjy-dot.off{background:#f44336}',
      '#ahjxjy-speed{padding:3px 6px;border:1px solid #ddd;border-radius:6px;font-size:12px;background:#f8f8f8;cursor:pointer;outline:none}',
      '#ahjxjy-speed:focus{border-color:#667eea}',
      '.ahjxjy-cb{display:flex;align-items:center;gap:4px;font-size:12px;color:#555;cursor:pointer;margin-bottom:4px}',
      '.ahjxjy-cb input[type="checkbox"]{accent-color:#667eea;cursor:pointer}',
      '#ahjxjy-btns{display:flex;gap:6px;margin-top:10px}',
      '.ahjxjy-btn{flex:1;padding:7px 0;border:none;border-radius:8px;font-size:13px;font-weight:500;cursor:pointer;transition:opacity .2s}',
      '.ahjxjy-btn:hover{opacity:.85}',
      '.ahjxjy-btn-play{background:linear-gradient(135deg,#667eea,#764ba2);color:#fff}',
      '.ahjxjy-btn-skip{background:#e3f2fd;color:#1565c0}',
      '#ahjxjy-log-wrap{margin-top:8px}',
      '#ahjxjy-log-toggle{background:none;border:1px solid #ddd;border-radius:6px;padding:3px 10px;font-size:11px;color:#888;cursor:pointer;width:100%;text-align:center}',
      '#ahjxjy-log-toggle:hover{background:#f8f8f8}',
      '#ahjxjy-log-content{max-height:160px;overflow-y:auto;background:#fafafa;border:1px solid #eee;border-radius:6px;padding:6px 8px;font-size:11px;line-height:1.5;margin-top:4px;display:none;font-family:monospace}',
      '#ahjxjy-log-content.show{display:block}',
      '.ahjxjy-log-info{color:#333}.ahjxjy-log-warn{color:#f57c00}.ahjxjy-log-err{color:#d32f2f}',
      '#ahjxjy-log-clear{background:none;border:none;color:#999;font-size:11px;cursor:pointer;float:right;margin-bottom:4px}',
      '#ahjxjy-log-clear:hover{color:#f44336}'
    ].join('');
    document.head.appendChild(css);

    var panel = document.createElement('div');
    panel.id = 'ahjxjy-panel';
    panel.innerHTML =
      '<div id="ahjxjy-header"><div id="ahjxjy-header-l">🎓 <span>AH刷课 v1.1</span></div><button id="ahjxjy-min-btn" title="最小化">−</button></div>' +
      '<div id="ahjxjy-body">' +
      '<div class="ahjxjy-row"><span class="ahjxjy-label">当前视频</span><span class="ahjxjy-info" id="ahjxjy-info" title="">加载中...</span></div>' +
      '<div id="ahjxjy-pg"><span id="ahjxjy-pct">0%</span><div id="ahjxjy-bar"><div id="ahjxjy-bar-fill"></div></div><span id="ahjxjy-time">00:00/00:00</span></div>' +
      '<div class="ahjxjy-stats">' +
      '<span class="ahjxjy-si">T1 <span class="ahjxjy-dot off" id="sd1"></span></span>' +
      '<span class="ahjxjy-si">T2 <span class="ahjxjy-dot off" id="sd2"></span></span>' +
      '<span class="ahjxjy-si">T3 <span class="ahjxjy-dot off" id="sd3"></span></span>' +
      '<span class="ahjxjy-si">T4 <span class="ahjxjy-dot off" id="sd4"></span></span></div>' +
      '<div class="ahjxjy-row"><span class="ahjxjy-label">播放速度</span><select id="ahjxjy-speed"><option value="1">1x</option><option value="1.5">1.5x</option><option value="2">2x</option><option value="4">4x</option><option value="8">8x</option><option value="16">16x</option></select></div>' +
      '<div><label class="ahjxjy-cb"><input type="checkbox" id="chk-mute" checked> 自动静音</label>' +
      '<label class="ahjxjy-cb"><input type="checkbox" id="chk-next" checked> 自动下一节</label>' +
      '<label class="ahjxjy-cb"><input type="checkbox" id="chk-play" checked> 自动开始</label>' +
      '<label class="ahjxjy-cb"><input type="checkbox" id="chk-log"> 显示日志</label></div>' +
      '<div id="ahjxjy-btns"><button class="ahjxjy-btn ahjxjy-btn-play" id="btn-play">▶ 开始</button><button class="ahjxjy-btn ahjxjy-btn-skip" id="btn-skip">⏭ 跳过</button></div>' +
      '<div id="ahjxjy-log-wrap"><button id="ahjxjy-log-toggle">📋 运行日志 ▼</button><div id="ahjxjy-log-content"><button id="ahjxjy-log-clear">清空</button></div></div>' +
      '</div>';
    document.body.appendChild(panel);

    // Speed select
    var sp = document.getElementById('ahjxjy-speed');
    sp.value = String(CONFIG.playbackRate);
    sp.addEventListener('change', function() { CONFIG.playbackRate = parseFloat(this.value); saveConfig(); applySpeed(); Logger.info('速度→' + CONFIG.playbackRate + 'x'); });

    // Checkboxes
    document.getElementById('chk-mute').checked = CONFIG.autoMute;
    document.getElementById('chk-next').checked = CONFIG.autoNext;
    document.getElementById('chk-play').checked = CONFIG.autoPlay;
    document.getElementById('chk-log').checked = CONFIG.panelLogs;
    document.getElementById('chk-mute').addEventListener('change', function() { CONFIG.autoMute = this.checked; saveConfig(); });
    document.getElementById('chk-next').addEventListener('change', function() { CONFIG.autoNext = this.checked; saveConfig(); Logger.info('自动下一节:' + (this.checked ? '开' : '关')); });
    document.getElementById('chk-play').addEventListener('change', function() { CONFIG.autoPlay = this.checked; saveConfig(); });
    document.getElementById('chk-log').addEventListener('change', function() {
      CONFIG.panelLogs = this.checked; saveConfig();
      var lc = document.getElementById('ahjxjy-log-content');
      lc && lc.classList.toggle('show', this.checked);
    });

    // Buttons
    document.getElementById('btn-play').addEventListener('click', function() {
      var v = document.querySelector('video');
      if (!v) { Logger.warn('未找到video'); return; }
      if (v.paused) { v.play(); this.textContent = '⏸ 暂停'; } else { v.pause(); this.textContent = '▶ 开始'; }
    });
    document.getElementById('btn-skip').addEventListener('click', function() {
      var t3 = window.__t3;
      if (t3 && t3.onEnded) t3.onEnded();
      else Logger.warn('T3未就绪');
    });

    // Log panel
    document.getElementById('ahjxjy-log-toggle').addEventListener('click', function() {
      var lc = document.getElementById('ahjxjy-log-content');
      lc.classList.toggle('show');
      this.textContent = lc.classList.contains('show') ? '📋 运行日志 ▲' : '📋 运行日志 ▼';
    });
    document.getElementById('ahjxjy-log-clear').addEventListener('click', function(e) { e.stopPropagation(); Logger.clear(); });

    // Minimize
    var mini = false;
    document.getElementById('ahjxjy-min-btn').addEventListener('click', function(e) {
      e.stopPropagation();
      mini = !mini;
      panel.classList.toggle('minimized', mini);
      this.textContent = mini ? '+' : '−';
    });

    // Drag
    var dd = { on: false, sx: 0, sy: 0, sl: 0, st: 0 };
    document.getElementById('ahjxjy-header').addEventListener('mousedown', function(e) {
      if (mini) return;
      dd.on = true; dd.sx = e.clientX; dd.sy = e.clientY;
      var r = panel.getBoundingClientRect();
      dd.sl = r.left; dd.st = r.top;
      e.preventDefault();
    });
    document.addEventListener('mousemove', function(e) {
      if (!dd.on) return;
      panel.style.right = 'auto'; panel.style.top = 'auto';
      panel.style.left = (dd.sl + e.clientX - dd.sx) + 'px';
      panel.style.top = (dd.st + e.clientY - dd.sy) + 'px';
    });
    document.addEventListener('mouseup', function() { dd.on = false; });

    // Periodic update
    function upd() {
      var v = document.querySelector('video'), t3 = window.__t3 || {};
      var info = document.getElementById('ahjxjy-info');
      if (t3.cells && t3.currentIdx >= 0 && t3.currentIdx < t3.cells.length) {
        var c = t3.cells[t3.currentIdx], txt = '#' + (t3.currentIdx + 1) + '/' + t3.cells.length + ' ' + (c.name || '');
        info.textContent = txt.length > 28 ? txt.substring(0, 28) + '...' : txt;
        info.title = txt;
      }
      if (v && v.duration && isFinite(v.duration)) {
        var pct = Math.round(v.currentTime / v.duration * 100);
        var pe = document.getElementById('ahjxjy-pct');
        var fe = document.getElementById('ahjxjy-bar-fill');
        var te = document.getElementById('ahjxjy-time');
        if (pe) pe.textContent = Math.min(pct, 100) + '%';
        if (fe) fe.style.width = Math.min(pct, 100) + '%';
        if (te) te.textContent = fmtTime(v.currentTime) + '/' + fmtTime(v.duration);
      }
      ['sd1', 'sd2', 'sd3', 'sd4'].forEach(function(id, i) {
        var el = document.getElementById(id);
        if (!el) return;
        var on = i === 0 ? window.__antiDetectionActive : i === 1 ? window.__t2Active : i === 2 ? (t3.cells && t3.cells.length) : window.__t4Active;
        el.className = 'ahjxjy-dot ' + (on ? 'on' : 'off');
      });
      var bp = document.getElementById('btn-play');
      if (bp && v) bp.textContent = v.paused ? '▶ 开始' : '⏸ 暂停';
    }
    upd(); setInterval(upd, 2000);
    // Speed sync
    setInterval(function() {
      var v = document.querySelector('video');
      if (v && sp && v.playbackRate !== CONFIG.playbackRate) sp.value = String(CONFIG.playbackRate);
    }, 3000);

    Logger.info('T5 控制面板 v1.1 已加载');
  }

  // ============================================================
  //  INIT
  // ============================================================
  function initAll() {
    Logger.info('🎓 AH刷课助手 v1.1.0 启动中...');
    initT1(); initT2(); initT3(); initT4(); initT5();
    Logger.info('所有模块加载完成');
  }

  function boot() {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function() { setTimeout(initAll, 1500); });
    } else {
      setTimeout(initAll, 1500);
    }
  }
  boot();
  console.log('[AH] 🎓 AH继续教育刷课助手 v1.1.0 loaded');
})();