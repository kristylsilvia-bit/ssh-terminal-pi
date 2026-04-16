/* global Terminal, FitAddon */
(() => {
  'use strict';

  const statusEl = document.getElementById('status');
  const connectPanel = document.getElementById('connect-panel');
  const terminalPanel = document.getElementById('terminal-panel');
  const connectForm = document.getElementById('connect-form');
  const connectBtn = document.getElementById('connect-btn');
  const disconnectBtn = document.getElementById('disconnect-btn');
  const sessionLabel = document.getElementById('session-label');
  const termEl = document.getElementById('terminal');

  let ws = null;
  let term = null;
  let fit = null;
  let resizeObserver = null;

  function setStatus(label, cls) {
    statusEl.textContent = label;
    statusEl.className = 'status ' + cls;
  }

  function showTerminal(show) {
    connectPanel.classList.toggle('hidden', show);
    terminalPanel.classList.toggle('hidden', !show);
  }

  function writeSystem(line) {
    if (!term) return;
    term.writeln('\x1b[90m[' + line + ']\x1b[0m');
  }

  function createTerminal() {
    term = new Terminal({
      cursorBlink: true,
      fontFamily:
        'ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace',
      fontSize: 14,
      theme: {
        background: '#000000',
        foreground: '#e6edf3',
        cursor: '#e6edf3',
      },
      convertEol: false,
      scrollback: 5000,
    });

    fit = new FitAddon.FitAddon();
    term.loadAddon(fit);
    term.open(termEl);
    try { fit.fit(); } catch (_) {}

    term.onData((data) => {
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ type: 'data', data }));
      }
    });

    resizeObserver = new ResizeObserver(() => {
      try {
        fit.fit();
        if (ws && ws.readyState === WebSocket.OPEN) {
          ws.send(
            JSON.stringify({
              type: 'resize',
              cols: term.cols,
              rows: term.rows,
            })
          );
        }
      } catch (_) {}
    });
    resizeObserver.observe(termEl);
  }

  function disposeTerminal() {
    try { if (resizeObserver) resizeObserver.disconnect(); } catch (_) {}
    resizeObserver = null;
    try { if (term) term.dispose(); } catch (_) {}
    term = null;
    fit = null;
  }

  function connect(opts) {
    const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
    const url = proto + '//' + location.host + '/ws';
    ws = new WebSocket(url);

    ws.addEventListener('open', () => {
      setStatus('connecting...', 'status-connecting');
      // send credentials to server after WS is ready
      ws.send(
        JSON.stringify({
          type: 'connect',
          host: opts.host,
          port: opts.port,
          username: opts.username,
          password: opts.password,
          cols: term.cols,
          rows: term.rows,
        })
      );
    });

    ws.addEventListener('message', (ev) => {
      let msg;
      try { msg = JSON.parse(ev.data); } catch (_) { return; }

      switch (msg.type) {
        case 'ready':
          setStatus('connected', 'status-ready');
          writeSystem('connected to ' + opts.username + '@' + opts.host);
          term.focus();
          break;
        case 'data':
          term.write(msg.data);
          break;
        case 'error':
          setStatus('error', 'status-error');
          writeSystem('error: ' + (msg.message || 'unknown error'));
          break;
        case 'close': {
          setStatus('closed', 'status-closed');
          const code = msg.code == null ? '?' : msg.code;
          const sig = msg.signal ? ' signal=' + msg.signal : '';
          writeSystem('session closed (exit=' + code + sig + ')');
          break;
        }
      }
    });

    ws.addEventListener('close', () => {
      setStatus('disconnected', 'status-idle');
      connectBtn.disabled = false;
      // keep the terminal visible so the user can read the final output;
      // the "Disconnect" button reveals the connect form again.
    });

    ws.addEventListener('error', () => {
      setStatus('error', 'status-error');
    });
  }

  function disconnect() {
    try {
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ type: 'disconnect' }));
        ws.close();
      }
    } catch (_) {}
    ws = null;
    disposeTerminal();
    showTerminal(false);
    setStatus('disconnected', 'status-idle');
    connectBtn.disabled = false;
    connectForm.reset();
  }

  connectForm.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const fd = new FormData(connectForm);
    const opts = {
      host: String(fd.get('host') || '').trim(),
      port: Number(fd.get('port') || 22),
      username: String(fd.get('username') || '').trim(),
      password: String(fd.get('password') || ''),
    };
    if (!opts.host || !opts.username) return;

    connectBtn.disabled = true;
    sessionLabel.textContent = opts.username + '@' + opts.host + ':' + opts.port;
    showTerminal(true);
    createTerminal();
    connect(opts);
  });

  disconnectBtn.addEventListener('click', disconnect);

  // re-fit terminal on window resize (ResizeObserver covers most cases,
  // but this handles browser zoom and devtools toggles cleanly).
  window.addEventListener('resize', () => {
    if (fit) {
      try { fit.fit(); } catch (_) {}
    }
  });
})();
