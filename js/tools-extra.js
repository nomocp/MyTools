/* ============================================================
   Extra Tools: Weight Converter + QR Code Generator & Customizer
   100% client-side, GitHub Pages ready.
   ============================================================ */
(function () {
  'use strict';

  const byId = id => document.getElementById(id);

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function flashBtn(btn, msg) {
    const orig = btn.textContent;
    btn.textContent = msg;
    btn.classList.add('copied');
    setTimeout(() => {
      btn.textContent = orig;
      btn.classList.remove('copied');
    }, 1200);
  }

  /* ============================================================
     1. WEIGHT CONVERTER
     ============================================================ */
  const WEIGHT_GROUPS = [
    {
      title: 'Hệ mét (Metric)',
      units: [
        { id: 'kg', name: 'Kilogram', sym: 'kg', toKg: 1 },
        { id: 'g', name: 'Gram', sym: 'g', toKg: 0.001 },
        { id: 'mg', name: 'Milligram', sym: 'mg', toKg: 1e-6 },
        { id: 't', name: 'Tấn mét', sym: 't', toKg: 1000 }
      ]
    },
    {
      title: 'Hệ Anh / Mỹ (Imperial & US)',
      units: [
        { id: 'lb', name: 'Pound', sym: 'lb', toKg: 0.45359237 },
        { id: 'oz', name: 'Ounce', sym: 'oz', toKg: 0.45359237 / 16 },
        { id: 'st', name: 'Stone', sym: 'st', toKg: 0.45359237 * 14 },
        { id: 'short_ton', name: 'Tấn ngắn Mỹ (2,000 lb)', sym: 'sh tn', toKg: 0.45359237 * 2000 },
        { id: 'long_ton', name: 'Tấn dài Anh (2,240 lb)', sym: 'l tn', toKg: 0.45359237 * 2240 }
      ]
    },
    {
      title: 'Kim loại quý (Troy) & Vàng Việt Nam',
      units: [
        { id: 'ozt', name: 'Troy Ounce', sym: 'oz t', toKg: 0.0311034768 },
        { id: 'lbt', name: 'Troy Pound', sym: 'lb t', toKg: 0.3732417216 },
        { id: 'dwt', name: 'Pennyweight', sym: 'dwt', toKg: 0.00155517384 },
        { id: 'ct', name: 'Carat', sym: 'ct', toKg: 0.0002 },
        { id: 'gr', name: 'Grain', sym: 'gr', toKg: 0.00006479891 },
        { id: 'luong', name: 'Lượng / Cây vàng', sym: 'lượng', toKg: 0.0375 },
        { id: 'chi', name: 'Chỉ vàng', sym: 'chỉ', toKg: 0.00375 }
      ]
    }
  ];

  const ALL_UNITS = WEIGHT_GROUPS.flatMap(g => g.units);
  const UNIT_MAP = Object.fromEntries(ALL_UNITS.map(u => [u.id, u]));

  let wtDecMode = 'full';
  let wtSwapTarget = 'lb';

  function formatWeight(n, mode) {
    if (!Number.isFinite(n)) return '—';
    if (n === 0) return '0';
    const abs = Math.abs(n);
    if (mode !== 'full') {
      const d = parseInt(mode, 10);
      return n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
    }
    if (abs < 1e-6 || abs >= 1e12) {
      return n.toExponential(6).replace(/\.?0+e/, 'e');
    }
    const maxFrac = abs >= 1000 ? 4 : abs >= 1 ? 6 : 8;
    const rounded = Number(n.toPrecision(10));
    return rounded.toLocaleString('en-US', { maximumFractionDigits: maxFrac });
  }

  function formatWeightRaw(n, mode) {
    if (!Number.isFinite(n)) return '';
    if (mode !== 'full') return n.toFixed(parseInt(mode, 10));
    return String(Number(n.toPrecision(10)));
  }

  function getWeightComparison(kg) {
    if (!Number.isFinite(kg) || kg <= 0) return '';
    if (kg < 0.001) return '⚖️ Nhẹ hơn một chiếc kẹp giấy (~1 g)';
    if (kg < 0.015) return '⚖️ Tương đương vài đồng xu hoặc tờ tiền';
    if (kg < 0.25) return '⚖️ Tương đương một chiếc điện thoại thông minh (~180–220 g)';
    if (kg < 1.5) return '⚖️ Tương đương một chai nước 1 lít hoặc laptop mỏng';
    if (kg < 10) return '⚖️ Tương đương một chú mèo hoặc hành lý xách tay';
    if (kg < 30) return '⚖️ Tương đương một vali hành lý ký gửi (~20–23 kg)';
    if (kg < 110) return '⚖️ Tương đương cân nặng một người trưởng thành';
    if (kg < 500) return '⚖️ Tương đương một chiếc xe máy phân khối lớn hoặc đàn piano';
    if (kg < 2500) return '⚖️ Tương đương một chiếc ô tô con (~1.2–2 tấn)';
    return '⚖️ Nặng tương đương xe tải hoặc một chú voi trưởng thành';
  }

  function updateSwapLabel() {
    const cur = byId('wt_unit').value;
    if (wtSwapTarget === cur) wtSwapTarget = cur === 'kg' ? 'lb' : 'kg';
    byId('wt_swap').textContent = `⇄ Đổi sang ${UNIT_MAP[wtSwapTarget].sym}`;
  }

  function renderWeight() {
    const rawStr = byId('wt_val').value.trim();
    const srcId = byId('wt_unit').value;
    const src = UNIT_MAP[srcId];
    const showFormula = byId('wt_formula').checked;
    const val = rawStr === '' ? NaN : parseFloat(rawStr);
    const kg = Number.isFinite(val) ? val * src.toKg : NaN;

    byId('wt_compare').textContent = getWeightComparison(Math.abs(kg));
    updateSwapLabel();

    let html = '';
    for (const grp of WEIGHT_GROUPS) {
      html += `<div class="card"><h2>${grp.title}</h2><div class="wt-group-grid">`;
      for (const u of grp.units) {
        const isSrc = u.id === srcId;
        const converted = Number.isFinite(kg) ? (isSrc ? val : kg / u.toKg) : NaN;
        const formatted = formatWeight(converted, wtDecMode);
        const factor = src.toKg / u.toKg;
        const formulaHtml = showFormula
          ? `<div class="wt-item-formula">${isSrc ? 'Đơn vị gốc' : `× ${formatWeight(factor, 'full')}`}</div>`
          : '';

        let stLbHtml = '';
        if (u.id === 'st' && Number.isFinite(converted)) {
          const sign = converted < 0 ? '−' : '';
          const absSt = Math.abs(converted);
          const wholeSt = Math.floor(absSt);
          const remLb = (absSt - wholeSt) * 14;
          stLbHtml = `<div class="wt-item-sub">st + lb: ${sign}${wholeSt} st ${remLb.toFixed(1)} lb</div>`;
        }

        html += `
          <div class="wt-item${isSrc ? ' is-source' : ''}">
            <div class="wt-item-top">
              <span class="wt-item-name">${u.name} (${u.sym})</span>
              ${isSrc ? '<span class="wt-src-badge">Nguồn</span>' : ''}
            </div>
            <div class="wt-item-val">${formatted}</div>
            ${stLbHtml}
            ${formulaHtml}
            <div class="wt-item-actions">
              <button type="button" class="wt-mini-btn" data-wt-copy="${u.id}">Copy</button>
              ${!isSrc ? `<button type="button" class="wt-mini-btn" data-wt-src="${u.id}">Đặt làm nguồn</button>` : ''}
            </div>
          </div>`;
      }
      html += '</div></div>';
    }
    byId('wt_results').innerHTML = html;
  }

  function initWeight() {
    if (!byId('wt_val')) return;

    // Populate batch selects
    const bFrom = byId('wt_b_from');
    const bTo = byId('wt_b_to');
    const optsHtml = WEIGHT_GROUPS.map(g =>
      `<optgroup label="${g.title}">${g.units.map(u => `<option value="${u.id}">${u.name} (${u.sym})</option>`).join('')}</optgroup>`
    ).join('');
    bFrom.innerHTML = optsHtml;
    bTo.innerHTML = optsHtml;
    bFrom.value = 'kg';
    bTo.value = 'lb';

    function runBatch() {
      const fromU = UNIT_MAP[bFrom.value];
      const toU = UNIT_MAP[bTo.value];
      const lines = byId('wt_b_in').value.replace(/\r\n?/g, '\n').split('\n');
      const out = lines.map(line => {
        const s = line.trim();
        if (!s) return '';
        const v = parseFloat(s.replace(/,/g, ''));
        if (!Number.isFinite(v)) return '—';
        return formatWeight((v * fromU.toKg) / toU.toKg, wtDecMode);
      });
      byId('wt_b_out').value = out.join('\n');
    }

    byId('wt_val').addEventListener('input', renderWeight);
    byId('wt_unit').addEventListener('focus', function () {
      this.dataset.prev = this.value;
    });
    byId('wt_unit').addEventListener('change', function () {
      if (this.dataset.prev && this.dataset.prev !== this.value) {
        wtSwapTarget = this.dataset.prev;
      }
      renderWeight();
    });

    byId('wt_swap').addEventListener('click', () => {
      const cur = byId('wt_unit').value;
      const next = wtSwapTarget;
      wtSwapTarget = cur;
      byId('wt_unit').value = next;
      renderWeight();
    });

    document.querySelectorAll('.wt-dec-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.wt-dec-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        wtDecMode = btn.dataset.dec;
        renderWeight();
        runBatch();
      });
    });

    byId('wt_formula').addEventListener('change', renderWeight);

    byId('wt_clear').addEventListener('click', () => {
      byId('wt_val').value = '';
      renderWeight();
      byId('wt_val').focus();
    });

    byId('wt_csv').addEventListener('click', () => {
      const val = parseFloat(byId('wt_val').value);
      const src = UNIT_MAP[byId('wt_unit').value];
      if (!Number.isFinite(val)) return;
      const kg = val * src.toKg;
      const rows = [['Nhóm', 'Đơn vị', 'Ký hiệu', 'Giá trị']];
      for (const g of WEIGHT_GROUPS) {
        for (const u of g.units) {
          const res = u.id === src.id ? val : kg / u.toKg;
          rows.push([g.title, u.name, u.sym, formatWeightRaw(res, wtDecMode)]);
        }
      }
      const csv = '\uFEFF' + rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\r\n');
      downloadBlob(new Blob([csv], { type: 'text/csv;charset=utf-8' }), `weight-${val}${src.id}.csv`);
    });

    byId('wt_results').addEventListener('click', e => {
      const copyBtn = e.target.closest('[data-wt-copy]');
      if (copyBtn) {
        const uid = copyBtn.dataset.wtCopy;
        const val = parseFloat(byId('wt_val').value);
        const src = UNIT_MAP[byId('wt_unit').value];
        if (!Number.isFinite(val)) return;
        const res = uid === src.id ? val : (val * src.toKg) / UNIT_MAP[uid].toKg;
        const txt = formatWeightRaw(res, wtDecMode);
        if (navigator.clipboard) navigator.clipboard.writeText(txt).catch(() => {});
        flashBtn(copyBtn, 'Đã copy ✓');
        return;
      }
      const srcBtn = e.target.closest('[data-wt-src]');
      if (srcBtn) {
        const cur = byId('wt_unit').value;
        wtSwapTarget = cur;
        byId('wt_unit').value = srcBtn.dataset.wtSrc;
        renderWeight();
      }
    });

    // Batch events
    ['wt_b_in'].forEach(id => byId(id).addEventListener('input', runBatch));
    ['wt_b_from', 'wt_b_to'].forEach(id => byId(id).addEventListener('change', runBatch));
    byId('wt_b_copy').addEventListener('click', function () {
      const txt = byId('wt_b_out').value;
      if (!txt) return;
      if (navigator.clipboard) navigator.clipboard.writeText(txt).catch(() => {});
      flashBtn(this, 'Đã copy ✓');
    });
    byId('wt_b_csv').addEventListener('click', () => {
      const fromU = UNIT_MAP[bFrom.value];
      const toU = UNIT_MAP[bTo.value];
      const lines = byId('wt_b_in').value.replace(/\r\n?/g, '\n').split('\n');
      const rows = [[`Đầu vào (${fromU.sym})`, `Kết quả (${toU.sym})`]];
      for (const line of lines) {
        const s = line.trim();
        if (!s) continue;
        const v = parseFloat(s.replace(/,/g, ''));
        rows.push([s, Number.isFinite(v) ? formatWeightRaw((v * fromU.toKg) / toU.toKg, wtDecMode) : '']);
      }
      if (rows.length <= 1) return;
      const csv = '\uFEFF' + rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\r\n');
      downloadBlob(new Blob([csv], { type: 'text/csv;charset=utf-8' }), `weight-batch-${fromU.id}-to-${toU.id}.csv`);
    });

    renderWeight();
  }

  /* ============================================================
     2. QR CODE GENERATOR & CUSTOMIZER
     ============================================================ */
  const QR_PRESETS = [
    { name: 'Classic', fill: 'solid', fg1: '#0f172a', fg2: '#0f172a', bg: '#ffffff', eyeCustom: false, eyeColor: '#0f172a' },
    { name: 'Sunset', fill: 'linear', fg1: '#f97316', fg2: '#db2777', bg: '#fff7ed', eyeCustom: true, eyeColor: '#c2410c' },
    { name: 'Ocean', fill: 'linear', fg1: '#0284c7', fg2: '#0d9488', bg: '#f0f9ff', eyeCustom: true, eyeColor: '#0369a1' },
    { name: 'Forest', fill: 'linear', fg1: '#15803d', fg2: '#0f766e', bg: '#f0fdf4', eyeCustom: true, eyeColor: '#166534' },
    { name: 'Midnight', fill: 'radial', fg1: '#4f46e5', fg2: '#1e1b4b', bg: '#eef2ff', eyeCustom: true, eyeColor: '#3730a3' },
    { name: 'Mono', fill: 'solid', fg1: '#18181b', fg2: '#18181b', bg: '#f4f4f5', eyeCustom: false, eyeColor: '#18181b' }
  ];

  let qrType = 'url';
  let qrFillMode = 'solid';
  let qrLogoImg = null;
  let qrLogoDataUrl = null;
  let qrLastMatrix = null;

  function escWifi(s) {
    return String(s || '').replace(/([\\;,:"])/g, '\\$1');
  }

  function buildQrPayload() {
    switch (qrType) {
      case 'url':
        return byId('qr_url').value.trim();
      case 'text':
        return byId('qr_text').value;
      case 'wifi': {
        const ssid = byId('qr_wifi_ssid').value.trim();
        if (!ssid) return '';
        const pass = byId('qr_wifi_pass').value;
        const enc = byId('qr_wifi_enc').value;
        const hidden = byId('qr_wifi_hidden').checked;
        return `WIFI:T:${enc};S:${escWifi(ssid)};P:${enc === 'nopass' ? '' : escWifi(pass)};${hidden ? 'H:true;' : ''};`;
      }
      case 'email': {
        const to = byId('qr_email_to').value.trim();
        if (!to) return '';
        const sub = byId('qr_email_sub').value.trim();
        const body = byId('qr_email_body').value.trim();
        const params = [];
        if (sub) params.push('subject=' + encodeURIComponent(sub));
        if (body) params.push('body=' + encodeURIComponent(body));
        return `mailto:${to}${params.length ? '?' + params.join('&') : ''}`;
      }
      case 'phone': {
        const p = byId('qr_phone').value.trim();
        return p ? `tel:${p}` : '';
      }
      case 'sms': {
        const p = byId('qr_sms_phone').value.trim();
        const m = byId('qr_sms_msg').value.trim();
        return p ? `smsto:${p}${m ? ':' + m : ''}` : '';
      }
      case 'vcard': {
        const name = byId('qr_vc_name').value.trim();
        const phone = byId('qr_vc_phone').value.trim();
        const email = byId('qr_vc_email').value.trim();
        const org = byId('qr_vc_org').value.trim();
        const url = byId('qr_vc_url').value.trim();
        if (!name && !phone && !email) return '';
        const lines = ['BEGIN:VCARD', 'VERSION:3.0'];
        if (name) lines.push(`FN:${name}`, `N:${name};;;;`);
        if (org) lines.push(`ORG:${org}`);
        if (phone) lines.push(`TEL;TYPE=CELL:${phone}`);
        if (email) lines.push(`EMAIL:${email}`);
        if (url) lines.push(`URL:${url}`);
        lines.push('END:VCARD');
        return lines.join('\n');
      }
      default:
        return '';
    }
  }

  function hexToRgb(hex) {
    const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
    if (!m) return [0, 0, 0];
    const n = parseInt(m[1], 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function relLuminance(hex) {
    const [r, g, b] = hexToRgb(hex).map(v => {
      const c = v / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  function contrastRatio(c1, c2) {
    const l1 = relLuminance(c1);
    const l2 = relLuminance(c2);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }

  function isFinderModule(x, y, n) {
    return (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7);
  }

  function getQrConfig() {
    return {
      fill: qrFillMode,
      fg1: byId('qr_fg1').value,
      fg2: byId('qr_fg2').value,
      angle: parseInt(byId('qr_grad_angle').value, 10) || 45,
      bg: byId('qr_bg').value,
      transparent: byId('qr_transparent').checked,
      eyeCustom: byId('qr_eye_custom').checked,
      eyeColor: byId('qr_eye_color').value,
      dotStyle: byId('qr_dot_style').value,
      eyeFrame: byId('qr_eye_frame').value,
      eyeBall: byId('qr_eye_ball').value,
      ecc: byId('qr_ecc').value,
      size: parseInt(byId('qr_size').value, 10) || 512,
      margin: parseInt(byId('qr_margin').value, 10) || 4,
      logoSizePct: parseInt(byId('qr_logo_size').value, 10) || 22,
      logoBg: byId('qr_logo_bg').checked,
      frameOn: byId('qr_frame_on').checked,
      frameText: byId('qr_frame_text').value.trim() || 'QUÉT TÔI',
      frameBg: byId('qr_frame_bg').value,
      frameColor: byId('qr_frame_color').value
    };
  }

  function roundedRectPath(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function drawQrToCanvas(canvas, qr, cfg, renderSize) {
    const frameH = cfg.frameOn ? Math.round(renderSize * 0.16) : 0;
    const totalW = renderSize;
    const totalH = renderSize + frameH;
    canvas.width = totalW;
    canvas.height = totalH;

    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, totalW, totalH);

    // Background
    if (!cfg.transparent) {
      ctx.fillStyle = cfg.bg;
      ctx.fillRect(0, 0, totalW, totalH);
    }

    const n = qr.size;
    const totalMods = n + cfg.margin * 2;
    const cell = renderSize / totalMods;
    const offset = cfg.margin * cell;

    // Foreground fill style
    let fgStyle = cfg.fg1;
    if (cfg.fill === 'linear') {
      const rad = (cfg.angle * Math.PI) / 180;
      const cx = renderSize / 2, cy = renderSize / 2;
      const len = renderSize / 2;
      const grad = ctx.createLinearGradient(
        cx - Math.cos(rad) * len, cy - Math.sin(rad) * len,
        cx + Math.cos(rad) * len, cy + Math.sin(rad) * len
      );
      grad.addColorStop(0, cfg.fg1);
      grad.addColorStop(1, cfg.fg2);
      fgStyle = grad;
    } else if (cfg.fill === 'radial') {
      const c = renderSize / 2;
      const grad = ctx.createRadialGradient(c, c, renderSize * 0.05, c, c, renderSize * 0.65);
      grad.addColorStop(0, cfg.fg1);
      grad.addColorStop(1, cfg.fg2);
      fgStyle = grad;
    }

    // Logo exclusion zone (so dots don't poke behind transparent logo edges)
    let logoBox = null;
    if (qrLogoImg) {
      const lw = renderSize * (cfg.logoSizePct / 100);
      const pad = cfg.logoBg ? cell * 0.7 : 0;
      logoBox = {
        x: (renderSize - lw) / 2 - pad,
        y: (renderSize - lw) / 2 - pad,
        w: lw + pad * 2,
        h: lw + pad * 2,
        innerX: (renderSize - lw) / 2,
        innerY: (renderSize - lw) / 2,
        innerSize: lw
      };
    }

    // Draw data modules
    ctx.fillStyle = fgStyle;
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        if (!qr.getModule(x, y) || isFinderModule(x, y, n)) continue;
        const px = offset + x * cell;
        const py = offset + y * cell;

        if (logoBox && cfg.logoBg) {
          const cx = px + cell / 2, cy = py + cell / 2;
          if (cx > logoBox.x && cx < logoBox.x + logoBox.w && cy > logoBox.y && cy < logoBox.y + logoBox.h) {
            continue;
          }
        }

        if (cfg.dotStyle === 'dots') {
          ctx.beginPath();
          ctx.arc(px + cell / 2, py + cell / 2, cell * 0.44, 0, Math.PI * 2);
          ctx.fill();
        } else if (cfg.dotStyle === 'rounded') {
          const pad = cell * 0.06;
          roundedRectPath(ctx, px + pad, py + pad, cell - pad * 2, cell - pad * 2, cell * 0.34);
          ctx.fill();
        } else {
          ctx.fillRect(px, py, cell + 0.35, cell + 0.35);
        }
      }
    }

    // Draw 3 finder eyes
    const eyeFill = cfg.eyeCustom ? cfg.eyeColor : fgStyle;
    const eyes = [[0, 0], [n - 7, 0], [0, n - 7]];
    for (const [ex, ey] of eyes) {
      const x0 = offset + ex * cell;
      const y0 = offset + ey * cell;
      const outer = 7 * cell;
      const inner = 3 * cell;

      ctx.strokeStyle = eyeFill;
      ctx.lineWidth = cell;
      if (cfg.eyeFrame === 'dot') {
        ctx.beginPath();
        ctx.arc(x0 + outer / 2, y0 + outer / 2, 3 * cell, 0, Math.PI * 2);
        ctx.stroke();
      } else if (cfg.eyeFrame === 'rounded') {
        roundedRectPath(ctx, x0 + cell / 2, y0 + cell / 2, 6 * cell, 6 * cell, cell * 1.6);
        ctx.stroke();
      } else {
        ctx.strokeRect(x0 + cell / 2, y0 + cell / 2, 6 * cell, 6 * cell);
      }

      ctx.fillStyle = eyeFill;
      if (cfg.eyeBall === 'dot') {
        ctx.beginPath();
        ctx.arc(x0 + outer / 2, y0 + outer / 2, inner / 2, 0, Math.PI * 2);
        ctx.fill();
      } else if (cfg.eyeBall === 'rounded') {
        roundedRectPath(ctx, x0 + 2 * cell, y0 + 2 * cell, inner, inner, cell * 0.85);
        ctx.fill();
      } else {
        ctx.fillRect(x0 + 2 * cell, y0 + 2 * cell, inner, inner);
      }
    }

    // Draw logo
    if (qrLogoImg && logoBox) {
      if (cfg.logoBg) {
        ctx.fillStyle = cfg.transparent ? '#ffffff' : cfg.bg;
        roundedRectPath(ctx, logoBox.x, logoBox.y, logoBox.w, logoBox.h, Math.max(6, cell * 1.1));
        ctx.fill();
      }
      const ratio = Math.min(logoBox.innerSize / qrLogoImg.naturalWidth, logoBox.innerSize / qrLogoImg.naturalHeight);
      const dw = qrLogoImg.naturalWidth * ratio;
      const dh = qrLogoImg.naturalHeight * ratio;
      const dx = logoBox.innerX + (logoBox.innerSize - dw) / 2;
      const dy = logoBox.innerY + (logoBox.innerSize - dh) / 2;
      ctx.drawImage(qrLogoImg, dx, dy, dw, dh);
    }

    // Caption frame
    if (cfg.frameOn && frameH > 0) {
      const padX = Math.round(renderSize * 0.06);
      const barH = Math.round(frameH * 0.74);
      const barY = renderSize + Math.round((frameH - barH) * 0.25);
      ctx.fillStyle = cfg.frameBg;
      roundedRectPath(ctx, padX, barY, renderSize - padX * 2, barH, barH * 0.28);
      ctx.fill();

      ctx.fillStyle = cfg.frameColor;
      const fontSize = Math.max(14, Math.round(barH * 0.46));
      ctx.font = `800 ${fontSize}px "Segoe UI", system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(cfg.frameText, renderSize / 2, barY + barH / 2 + 1, renderSize - padX * 2 - 20);
    }
  }

  function escXml(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function buildQrSvg(qr, cfg) {
    const size = cfg.size;
    const frameH = cfg.frameOn ? Math.round(size * 0.16) : 0;
    const totalH = size + frameH;
    const n = qr.size;
    const totalMods = n + cfg.margin * 2;
    const cell = size / totalMods;
    const offset = cfg.margin * cell;

    let defs = '';
    let fgAttr = cfg.fg1;
    if (cfg.fill === 'linear') {
      const rad = (cfg.angle * Math.PI) / 180;
      const x1 = (50 - Math.cos(rad) * 50).toFixed(1);
      const y1 = (50 - Math.sin(rad) * 50).toFixed(1);
      const x2 = (50 + Math.cos(rad) * 50).toFixed(1);
      const y2 = (50 + Math.sin(rad) * 50).toFixed(1);
      defs = `<defs><linearGradient id="qrFg" x1="${x1}%" y1="${y1}%" x2="${x2}%" y2="${y2}%"><stop offset="0%" stop-color="${cfg.fg1}"/><stop offset="100%" stop-color="${cfg.fg2}"/></linearGradient></defs>`;
      fgAttr = 'url(#qrFg)';
    } else if (cfg.fill === 'radial') {
      defs = `<defs><radialGradient id="qrFg" cx="50%" cy="50%" r="65%"><stop offset="0%" stop-color="${cfg.fg1}"/><stop offset="100%" stop-color="${cfg.fg2}"/></radialGradient></defs>`;
      fgAttr = 'url(#qrFg)';
    }

    let logoBox = null;
    if (qrLogoImg && qrLogoDataUrl) {
      const lw = size * (cfg.logoSizePct / 100);
      const pad = cfg.logoBg ? cell * 0.7 : 0;
      logoBox = {
        x: (size - lw) / 2 - pad,
        y: (size - lw) / 2 - pad,
        w: lw + pad * 2,
        h: lw + pad * 2,
        innerX: (size - lw) / 2,
        innerY: (size - lw) / 2,
        innerSize: lw
      };
    }

    const parts = [
      `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${totalH}" viewBox="0 0 ${size} ${totalH}">`,
      defs
    ];
    if (!cfg.transparent) {
      parts.push(`<rect width="${size}" height="${totalH}" fill="${cfg.bg}"/>`);
    }

    // Data modules
    const modShapes = [];
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        if (!qr.getModule(x, y) || isFinderModule(x, y, n)) continue;
        const px = offset + x * cell;
        const py = offset + y * cell;
        if (logoBox && cfg.logoBg) {
          const cx = px + cell / 2, cy = py + cell / 2;
          if (cx > logoBox.x && cx < logoBox.x + logoBox.w && cy > logoBox.y && cy < logoBox.y + logoBox.h) continue;
        }
        if (cfg.dotStyle === 'dots') {
          modShapes.push(`<circle cx="${(px + cell / 2).toFixed(2)}" cy="${(py + cell / 2).toFixed(2)}" r="${(cell * 0.44).toFixed(2)}"/>`);
        } else if (cfg.dotStyle === 'rounded') {
          const pad = cell * 0.06;
          modShapes.push(`<rect x="${(px + pad).toFixed(2)}" y="${(py + pad).toFixed(2)}" width="${(cell - pad * 2).toFixed(2)}" height="${(cell - pad * 2).toFixed(2)}" rx="${(cell * 0.34).toFixed(2)}"/>`);
        } else {
          modShapes.push(`<rect x="${px.toFixed(2)}" y="${py.toFixed(2)}" width="${(cell + 0.15).toFixed(2)}" height="${(cell + 0.15).toFixed(2)}"/>`);
        }
      }
    }
    parts.push(`<g fill="${fgAttr}">${modShapes.join('')}</g>`);

    // Finder eyes
    const eyeFill = cfg.eyeCustom ? cfg.eyeColor : fgAttr;
    const eyes = [[0, 0], [n - 7, 0], [0, n - 7]];
    for (const [ex, ey] of eyes) {
      const x0 = offset + ex * cell;
      const y0 = offset + ey * cell;
      const outer = 7 * cell;
      const inner = 3 * cell;

      if (cfg.eyeFrame === 'dot') {
        parts.push(`<circle cx="${(x0 + outer / 2).toFixed(2)}" cy="${(y0 + outer / 2).toFixed(2)}" r="${(3 * cell).toFixed(2)}" fill="none" stroke="${eyeFill}" stroke-width="${cell.toFixed(2)}"/>`);
      } else {
        const rx = cfg.eyeFrame === 'rounded' ? (cell * 1.6).toFixed(2) : '0';
        parts.push(`<rect x="${(x0 + cell / 2).toFixed(2)}" y="${(y0 + cell / 2).toFixed(2)}" width="${(6 * cell).toFixed(2)}" height="${(6 * cell).toFixed(2)}" rx="${rx}" fill="none" stroke="${eyeFill}" stroke-width="${cell.toFixed(2)}"/>`);
      }

      if (cfg.eyeBall === 'dot') {
        parts.push(`<circle cx="${(x0 + outer / 2).toFixed(2)}" cy="${(y0 + outer / 2).toFixed(2)}" r="${(inner / 2).toFixed(2)}" fill="${eyeFill}"/>`);
      } else {
        const rx = cfg.eyeBall === 'rounded' ? (cell * 0.85).toFixed(2) : '0';
        parts.push(`<rect x="${(x0 + 2 * cell).toFixed(2)}" y="${(y0 + 2 * cell).toFixed(2)}" width="${inner.toFixed(2)}" height="${inner.toFixed(2)}" rx="${rx}" fill="${eyeFill}"/>`);
      }
    }

    // Logo
    if (qrLogoImg && logoBox) {
      if (cfg.logoBg) {
        const bgCol = cfg.transparent ? '#ffffff' : cfg.bg;
        parts.push(`<rect x="${logoBox.x.toFixed(2)}" y="${logoBox.y.toFixed(2)}" width="${logoBox.w.toFixed(2)}" height="${logoBox.h.toFixed(2)}" rx="${Math.max(6, cell * 1.1).toFixed(2)}" fill="${bgCol}"/>`);
      }
      parts.push(`<image href="${qrLogoDataUrl}" x="${logoBox.innerX.toFixed(2)}" y="${logoBox.innerY.toFixed(2)}" width="${logoBox.innerSize.toFixed(2)}" height="${logoBox.innerSize.toFixed(2)}" preserveAspectRatio="xMidYMid meet"/>`);
    }

    // Caption frame
    if (cfg.frameOn && frameH > 0) {
      const padX = Math.round(size * 0.06);
      const barH = Math.round(frameH * 0.74);
      const barY = size + Math.round((frameH - barH) * 0.25);
      const fontSize = Math.max(14, Math.round(barH * 0.46));
      parts.push(`<rect x="${padX}" y="${barY}" width="${size - padX * 2}" height="${barH}" rx="${(barH * 0.28).toFixed(1)}" fill="${cfg.frameBg}"/>`);
      parts.push(`<text x="${size / 2}" y="${barY + barH / 2 + fontSize * 0.34}" text-anchor="middle" font-family="Segoe UI, system-ui, sans-serif" font-weight="800" font-size="${fontSize}" fill="${cfg.frameColor}">${escXml(cfg.frameText)}</text>`);
    }

    parts.push('</svg>');
    return parts.join('');
  }

  function renderQr() {
    const payload = buildQrPayload();
    const cfg = getQrConfig();
    const canvas = byId('qr_canvas');
    const metaEl = byId('qr_meta');
    const warnEl = byId('qr_warn');

    const maxBytes = window.QREngine.maxBytesForLevel(cfg.ecc);
    const byteLen = window.QREngine.toUtf8Bytes(payload).length;

    if (!payload) {
      qrLastMatrix = null;
      const ctx = canvas.getContext('2d');
      canvas.width = 400;
      canvas.height = 400;
      ctx.clearRect(0, 0, 400, 400);
      ctx.fillStyle = '#a3adbb';
      ctx.font = '600 15px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Nhập nội dung để tạo mã QR', 200, 200);
      metaEl.textContent = `0 ký tự · 0 / ${maxBytes.toLocaleString('en-US')} bytes`;
      warnEl.className = 'df-banner';
      warnEl.textContent = '';
      return;
    }

    try {
      const qr = window.QREngine.encodeText(payload, cfg.ecc);
      qrLastMatrix = qr;
      drawQrToCanvas(canvas, qr, cfg, 512);

      const pct = Math.max(1, Math.round((byteLen / maxBytes) * 100));
      metaEl.textContent = `${payload.length} ký tự · ${byteLen} / ${maxBytes.toLocaleString('en-US')} bytes (${pct}%) · QR v${qr.version} (${qr.size}×${qr.size})`;

      // Warnings
      const warns = [];
      if (!cfg.transparent && contrastRatio(cfg.fg1, cfg.bg) < 2.5) {
        warns.push('Độ tương phản giữa màu mã QR và nền khá thấp, điện thoại có thể khó quét.');
      }
      if (qrLogoImg && (cfg.ecc === 'L' || cfg.ecc === 'M')) {
        warns.push('Đang có Logo — nên chọn mức sửa lỗi H (30%) để quét ổn định nhất.');
      }
      if (byteLen > 600) {
        warns.push('Nội dung dài khiến mã QR dày đặc, nên xuất kích thước ≥ 1000px.');
      }
      if (warns.length) {
        warnEl.className = 'df-banner warn';
        warnEl.textContent = '⚠ ' + warns.join(' ');
      } else {
        warnEl.className = 'df-banner';
        warnEl.textContent = '';
      }
    } catch (err) {
      qrLastMatrix = null;
      warnEl.className = 'df-banner warn';
      warnEl.textContent = '⚠ ' + err.message;
    }
  }

  function syncColorPair(colorId, hexId) {
    const col = byId(colorId);
    const hex = byId(hexId);
    col.addEventListener('input', () => {
      hex.value = col.value;
      renderQr();
    });
    hex.addEventListener('input', () => {
      if (/^#[0-9a-f]{6}$/i.test(hex.value.trim())) {
        col.value = hex.value.trim();
        renderQr();
      }
    });
  }

  function setColorPair(colorId, hexId, val) {
    byId(colorId).value = val;
    byId(hexId).value = val;
  }

  function updateQrFillUI() {
    document.querySelectorAll('.qr-fill-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.fill === qrFillMode);
    });
    byId('qr_fg2_wrap').style.display = qrFillMode === 'solid' ? 'none' : '';
    byId('qr_angle_wrap').style.display = qrFillMode === 'linear' ? '' : 'none';
  }

  function initQr() {
    if (!byId('qr_canvas') || !window.QREngine) return;

    // Presets
    const presetsEl = byId('qr_presets');
    presetsEl.innerHTML = QR_PRESETS.map((p, idx) => {
      const sw = p.fill === 'solid' ? p.fg1 : `linear-gradient(135deg, ${p.fg1}, ${p.fg2})`;
      return `<button type="button" class="qr-preset" data-preset="${idx}"><span class="qr-swatch" style="background:${sw}"></span>${p.name}</button>`;
    }).join('');

    presetsEl.addEventListener('click', e => {
      const btn = e.target.closest('[data-preset]');
      if (!btn) return;
      const p = QR_PRESETS[parseInt(btn.dataset.preset, 10)];
      qrFillMode = p.fill;
      updateQrFillUI();
      setColorPair('qr_fg1', 'qr_fg1_hex', p.fg1);
      setColorPair('qr_fg2', 'qr_fg2_hex', p.fg2);
      setColorPair('qr_bg', 'qr_bg_hex', p.bg);
      byId('qr_eye_custom').checked = p.eyeCustom;
      byId('qr_eye_color_wrap').style.display = p.eyeCustom ? '' : 'none';
      setColorPair('qr_eye_color', 'qr_eye_color_hex', p.eyeColor);
      byId('qr_transparent').checked = false;
      renderQr();
    });

    // Content type tabs
    document.querySelectorAll('.qr-type-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.qr-type-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.qr-pane').forEach(p => p.classList.remove('active'));
        btn.classList.add('active');
        qrType = btn.dataset.qtype;
        byId('qr_pane_' + qrType).classList.add('active');
        renderQr();
      });
    });

    // Customizer sub-tabs (Color / Shape / Logo & Frame / Tech)
    document.querySelectorAll('.qr-ctab').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.qr-ctab').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.qr-cpanel').forEach(p => p.classList.remove('active'));
        btn.classList.add('active');
        const panel = byId(btn.dataset.qpanel);
        if (panel) panel.classList.add('active');
      });
    });

    // Fill mode buttons
    document.querySelectorAll('.qr-fill-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        qrFillMode = btn.dataset.fill;
        updateQrFillUI();
        renderQr();
      });
    });

    // Sync color inputs
    syncColorPair('qr_fg1', 'qr_fg1_hex');
    syncColorPair('qr_fg2', 'qr_fg2_hex');
    syncColorPair('qr_bg', 'qr_bg_hex');
    syncColorPair('qr_eye_color', 'qr_eye_color_hex');
    syncColorPair('qr_frame_bg', 'qr_frame_bg_hex');
    syncColorPair('qr_frame_color', 'qr_frame_color_hex');

    // Content & option listeners
    [
      'qr_url', 'qr_text', 'qr_wifi_ssid', 'qr_wifi_pass', 'qr_email_to', 'qr_email_sub',
      'qr_email_body', 'qr_phone', 'qr_sms_phone', 'qr_sms_msg', 'qr_vc_name', 'qr_vc_phone',
      'qr_vc_email', 'qr_vc_org', 'qr_vc_url', 'qr_frame_text'
    ].forEach(id => byId(id).addEventListener('input', renderQr));

    [
      'qr_wifi_enc', 'qr_wifi_hidden', 'qr_transparent', 'qr_dot_style', 'qr_eye_frame',
      'qr_eye_ball', 'qr_ecc', 'qr_size', 'qr_logo_bg'
    ].forEach(id => byId(id).addEventListener('change', renderQr));

    byId('qr_grad_angle').addEventListener('input', function () {
      byId('qr_angle_val').textContent = this.value + '°';
      renderQr();
    });
    byId('qr_margin').addEventListener('input', function () {
      byId('qr_margin_val').textContent = this.value;
      renderQr();
    });
    byId('qr_logo_size').addEventListener('input', function () {
      byId('qr_logo_size_val').textContent = this.value + '%';
      renderQr();
    });

    byId('qr_eye_custom').addEventListener('change', function () {
      byId('qr_eye_color_wrap').style.display = this.checked ? '' : 'none';
      renderQr();
    });
    byId('qr_frame_on').addEventListener('change', function () {
      byId('qr_frame_opts').style.display = this.checked ? '' : 'none';
      renderQr();
    });

    // Logo upload
    byId('qr_logo_file').addEventListener('change', function () {
      const file = this.files && this.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = ev => {
        const dataUrl = ev.target.result;
        const img = new Image();
        img.onload = () => {
          qrLogoImg = img;
          qrLogoDataUrl = dataUrl;
          byId('qr_logo_name').textContent = file.name;
          byId('qr_logo_clear').style.display = '';
          byId('qr_logo_opts').style.display = '';
          if (byId('qr_ecc').value === 'L' || byId('qr_ecc').value === 'M') {
            byId('qr_ecc').value = 'H';
          }
          renderQr();
        };
        img.src = dataUrl;
      };
      reader.readAsDataURL(file);
    });

    byId('qr_logo_clear').addEventListener('click', () => {
      qrLogoImg = null;
      qrLogoDataUrl = null;
      byId('qr_logo_file').value = '';
      byId('qr_logo_name').textContent = 'Chưa chọn logo';
      byId('qr_logo_clear').style.display = 'none';
      byId('qr_logo_opts').style.display = 'none';
      renderQr();
    });

    // Export PNG
    byId('qr_dl_png').addEventListener('click', () => {
      if (!qrLastMatrix) return;
      const cfg = getQrConfig();
      const off = document.createElement('canvas');
      drawQrToCanvas(off, qrLastMatrix, cfg, cfg.size);
      off.toBlob(blob => {
        if (blob) downloadBlob(blob, `qrcode-${cfg.size}px.png`);
      }, 'image/png');
    });

    // Export SVG
    byId('qr_dl_svg').addEventListener('click', () => {
      if (!qrLastMatrix) return;
      const cfg = getQrConfig();
      const svg = buildQrSvg(qrLastMatrix, cfg);
      downloadBlob(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }), 'qrcode.svg');
    });

    // Copy Image
    byId('qr_copy_img').addEventListener('click', function () {
      if (!qrLastMatrix) return;
      const cfg = getQrConfig();
      const off = document.createElement('canvas');
      drawQrToCanvas(off, qrLastMatrix, cfg, cfg.size);
      off.toBlob(async blob => {
        if (!blob) return;
        try {
          if (navigator.clipboard && window.ClipboardItem) {
            await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
            flashBtn(this, 'Đã copy ảnh ✓');
          } else {
            flashBtn(this, 'Trình duyệt không hỗ trợ');
          }
        } catch {
          flashBtn(this, 'Không thể copy');
        }
      }, 'image/png');
    });

    // Reset
    byId('qr_reset').addEventListener('click', () => {
      qrFillMode = 'solid';
      updateQrFillUI();
      setColorPair('qr_fg1', 'qr_fg1_hex', '#0f172a');
      setColorPair('qr_fg2', 'qr_fg2_hex', '#2563eb');
      setColorPair('qr_bg', 'qr_bg_hex', '#ffffff');
      setColorPair('qr_eye_color', 'qr_eye_color_hex', '#2563eb');
      setColorPair('qr_frame_bg', 'qr_frame_bg_hex', '#0f172a');
      setColorPair('qr_frame_color', 'qr_frame_color_hex', '#ffffff');
      byId('qr_grad_angle').value = 45;
      byId('qr_angle_val').textContent = '45°';
      byId('qr_transparent').checked = false;
      byId('qr_eye_custom').checked = false;
      byId('qr_eye_color_wrap').style.display = 'none';
      byId('qr_dot_style').value = 'square';
      byId('qr_eye_frame').value = 'square';
      byId('qr_eye_ball').value = 'square';
      byId('qr_ecc').value = 'M';
      byId('qr_size').value = '512';
      byId('qr_margin').value = 4;
      byId('qr_margin_val').textContent = '4';
      byId('qr_frame_on').checked = false;
      byId('qr_frame_opts').style.display = 'none';
      byId('qr_frame_text').value = 'QUÉT TÔI';
      byId('qr_logo_clear').click();
      renderQr();
    });

    renderQr();
  }

  initWeight();
  initQr();
})();
