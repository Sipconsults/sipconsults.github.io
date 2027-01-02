/* SipFinance engine: router, academy progress, glossary, calculators, Stock Checker, watchlist.
   Everything runs in the browser. Nothing is sent anywhere. */
(function () {
  'use strict';
  var D = document, W = window, S = W.SIPFIN || { tools: [], lessons: 0, biases: [] };
  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function store(k, v) { try { if (v === undefined) { var x = localStorage.getItem(k); return x ? JSON.parse(x) : null; } localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
  function fmt(n, dp) { if (!isFinite(n)) return 'n/a'; dp = dp == null ? 0 : dp; return Number(n).toLocaleString('en-US', { minimumFractionDigits: dp, maximumFractionDigits: dp }); }
  function pct(n, dp) { return isFinite(n) ? fmt(n * 100, dp == null ? 1 : dp) + '%' : 'n/a'; }
  function num(v) { if (v == null) return NaN; v = String(v).replace(/[, ₦$]/g, '').trim(); return v === '' ? NaN : parseFloat(v); }
  function toast(m) { var t = D.createElement('div'); t.className = 'toast'; t.textContent = m; D.body.appendChild(t); setTimeout(function () { t.remove(); }, 2600); }
  function copy(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text).then(function () { toast('Copied'); }, function () { fallback(); });
    fallback();
    function fallback() { var a = D.createElement('textarea'); a.value = text; D.body.appendChild(a); a.select(); try { D.execCommand('copy'); toast('Copied'); } catch (e) {} a.remove(); }
  }

  /* ---------- Router ---------- */
  var VIEWS = $$('section.view').map(function (s) { return s.getAttribute('data-view'); });
  var TABOF = { compare: 'compare', home: 'home', faith: 'home', learn: 'learn', glossary: 'learn', invest: 'invest', stocks: 'invest', capital: 'invest', money: 'invest', buy: 'invest', tools: 'tools', check: 'check' };
  var first = true;
  function show(view, target) {
    $$('section.view').forEach(function (s) { s.classList.toggle('on', s.getAttribute('data-view') === view); });
    var tab = TABOF[view] || 'home';
    $$('[data-tab]').forEach(function (a) { var on = a.getAttribute('data-tab') === tab; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    var el = target && D.getElementById(target);
    if (el) {
      if (el.tagName === 'DETAILS') el.open = true;
      setTimeout(function () { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 40);
    } else { W.scrollTo(0, 0); }
    if (!first) try { if (W.gtag) W.gtag('event', 'page_view', { page_title: 'SipFinance ' + view, page_location: location.href }); } catch (e) {}
    first = false;
  }
  function route() {
    var h = decodeURIComponent(location.hash.replace(/^#/, '')) || 'check';
    if (h === 'board') { show('check'); setTimeout(function () { var b = D.getElementById('azBoard'); if (b) b.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 1500); return; }
    var parts = h.split('/'), v = parts[0], sub = parts[1];
    if (VIEWS.indexOf(v) >= 0) {
      if (v === 'tools' && sub) { openTool(sub); return show('tools', 'tool-' + sub); }
      if (v === 'learn' && sub) return show('learn', 'learn-' + sub);
      if (v === 'buy' && sub) return show('buy', 'buy-' + sub);
      if (v === 'check' && sub) { show('check'); if (DB.length) { var f = DB.filter(function (x) { return x.sym.toLowerCase() === sub.toLowerCase(); })[0]; if (f && (!AZ.sel || AZ.sel.sym !== f.sym)) pick(f); } return; }
      return show(v);
    }
    var el = D.getElementById(h);
    if (el) { var sec = el.closest('section.view'); if (sec) return show(sec.getAttribute('data-view'), h); }
    show('home');
  }
  W.addEventListener('hashchange', route);

  /* ---------- Academy progress ---------- */
  var done = store('sipfin.done') || [];
  function paintProgress() {
    $$('details.lesson').forEach(function (d) {
      var k = d.getAttribute('data-lesson'), on = done.indexOf(k) >= 0;
      d.classList.toggle('done', on);
      var b = $('[data-done]', d); if (b) b.textContent = on ? 'Learned. Tap to undo' : 'Mark as learned';
    });
    var n = $$('details.lesson').length || S.lessons || 1, c = done.length;
    var lp = $('#lp'), lpt = $('#lpt');
    if (lp) lp.style.width = Math.min(100, c / n * 100) + '%';
    if (lpt) lpt.textContent = c + ' of ' + n + ' learned';
    $$('[data-learned]').forEach(function (x) { x.textContent = c + ' of ' + n; });
  }
  D.addEventListener('click', function (e) {
    var b = e.target.closest('[data-done]'); if (!b) return;
    var k = b.getAttribute('data-done'), i = done.indexOf(k);
    if (i >= 0) done.splice(i, 1); else { done.push(k); toast('Lesson learned. Keep going'); }
    store('sipfin.done', done); paintProgress();
    try { var r = store('sipapp.r') || {}; var t = new Date().toISOString().slice(0, 10); r[t] = r[t] || {}; r[t].finance = 1; store('sipapp.r', r); } catch (er) {}
  });

  /* ---------- Glossary ---------- */
  var gls = $('#gls');
  if (gls) gls.addEventListener('input', function () {
    var q = gls.value.trim().toLowerCase(), shown = 0;
    $$('#glist .gl').forEach(function (g) { var ok = !q || g.getAttribute('data-t').indexOf(q) >= 0; g.style.display = ok ? '' : 'none'; if (ok) shown++; });
    var none = $('#glnone');
    if (!none) { none = D.createElement('p'); none.id = 'glnone'; none.className = 'lead'; $('#glist').after(none); }
    none.textContent = shown ? '' : 'No match yet. Try a shorter word.';
  });

  /* ---------- Calculators ---------- */
  function field(id, label, val, help, type) {
    return '<div class="f"><label for="' + id + '">' + label + '</label><input id="' + id + '" inputmode="decimal" type="' + (type || 'text') + '" value="' + esc(val) + '" autocomplete="off">' + (help ? '<small>' + help + '</small>' : '') + '</div>';
  }
  function sel(id, label, opts, help) {
    return '<div class="f"><label for="' + id + '">' + label + '</label><select id="' + id + '">' + opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (o[2] ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>' + (help ? '<small>' + help + '</small>' : '') + '</div>';
  }
  function kv(pairs, note) {
    return '<div class="k">' + pairs.map(function (p) { return '<div><span>' + p[0] + '</span><b>' + p[1] + '</b></div>'; }).join('') + '</div>' + (note ? '<p>' + note + '</p>' : '');
  }
  function v(id) { var el = D.getElementById(id); return el ? el.value : ''; }
  function n(id) { return num(v(id)); }
  var N = '₦';

  var TOOLS = {
    growth: {
      form: field('g_start', 'Starting amount (₦)', '100,000') + field('g_month', 'Added every month (₦)', '20,000') + field('g_rate', 'Expected return per year (%)', '15', 'An assumption. Shares have no fixed return.') + field('g_years', 'Years', '10') + field('g_inf', 'Inflation per year (%)', '15', 'Check the latest rate on the NBS website.'),
      calc: function () {
        var P = n('g_start') || 0, m = n('g_month') || 0, r = (n('g_rate') || 0) / 100 / 12, y = n('g_years') || 0, inf = (n('g_inf') || 0) / 100, months = Math.round(y * 12);
        var fv = P * Math.pow(1 + r, months) + (r ? m * (Math.pow(1 + r, months) - 1) / r : m * months);
        var paid = P + m * months, real = fv / Math.pow(1 + inf, y);
        return kv([['You put in', N + fmt(paid)], ['It could grow to', N + fmt(fv)], ['In today\'s money', N + fmt(real)], ['Growth earned', N + fmt(fv - paid)]],
          real < paid ? 'At these rates your money grows in naira but loses buying power, because inflation is higher than your return.' : 'Your money grows faster than prices in this example. Real returns vary year to year.');
      }
    },
    tbill: {
      form: field('t_face', 'Face value (₦)', '1,000,000', 'The amount paid back at maturity.') + sel('t_days', 'Tenor', [['91', '91 days'], ['182', '182 days'], ['364', '364 days', 1]]) + field('t_rate', 'Discount rate (%)', '18', 'Use the rate from the latest CBN auction result or your bank.'),
      calc: function () {
        var F = n('t_face'), t = n('t_days'), d = n('t_rate') / 100;
        var price = F * (1 - d * t / 365), interest = F - price, yld = (F / price - 1) * 365 / t;
        if (!(price > 0)) return '<p>Check the numbers: the discount is too large for this tenor.</p>';
        return kv([['You pay today', N + fmt(price, 2)], ['Interest at maturity', N + fmt(interest, 2)], ['Discount rate', pct(d, 2)], ['True yield per year', pct(yld, 2)]],
          'You pay less than face value upfront and receive the full face value at maturity, so your true yield is higher than the discount rate. Banks may charge a fee, and the CBN direct minimum is over ₦50 million.');
      }
    },
    bond: {
      form: field('b_amt', 'Amount invested (₦)', '500,000', 'FGN Savings Bond: from ₦5,000, in multiples of ₦1,000.') + field('b_rate', 'Coupon rate per year (%)', '17', 'Use the rate in this month\'s DMO offer.') + sel('b_years', 'Tenor', [['2', '2 years'], ['3', '3 years', 1]]) + sel('b_tax', 'Type', [['fgnsb', 'FGN Savings Bond (DMO says not taxed)', 1], ['other', 'Other bond (check tax with your broker)']]),
      calc: function () {
        var A = n('b_amt'), c = n('b_rate') / 100, y = n('b_years');
        var q = A * c / 4, total = q * 4 * y;
        return kv([['Every 3 months', N + fmt(q, 2)], ['Every year', N + fmt(q * 4, 2)], ['Total interest', N + fmt(total, 2)], ['Back at maturity', N + fmt(A)]],
          'Interest is paid every quarter and your money comes back at the end. ' + (v('b_tax') === 'fgnsb' ? 'The DMO states FGN Savings Bond interest is not taxed.' : 'Confirm the tax treatment of this bond before you buy.'));
      }
    },
    dividend: {
      form: field('d_sh', 'Number of shares', '2,000') + field('d_dps', 'Dividend per share (₦)', '2.50', 'Found in the company\'s dividend announcement on ngxgroup.com.') + field('d_price', 'Share price (₦)', '40'),
      calc: function () {
        var s = n('d_sh'), dps = n('d_dps'), p = n('d_price');
        var g = s * dps, w = g * 0.10;
        return kv([['Gross dividend', N + fmt(g, 2)], ['10% withholding tax', N + fmt(w, 2)], ['Paid to you', N + fmt(g - w, 2)], ['Dividend yield', pct(dps / p, 2)]],
          'Nigerian dividends have 10% tax deducted before payment, and for individuals that is the final tax. Yield after tax: ' + pct(dps * 0.9 / p, 2) + '.');
      }
    },
    cost: {
      form: field('c_sh', 'Number of shares', '1,000') + field('c_price', 'Price per share (₦)', '50') + field('c_brk', 'Brokerage fee (%)', '1.35', 'Usually 0.75% to 1.35%. Ask your broker.'),
      calc: function () {
        var sh = n('c_sh'), P = n('c_price'), b = n('c_brk') / 100, V = sh * P;
        var buy = { brk: V * b, vat: V * b * 0.075, sec: V * 0.003, stamp: V * 0.0008 };
        var fb = buy.brk + buy.vat + buy.sec + buy.stamp;
        var rs = b * 1.075 + 0.003 + 0.003 * 1.075 + 0.0008;
        var be = (V + fb) / (sh * (1 - rs));
        var rows = [['Brokerage', buy.brk], ['VAT on brokerage (7.5%)', buy.vat], ['SEC fee (0.3%)', buy.sec], ['Stamp duty (0.08%)', buy.stamp]];
        return kv([['Shares cost', N + fmt(V, 2)], ['Buying fees', N + fmt(fb, 2)], ['Total you pay', N + fmt(V + fb, 2)], ['Break-even price', N + fmt(be, 2)]],
          'Fees on buying: ' + rows.map(function (r) { return r[0] + ' ' + N + fmt(r[1], 2); }).join(', ') + '. When you sell you pay brokerage, VAT, NGX 0.3%, CSCS 0.3% (plus VAT) and stamp duty. The price must rise about ' + pct(be / P - 1, 2) + ' just to cover all fees both ways.');
      }
    },
    'return': {
      form: field('r_buy', 'Buy price per share', '40') + field('r_sell', 'Price now or sell price', '52') + field('r_div', 'Dividends received per share', '3') + field('r_m', 'Months held', '18'),
      calc: function () {
        var b = n('r_buy'), s = n('r_sell'), d = n('r_div') || 0, m = n('r_m');
        var r = (s - b + d) / b, a = Math.pow(1 + r, 12 / m) - 1;
        return kv([['Price gain', pct((s - b) / b)], ['Dividend part', pct(d / b)], ['Total return', pct(r)], ['Per year', isFinite(a) ? pct(a) : 'n/a']],
          'Compare the yearly figure with what a Treasury bill or money market fund paid over the same time. If a safer option paid more, the risk did not pay off. Fees are not included; use the trade cost calculator for those.');
      }
    },
    value: {
      form: field('v_eps', 'Current EPS', '5', 'Earnings per share from the latest full-year results.') + field('v_g', 'Expected EPS growth per year (%)', '12', 'Be careful: most companies cannot grow fast for long.') + field('v_n', 'Years', '5') + field('v_pe', 'P/E at the end of those years', '10', 'Use a normal P/E for the sector, not a peak one.') + field('v_r', 'Return you require per year (%)', '22', 'Set it above the Treasury bill yield, since shares carry more risk.') + field('v_p', 'Current share price', '40'),
      calc: function () {
        var e = n('v_eps'), g = n('v_g') / 100, yrs = n('v_n'), pe = n('v_pe'), r = n('v_r') / 100, p = n('v_p');
        var fe = e * Math.pow(1 + g, yrs), fp = fe * pe, iv = fp / Math.pow(1 + r, yrs), mos = (iv - p) / iv;
        return kv([['EPS in ' + fmt(yrs) + ' years', fmt(fe, 2)], ['Possible price then', fmt(fp, 2)], ['Estimated value today', fmt(iv, 2)], ['Margin of safety', isFinite(mos) ? pct(mos) : 'n/a']],
          (mos >= 0.25 ? 'The price is well below this estimate.' : mos >= 0 ? 'The price is below this estimate, but with a thin cushion.' : 'The price is above this estimate.') + ' Change the growth, P/E and required return to see how much the answer moves. Dividends are left out, so this is a cautious estimate. It is a learning model, not a price target.');
      }
    },
    position: {
      form: field('p_cap', 'Total investing money (₦)', '1,000,000') + field('p_risk', 'Most you will risk on one trade (%)', '2', 'Many traders use 1% to 2%.') + field('p_in', 'Entry price', '50') + field('p_stop', 'Stop-loss price', '45', 'Often just below a support level.'),
      calc: function () {
        var c = n('p_cap'), rk = n('p_risk') / 100, e = n('p_in'), st = n('p_stop');
        if (!(e > st)) return '<p>The stop-loss must be below the entry price.</p>';
        var ra = c * rk, per = e - st, sh = Math.floor(ra / per), val = sh * e, capped = false;
        if (val > c) { sh = Math.floor(c / e); val = sh * e; capped = true; }
        return kv([['Money at risk', N + fmt(ra)], ['Risk per share', fmt(per, 2)], ['Shares to buy', fmt(sh)], ['Position size', N + fmt(val) + ' (' + pct(val / c, 0) + ')']],
          (capped ? 'Limited to the money you have. ' : '') + 'If the price hits your stop you lose about ' + N + fmt(sh * per) + ' before fees. A 2 to 1 target would be ' + fmt(e + 2 * per, 2) + '. On thinly traded shares, stops may fill at a worse price.');
      }
    },
    cgt: {
      form: field('x_pro', 'Total money from selling shares in 12 months (₦)', '20,000,000') + field('x_gain', 'Total gains in those 12 months (₦)', '3,000,000'),
      calc: function () {
        var p = n('x_pro'), g = n('x_gain');
        var ok = p < 150e6 && g <= 10e6;
        return '<div class="alert ' + (ok ? 'g' : 'y') + '"><b>' + (ok ? 'Likely exempt.' : 'Likely taxable.') + '</b> ' +
          (ok ? 'Sales below ₦150 million and gains of ₦10 million or less in 12 months are exempt under the Nigeria Tax Act 2025.' :
            'You are above ' + (p >= 150e6 ? 'the ₦150 million sales limit' : '') + (p >= 150e6 && g > 10e6 ? ' and ' : '') + (g > 10e6 ? 'the ₦10 million gains limit' : '') + '. Gains are added to your income and taxed at your personal income tax band (0% to 25%).') +
          '</div><p>Both conditions must be met for the exemption. This checker covers Nigerian shares held by individuals only. Confirm your position with a tax professional or the Nigeria Revenue Service.</p>';
      }
    },
    risk: {
      quiz: [
        ['When will you need this money?', [['Within 1 year', 0], ['In 1 to 5 years', 1], ['After 5 years', 2]]],
        ['Do you have 3 to 6 months of expenses saved?', [['No', 0], ['Partly', 1], ['Yes', 2]]],
        ['Your investment falls 30% in a month. You…', [['Sell everything', 0], ['Wait and worry', 1], ['Hold or buy more', 2]]],
        ['How steady is your income?', [['Irregular', 0], ['Mostly steady', 1], ['Very steady', 2]]],
        ['How much do you know about investing?', [['Just starting', 0], ['Some', 1], ['A lot', 2]]]
      ],
      calc: function () {
        var qs = TOOLS.risk.quiz, t = 0, ans = 0;
        qs.forEach(function (q, i) { var c = $('input[name="rq' + i + '"]:checked'); if (c) { t += +c.value; ans++; } });
        if (ans < qs.length) return '<p>Answer all ' + qs.length + ' questions to see your profile (' + ans + ' answered).</p>';
        var p = t <= 3 ? ['Careful', 'Build your emergency fund first, then use savings, money market funds and Treasury bills. Learn about shares before you buy.'] :
          t <= 7 ? ['Balanced', 'Mix money market funds, T-bills and FGN Savings Bonds with a smaller slice in shares or equity funds you hold for years.'] :
            ['Growth', 'You can take more share-market risk for long-term goals. Keep an emergency fund, spread across many companies, and avoid borrowing to invest.'];
        return kv([['Your profile', p[0]], ['Score', t + ' of 10']], p[1] + ' This is a learning guide, not personal advice.');
      }
    }
  };
  function buildTools() {
    var box = $('#toolPanels'); if (!box) return;
    box.innerHTML = S.tools.map(function (t) {
      var k = t[0], T = TOOLS[k]; if (!T) return '';
      var body = T.form ? '<div class="form">' + T.form + '</div>' :
        T.quiz.map(function (q, i) { return '<div class="fs"><b>' + (i + 1) + '. ' + esc(q[0]) + '</b><div class="seg" role="radiogroup">' + q[1].map(function (o) { return '<label class="rq"><input type="radio" name="rq' + i + '" value="' + o[1] + '"> ' + esc(o[0]) + '</label>'; }).join('') + '</div></div>'; }).join('');
      return '<article class="panel card" id="tool-' + k + '" data-tool="' + k + '"><div class="wl"><h2 style="margin:0">' + esc(t[1]) + '</h2><a class="btn sm ghost" href="#tools">All tools</a></div><p class="lead" style="margin:6px 0 12px">' + esc(t[2]) + '</p>' + body + '<div class="out" aria-live="polite"></div></article>';
    }).join('');
    $$('.panel', box).forEach(function (p) {
      var k = p.getAttribute('data-tool');
      function run() { try { $('.out', p).innerHTML = TOOLS[k].calc(); } catch (e) { $('.out', p).innerHTML = '<p>Check the numbers you entered.</p>'; } }
      p.addEventListener('input', run); p.addEventListener('change', run); run();
    });
  }
  function openTool(k) { $$('#toolPanels .panel').forEach(function (p) { p.classList.toggle('on', p.getAttribute('data-tool') === k); }); }

  /* ---------- Stock Checker ---------- */
  var SRC = {
    ngx: { cur: '₦', links: [['NGX company filings', 'https://ngxgroup.com/exchange/data/company-profile/'], ['NGX equities price list', 'https://ngxgroup.com/exchange/data/equities-price-list/'], ['Company investor relations page', '']] },
    us: { cur: '$', links: [['SEC EDGAR filings (10-K, 10-Q)', 'https://www.sec.gov/edgar/search/'], ['Company investor relations page', '']] },
    af: { cur: '', links: [['JSE (South Africa)', 'https://www.jse.co.za/'], ['NSE (Kenya)', 'https://www.nse.co.ke/'], ['GSE (Ghana)', 'https://gse.com.gh/'], ['BRVM (francophone West Africa)', 'https://www.brvm.org/']] }
  };
  var CH = [['TradingView charts (free)', 'https://www.tradingview.com/']];
  function ck(id, label) { return '<label class="bias"><input type="checkbox" id="' + id + '"><span>' + label + '</span></label>'; }
  function buildChecker() {
    var box = $('#checker'); if (!box) return;
    var biases = S.biases.map(function (b) { return '<label class="bias"><input type="checkbox" class="bz" value="' + esc(b[0]) + '"><span>' + esc(b[1]) + '</span></label>'; }).join('');
    box.innerHTML =
      '<div class="card">' +
      '<div class="wl"><b>Step 1 of 4: the stock</b><span><button class="btn sm ghost" type="button" id="ckEx">Try an example</button> <button class="btn sm ghost" type="button" id="ckClear">Clear</button></span></div>' +
      '<div class="form" style="margin-top:10px">' +
      sel('k_mkt', 'Market', [['ngx', 'Nigeria (NGX)', 1], ['us', 'United States (NYSE, Nasdaq)'], ['af', 'Other African exchange']]) +
      field('k_name', 'Company name', '') + field('k_tick', 'Ticker symbol', '', 'e.g. the code on the exchange') +
      field('k_date', 'Figures as of', new Date().toISOString().slice(0, 10), 'The date of the results and price you use.', 'date') +
      field('k_src', 'Where you got the figures (link)', '', 'Paste the filing or page so you can check it later.') +
      '</div><p class="srcs" id="k_srcs"></p></div>' +

      '<fieldset class="fs"><legend>Step 2: fundamentals (from the latest results)</legend><div class="form">' +
      field('k_price', 'Share price', '', 'Latest closing price.') +
      field('k_eps', 'EPS (earnings per share)', '', 'Income statement, last full year or last 12 months.') +
      field('k_dps', 'Dividend per share (yearly)', '', 'Leave 0 if no dividend.') +
      field('k_bvps', 'Book value per share', '', 'Shareholders\' equity ÷ number of shares.') +
      field('k_roe', 'Return on equity (%)', '', 'Profit after tax ÷ equity × 100.') +
      field('k_de', 'Debt to equity', '', 'Total borrowings ÷ equity. Skip for banks and insurers.') +
      field('k_rg', 'Revenue growth, last year (%)', '') +
      field('k_pg', 'Profit growth, last year (%)', '') +
      sel('k_yp', 'Profitable years out of the last 5', [['', 'Not sure'], ['5', '5 of 5'], ['4', '4 of 5'], ['3', '3 of 5'], ['2', '2 of 5'], ['1', '1 of 5'], ['0', '0 of 5']]) +
      field('k_hi', '52-week high', '') + field('k_lo', '52-week low', '') +
      '</div>' + ck('k_fin', 'This is a bank, insurer or other financial company (debt to equity is skipped)') + '</fieldset>' +

      '<fieldset class="fs"><legend>Step 3: chart, sentiment and warning signs</legend><div class="form">' +
      sel('k_ma200', 'Price vs 200-day average', [['', 'Not sure'], ['above', 'Above'], ['below', 'Below']], 'See the Moving averages lesson.') +
      sel('k_ma50', 'Price vs 50-day average', [['', 'Not sure'], ['above', 'Above'], ['below', 'Below']]) +
      field('k_rsi', 'RSI (14-day)', '', '0 to 100. Leave empty if unsure.') +
      sel('k_tr', 'Price trend, last 3 months', [['', 'Not sure'], ['up', 'Rising'], ['side', 'Sideways'], ['down', 'Falling']]) +
      sel('k_vol', 'Trading volume', [['', 'Not sure'], ['up', 'Higher on rising days'], ['flat', 'Normal'], ['down', 'Higher on falling days']]) +
      sel('k_news', 'Recent news about the company', [['', 'Not sure'], ['pos', 'Mostly positive'], ['neu', 'Mixed or quiet'], ['neg', 'Mostly negative']]) +
      sel('k_an', 'Analyst and broker reports', [['', 'Not sure or none'], ['buy', 'Mostly positive'], ['mix', 'Mixed'], ['sell', 'Mostly negative']]) +
      sel('k_ins', 'Directors and insiders', [['', 'Not sure'], ['buy', 'Buying shares'], ['none', 'No notable dealing'], ['sell', 'Selling heavily']], 'NGX publishes insider dealing notices.') +
      sel('k_sec', 'Sector and economy outlook', [['', 'Not sure'], ['strong', 'Supportive'], ['neu', 'Neutral'], ['weak', 'Difficult']]) +
      sel('k_mood', 'Overall market mood', [['', 'Not sure'], ['greed', 'Excited, everyone is buying'], ['norm', 'Normal'], ['fear', 'Fearful, people are selling']]) +
      '</div><p class="srcs">' + CH.map(function (c) { return '<a href="' + c[1] + '" target="_blank" rel="noopener">' + c[0] + '</a>'; }).join(' ') + '</p>' +
      '<div class="cks">' +
      ck('f_audit', 'Late, missing or qualified audited accounts') + ck('f_gc', 'Auditor or company mentions doubt about continuing as a going concern') +
      ck('f_reg', 'Recent sanction or suspension by the regulator or exchange') + ck('f_thin', 'Very few shares trade daily, hard to sell quickly') +
      ck('f_one', 'Much of the profit came from one-off gains') + ck('f_pump', 'Heavy hype in group chats or social media') +
      '</div></fieldset>' +

      '<fieldset class="fs"><legend>Step 4: check your own mind</legend><p style="margin:0 0 6px;color:var(--ink2)">Tick anything that is true for you right now.</p>' + biases + '</fieldset>' +

      '<div class="start"><button class="btn" type="button" id="ckRun">Check this stock</button></div>' +
      '<div id="ckOut" aria-live="polite"></div>' +
      '<div class="card" id="wlBox" style="margin-top:16px"></div>';

    var mk = $('#k_mkt');
    function srcs() {
      var m = SRC[mk.value];
      $('#k_srcs').innerHTML = '<b>Verify the figures here:</b> ' + m.links.map(function (l) { return l[1] ? '<a href="' + l[1] + '" target="_blank" rel="noopener">' + l[0] + '</a>' : '<span>' + l[0] + '</span>'; }).join(' · ');
    }
    mk.addEventListener('change', srcs); srcs();
    $('#ckRun').addEventListener('click', function () { runCheck(true); });
    $('#ckEx').addEventListener('click', example);
    $('#ckClear').addEventListener('click', function () { fill({}); $('#ckOut').innerHTML = ''; });
    paintWL();
  }

  var IDS = ['k_mkt', 'k_name', 'k_tick', 'k_date', 'k_src', 'k_price', 'k_eps', 'k_dps', 'k_bvps', 'k_roe', 'k_de', 'k_rg', 'k_pg', 'k_yp', 'k_hi', 'k_lo', 'k_ma200', 'k_ma50', 'k_rsi', 'k_tr', 'k_vol', 'k_news', 'k_an', 'k_ins', 'k_sec', 'k_mood'];
  var CKS = ['k_fin', 'f_audit', 'f_gc', 'f_reg', 'f_thin', 'f_one', 'f_pump'];
  function read() {
    var o = {}; IDS.forEach(function (i) { o[i] = v(i); }); CKS.forEach(function (i) { var e = D.getElementById(i); o[i] = !!(e && e.checked); });
    o.bias = $$('.bz:checked').map(function (x) { return x.value; }); return o;
  }
  function fill(o) {
    IDS.forEach(function (i) { var e = D.getElementById(i); if (!e) return; if (o[i] != null) e.value = o[i]; else if (e.tagName === 'SELECT') e.selectedIndex = i === 'k_mkt' ? 0 : 0; else e.value = i === 'k_date' ? new Date().toISOString().slice(0, 10) : ''; });
    CKS.forEach(function (i) { var e = D.getElementById(i); if (e) e.checked = !!o[i]; });
    $$('.bz').forEach(function (x) { x.checked = (o.bias || []).indexOf(x.value) >= 0; });
    $('#k_mkt').dispatchEvent(new Event('change'));
  }
  function example() {
    fill({ k_mkt: 'ngx', k_name: 'Sunrise Foods Plc (made-up example)', k_tick: 'SUNRISE', k_date: new Date().toISOString().slice(0, 10), k_src: '', k_price: '42', k_eps: '4.2', k_dps: '2.1', k_bvps: '24', k_roe: '17.5', k_de: '0.6', k_rg: '24', k_pg: '18', k_yp: '5', k_hi: '48', k_lo: '30', k_ma200: 'above', k_ma50: 'above', k_rsi: '61', k_tr: 'up', k_vol: 'flat', k_news: 'neu', k_an: 'mix', k_ins: 'none', k_sec: 'neu', k_mood: 'norm', bias: [] });
    toast('Example loaded. This company is made up');
    runCheck(true);
  }

  function tier(x, rules) { for (var i = 0; i < rules.length; i++) if (rules[i][0](x)) return rules[i][1]; return 0; }
  function score(o) {
    var m = [], cur = SRC[o.k_mkt] ? SRC[o.k_mkt].cur : '';
    var P = num(o.k_price), E = num(o.k_eps), Dv = num(o.k_dps), B = num(o.k_bvps), roe = num(o.k_roe), de = num(o.k_de), rg = num(o.k_rg), pg = num(o.k_pg), yp = num(o.k_yp), rsi = num(o.k_rsi), hi = num(o.k_hi), lo = num(o.k_lo);
    function add(grp, name, val, pts, max, why, fix) { m.push({ g: grp, n: name, v: val, p: pts, x: max, w: why, f: fix || '' }); }
    // Fundamentals
    if (isFinite(P) && isFinite(E)) {
      if (E <= 0) add('Fundamental', 'P/E ratio', 'Loss-making', 0, 10, 'The company lost money, so there is no P/E. Losses make a share riskier.', 'A return to profit would change this.');
      else {
        var mf = { ngx: 1, us: 1.8, af: 1.2 }[o.k_mkt] || 1, T = [8, 12, 18, 25, 40].map(function (t) { return Math.round(t * mf); });
        var pe = P / E, pp = tier(pe, [[function (x) { return x <= T[0]; }, 10], [function (x) { return x <= T[1]; }, 8], [function (x) { return x <= T[2]; }, 6], [function (x) { return x <= T[3]; }, 4], [function (x) { return x <= T[4]; }, 2]]);
        var nxt = pe > T[0] ? [T.filter(function (t) { return t < pe; }).pop()] : [];
        add('Fundamental', 'P/E ratio', fmt(pe, 1), pp, 10, pe <= T[1] ? 'You pay a low price for each unit of profit, compared with what is normal in this market.' : pe <= T[3] ? 'A moderate price for the profit. Compare with peers in the sector.' : 'An expensive price for today\'s profit. It needs strong growth to justify it.',
          nxt[0] ? 'A P/E of ' + nxt[0] + ' would mean a price near ' + cur + fmt(E * nxt[0], 2) + ', or EPS near ' + fmt(P / nxt[0], 2) + '.' : '');
      }
      var pg2 = isFinite(pg) ? pg : NaN;
      if (E > 0 && pg2 > 0) { var peg = (P / E) / pg2; add('Fundamental', 'PEG (P/E ÷ growth)', fmt(peg, 2), tier(peg, [[function (x) { return x <= 0.8; }, 4], [function (x) { return x <= 1.2; }, 3], [function (x) { return x <= 2; }, 1]]), 4, peg <= 1.2 ? 'The price looks reasonable for the profit growth.' : 'You pay a lot for the growth.', 'Lower price or faster growth improves this.'); }
    }
    if (isFinite(P) && isFinite(B) && B > 0) { var pb = P / B; add('Fundamental', 'Price to book', fmt(pb, 2), tier(pb, [[function (x) { return x <= 1; }, 6], [function (x) { return x <= 2; }, 5], [function (x) { return x <= 3; }, 3], [function (x) { return x <= 5; }, 2]]), 6, pb <= 1 ? 'Priced at or below the value of its net assets.' : pb <= 3 ? 'A normal premium over net assets.' : 'A high premium over net assets.', ''); }
    if (isFinite(P) && isFinite(Dv)) {
      var dy = Dv / P;
      add('Fundamental', 'Dividend yield', pct(dy), tier(dy, [[function (x) { return x >= 0.07; }, 6], [function (x) { return x >= 0.04; }, 5], [function (x) { return x >= 0.02; }, 3], [function (x) { return x > 0; }, 2], [function () { return true; }, 1]]), 6,
        dy >= 0.04 ? 'A solid cash return while you hold.' : dy > 0 ? 'A small cash return.' : 'No dividend. Fine for growth companies, but you rely on the price rising.', '');
      if (isFinite(E) && E > 0 && Dv > E) add('Fundamental', 'Dividend cover', fmt(E / Dv, 2) + '×', 0, 4, 'The dividend is larger than profit. It may be cut unless profit rises.', 'Cover above 1.5× is safer.');
      else if (isFinite(E) && E > 0 && Dv > 0) add('Fundamental', 'Dividend cover', fmt(E / Dv, 2) + '×', E / Dv >= 1.5 ? 4 : 2, 4, E / Dv >= 1.5 ? 'Profit comfortably covers the dividend.' : 'Profit only just covers the dividend.', '');
    }
    if (isFinite(roe)) add('Fundamental', 'Return on equity', fmt(roe, 1) + '%', tier(roe, [[function (x) { return x >= 20; }, 10], [function (x) { return x >= 15; }, 8], [function (x) { return x >= 10; }, 5], [function (x) { return x >= 5; }, 2]]), 10, roe >= 15 ? 'Management earns a strong return on shareholders\' money.' : roe >= 10 ? 'An average return on shareholders\' money.' : 'A weak return on shareholders\' money. In high-inflation economies this can mean value is shrinking in real terms.', roe < 15 ? 'ROE above 15% would score higher.' : '');
    if (!o.k_fin && isFinite(de)) add('Fundamental', 'Debt to equity', fmt(de, 2), tier(de, [[function (x) { return x <= 0.3; }, 8], [function (x) { return x <= 0.7; }, 6], [function (x) { return x <= 1.2; }, 4], [function (x) { return x <= 2; }, 2]]), 8, de <= 0.7 ? 'Comfortable borrowing levels.' : de <= 1.2 ? 'Moderate debt. Watch interest costs.' : 'Heavy debt makes profit fragile when rates rise or the currency weakens.', de > 0.7 ? 'Paying down debt would improve this.' : '');
    if (isFinite(rg)) add('Fundamental', 'Revenue growth', fmt(rg, 1) + '%', tier(rg, [[function (x) { return x >= 20; }, 6], [function (x) { return x >= 10; }, 5], [function (x) { return x >= 5; }, 3], [function (x) { return x >= 0; }, 2]]), 6, rg < 0 ? 'Sales are shrinking.' : 'Sales are growing. In Nigeria, compare this with inflation: growth below inflation means real sales fell.', '');
    if (isFinite(pg)) add('Fundamental', 'Profit growth', fmt(pg, 1) + '%', tier(pg, [[function (x) { return x >= 20; }, 8], [function (x) { return x >= 10; }, 6], [function (x) { return x >= 0; }, 3]]), 8, pg < 0 ? 'Profit fell last year. Find out why before buying.' : 'Profit is rising.', '');
    if (isFinite(yp)) add('Fundamental', 'Consistency', fmt(yp) + ' of 5 years profitable', [0, 0, 0, 2, 4, 6][yp] || 0, 6, yp >= 4 ? 'A reliable profit record.' : 'An uneven profit record adds risk.', '');
    // Technical
    if (o.k_ma200) add('Technical', 'vs 200-day average', o.k_ma200 === 'above' ? 'Above' : 'Below', o.k_ma200 === 'above' ? 6 : 0, 6, o.k_ma200 === 'above' ? 'The long-term trend is up.' : 'The long-term trend is down. Many investors wait for price to recover above it.', '');
    if (o.k_ma50) add('Technical', 'vs 50-day average', o.k_ma50 === 'above' ? 'Above' : 'Below', o.k_ma50 === 'above' ? 4 : 0, 4, o.k_ma50 === 'above' ? 'The medium-term trend is up.' : 'Recent momentum is weak.', '');
    if (isFinite(rsi)) add('Technical', 'RSI (14)', fmt(rsi, 0), rsi > 70 ? 1 : rsi >= 65 ? 2 : rsi >= 40 ? 4 : rsi >= 30 ? 3 : 2, 4, rsi > 70 ? 'Stretched after a strong run. Buying now risks a pullback.' : rsi < 30 ? 'Oversold. It may bounce, or it may keep falling: check the fundamentals.' : 'Healthy momentum, not stretched.', rsi > 70 ? 'Waiting for RSI to cool below 65 would score higher.' : '');
    if (o.k_tr) add('Technical', '3-month trend', { up: 'Rising', side: 'Sideways', down: 'Falling' }[o.k_tr], { up: 3, side: 2, down: 0 }[o.k_tr], 3, o.k_tr === 'down' ? 'Sellers are in control for now.' : 'No strong selling pressure.', '');
    if (o.k_vol) add('Technical', 'Volume', { up: 'Confirms rises', flat: 'Normal', down: 'Heavier on falls' }[o.k_vol], { up: 3, flat: 2, down: 0 }[o.k_vol], 3, o.k_vol === 'down' ? 'Heavier selling on falling days can mean big holders are leaving.' : 'Volume does not show heavy selling.', '');
    // Sentiment
    if (o.k_news) add('Sentiment', 'News', { pos: 'Positive', neu: 'Mixed', neg: 'Negative' }[o.k_news], { pos: 5, neu: 3, neg: 0 }[o.k_news], 5, o.k_news === 'neg' ? 'Bad news can keep pressure on the price. Check whether it is temporary.' : 'No major negative news.', '');
    if (o.k_an) add('Sentiment', 'Analysts', { buy: 'Mostly positive', mix: 'Mixed', sell: 'Mostly negative' }[o.k_an], { buy: 4, mix: 2, sell: 0 }[o.k_an], 4, 'Analysts can be wrong, so this carries little weight.', '');
    if (o.k_ins) add('Sentiment', 'Insiders', { buy: 'Buying', none: 'Quiet', sell: 'Selling' }[o.k_ins], { buy: 4, none: 2, sell: 0 }[o.k_ins], 4, o.k_ins === 'buy' ? 'People who know the company best are buying.' : o.k_ins === 'sell' ? 'Heavy insider selling deserves questions.' : 'No strong signal from insiders.', '');
    if (o.k_sec) add('Sentiment', 'Sector and economy', { strong: 'Supportive', neu: 'Neutral', weak: 'Difficult' }[o.k_sec], { strong: 4, neu: 2, weak: 0 }[o.k_sec], 4, o.k_sec === 'weak' ? 'Headwinds from rates, currency or policy.' : 'No major headwinds.', '');
    if (o.k_mood) add('Sentiment', 'Market mood', { greed: 'Excited', norm: 'Normal', fear: 'Fearful' }[o.k_mood], { greed: 1, norm: 2, fear: 3 }[o.k_mood], 3, o.k_mood === 'greed' ? 'When everyone is excited, prices are often already high.' : o.k_mood === 'fear' ? 'Fear can create better prices for patient, long-term investors.' : 'Calm conditions.', '');

    var got = 0, max = 0; m.forEach(function (x) { got += x.p; max += x.x; });
    var raw = max ? got / max * 100 : 0, s = raw, notes = [];
    var serious = [['f_audit', 'Late, missing or qualified accounts'], ['f_gc', 'Going concern doubt'], ['f_reg', 'Regulatory sanction or suspension']].filter(function (f) { return o[f[0]]; });
    var minor = [['f_thin', 'Thin trading'], ['f_one', 'One-off profits'], ['f_pump', 'Social media hype']].filter(function (f) { return o[f[0]]; });
    minor.forEach(function (f) { s -= 8; notes.push(f[1] + ': 8 points off.'); });
    if (serious.length) { s = Math.min(s, 40); notes.push(serious.map(function (f) { return f[1]; }).join(', ') + ': result capped in the SELL zone until this is resolved.'); }
    if (isFinite(E) && E <= 0) { s = Math.min(s, 60); notes.push('Loss-making: result cannot go above the HOLD zone.'); }
    s = Math.max(0, Math.min(100, Math.round(s)));
    var fundMax = m.filter(function (x) { return x.g === 'Fundamental'; }).reduce(function (a, x) { return a + x.x; }, 0);
    var conf = fundMax >= 40 && max >= 70 ? 'Good' : fundMax >= 25 ? 'Fair' : 'Low';
    var zone = s >= 68 ? 'buy' : s >= 45 ? 'hold' : 'sell';
    var pos = isFinite(P) && isFinite(hi) && isFinite(lo) && hi > lo ? (P - lo) / (hi - lo) : NaN;
    return { m: m, s: s, raw: Math.round(raw), zone: zone, conf: conf, notes: notes, pos: pos, cur: cur };
  }
  var ZL = { buy: 'BUY zone', hold: 'HOLD zone', sell: 'SELL zone' };
  var ZM = {
    buy: 'On this checklist the stock scores strongly: good value, sound finances and no serious warning signs in the figures you entered.',
    hold: 'On this checklist the stock is mixed: some strengths, some weaknesses. Holders may keep watching; new buyers may wait for a better price or stronger results.',
    sell: 'On this checklist the stock scores weakly or shows serious warning signs. Holders may review why they own it; new buyers may stay away until things improve.'
  };
  var DYOR = 'Educational purposes only. Do your own research (DYOR). This result comes only from the figures you entered and SipFinance\'s published checklist. It is not a recommendation from SIPCONSULTS to buy, hold or sell any security, and SIPCONSULTS is not an SEC-registered investment adviser. Markets can fall. Speak to a registered adviser before you invest.';

  function runCheck(scroll) {
    var o = read(), out = $('#ckOut');
    if (!(num(o.k_price) > 0) || !isFinite(num(o.k_eps))) { out.innerHTML = '<div class="alert r">Enter at least the share price and EPS in Step 2. Every other figure makes the result more reliable.</div>'; out.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    var r = score(o), name = o.k_name || o.k_tick || 'This stock';
    var age = o.k_date ? Math.round((Date.now() - new Date(o.k_date).getTime()) / 864e5) : 0;
    var bz = S.biases.filter(function (b) { return o.bias.indexOf(b[0]) >= 0; });
    var stop = o.bias.indexOf('need') >= 0 || o.bias.indexOf('borrow') >= 0;
    var rows = r.m.map(function (x) {
      var c = x.p / x.x, col = c >= 0.7 ? '#0FA37F' : c >= 0.4 ? '#4C6FE0' : '#D6455D';
      return '<tr><td><b>' + esc(x.n) + '</b><br><small>' + esc(x.g) + '</small></td><td>' + esc(x.v) + '</td><td><span class="sc" style="background:' + col + '">' + x.p + '/' + x.x + '</span></td><td>' + esc(x.w) + (x.f ? '<br><small>' + esc(x.f) + '</small>' : '') + '</td></tr>';
    }).join('');
    var weak = r.m.filter(function (x) { return x.p / x.x < 0.5; }).sort(function (a, b) { return (a.p / a.x) - (b.p / b.x); }).slice(0, 4);
    var grp = ['Fundamental', 'Technical', 'Sentiment'].map(function (g) {
      var a = r.m.filter(function (x) { return x.g === g; }), got = a.reduce(function (s, x) { return s + x.p; }, 0), mx = a.reduce(function (s, x) { return s + x.x; }, 0);
      return [g, mx ? Math.round(got / mx * 100) + '%' : 'Not entered'];
    });
    out.innerHTML =
      '<div class="out" style="margin-top:18px">' +
      '<p style="margin:0;color:#A9BAD1;font-weight:800;letter-spacing:.08em;text-transform:uppercase;font-size:12.5px">Checklist result · ' + esc(name) + (o.k_tick && o.k_name ? ' (' + esc(o.k_tick) + ')' : '') + '</p>' +
      '<div class="verdict" style="margin-top:10px"><span class="vchip ' + r.zone + '">' + ZL[r.zone] + '</span><div class="gauge"><div class="gt"><i style="left:calc(' + r.s + '% - 2px)"></i></div><div class="gl"><span>SELL zone</span><span>HOLD</span><span>BUY zone</span></div></div></div>' +
      '<div class="k" style="margin-top:14px"><div><span>Score</span><b>' + r.s + ' / 100</b></div>' + grp.map(function (g) { return '<div><span>' + g[0] + '</span><b>' + g[1] + '</b></div>'; }).join('') + '<div><span>Confidence</span><b>' + r.conf + '</b></div>' + (isFinite(r.pos) ? '<div><span>52-week position</span><b>' + pct(r.pos, 0) + '</b></div>' : '') + '</div>' +
      '<p>' + ZM[r.zone] + '</p>' +
      (r.notes.length ? '<p><b>Adjustments:</b> ' + esc(r.notes.join(' ')) + '</p>' : '') +
      (r.conf === 'Low' ? '<p><b>Low confidence:</b> only a few figures were entered. Fill in more of Step 2 for a fairer result.</p>' : '') +
      (age > 120 ? '<p><b>Old figures:</b> your figures are ' + age + ' days old. Check for newer results.</p>' : '') +
      '<div class="dyor"><b>Educational purposes only. DYOR.</b> ' + esc(DYOR.replace(/^Educational purposes only\. Do your own research \(DYOR\)\. /, '')) + '</div>' +
      '</div>' +
      (stop ? '<div class="alert r"><b>Stop before you buy.</b> You ticked that you may need this money soon or that it is borrowed. Whatever the score, money you cannot afford to lose or must repay should not go into shares. Build your emergency fund and use safer options first.</div>' : '') +
      (bz.length ? '<div class="card" style="margin-top:12px"><h3 style="margin:0 0 6px">Your mindset check</h3>' + bz.map(function (b) { return '<p style="margin:8px 0"><b>' + esc(b[2]) + '.</b> ' + esc(b[3]) + '</p>'; }).join('') + '</div>' : '<div class="alert g">Mindset check clear. You did not tick any warning signs.</div>') +
      '<h3>Every reason, item by item</h3><div class="tw"><table class="t mtab"><thead><tr><th>Item</th><th>Value</th><th>Points</th><th>What it means</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      (weak.length ? '<div class="card" style="margin-top:12px"><h3 style="margin:0 0 6px">What would change the result</h3><ul style="margin:0;padding-left:20px">' + weak.map(function (x) { return '<li><b>' + esc(x.n) + ':</b> ' + esc(x.f || x.w) + '</li>'; }).join('') + '</ul></div>' : '') +
      '<div class="start"><button class="btn" type="button" id="ckSave">Save to my watchlist</button><button class="btn ghost" type="button" id="ckCopy">Copy summary</button><a class="btn ghost" href="#learn/track-fund">Learn the fundamentals</a></div>' +
      '<p class="disc">' + esc(DYOR) + ' Scoring: fundamentals carry the most weight, then chart signals, then sentiment. BUY zone is 68 and above, HOLD zone 45 to 67, SELL zone below 45. Serious warning signs cap the result.</p>';
    $('#ckSave').addEventListener('click', function () { save(o, r); });
    $('#ckCopy').addEventListener('click', function () { copy(summary(o, r)); });
    if (scroll) out.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function summary(o, r) {
    var name = o.k_name || o.k_tick || 'Stock';
    return 'SipFinance Stock Checker: ' + name + (o.k_tick ? ' (' + o.k_tick + ')' : '') + '\n' +
      'Checklist result: ' + ZL[r.zone] + ', score ' + r.s + '/100 (confidence ' + r.conf + ')\n' +
      'Figures as of ' + (o.k_date || 'not given') + (o.k_src ? ', source: ' + o.k_src : '') + '\n' +
      r.m.map(function (x) { return '- ' + x.n + ': ' + x.v + ' (' + x.p + '/' + x.x + ')'; }).join('\n') + '\n\n' + DYOR + '\n' +
      'Check any stock free: https://sipconsults.github.io/finance/#check';
  }


  /* ---------- Stock analyser (pick, facts, analyse, lights, reasons) ---------- */
  var CUR = { NGN: '₦', USD: '$', ZAR: 'R', KES: 'KSh ', GHS: 'GH₵', XOF: 'CFA ' };
  var MKN = { ngx: 'Nigeria', us: 'USA', af: 'Africa' };
  var DB = [], AZ = { mkt: 'all', sel: null, hi: -1, mode: 'verdict' };
  function money(n, c) {
    if (!isFinite(n)) return 'n/a';
    var a = Math.abs(n), u = '';
    if (a >= 1e12) { n = n / 1e12; u = ' trillion'; } else if (a >= 1e9) { n = n / 1e9; u = ' billion'; } else if (a >= 1e6) { n = n / 1e6; u = ' million'; }
    return (CUR[c] || '') + fmt(n, u ? 2 : (a < 100 ? 2 : 0)) + u;
  }
  function qty(n) { if (!isFinite(n)) return 'n/a'; if (n >= 1e9) return fmt(n / 1e9, 2) + ' billion'; if (n >= 1e6) return fmt(n / 1e6, 2) + ' million'; if (n >= 1e3) return fmt(n / 1e3, 1) + ' thousand'; return fmt(n); }
  function nice(d) { if (!d) return ''; var x = new Date(d + 'T12:00:00'); return isNaN(x) ? d : x.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); }
  function toO(st) {
    var o = { k_mkt: st.mkt, k_name: st.name, k_tick: st.sym, k_date: st.price_asof, k_src: (st.src && st.src[0] && st.src[0][1]) || '', bias: [] };
    o.k_price = st.price; o.k_eps = st.eps; o.k_dps = st.dps == null ? '' : st.dps;
    o.k_bvps = st.bvps != null ? st.bvps : ''; o.k_roe = st.roe != null ? st.roe : ''; o.k_de = st.de != null ? st.de : '';
    o.k_rg = st.rg != null ? st.rg : ''; o.k_pg = st.pg != null ? st.pg : ''; o.k_yp = st.yp != null ? String(st.yp) : '';
    o.k_hi = st.hi52 != null ? st.hi52 : ''; o.k_lo = st.lo52 != null ? st.lo52 : '';
    var P = st.price;
    o.k_ma200 = st.ma200 ? (P >= st.ma200 ? 'above' : 'below') : ''; o.k_ma50 = st.ma50 ? (P >= st.ma50 ? 'above' : 'below') : '';
    o.k_rsi = st.rsi != null ? st.rsi : '';
    o.k_tr = (st.ma50 && st.ma200) ? (P > st.ma50 && st.ma50 > st.ma200 ? 'up' : (P < st.ma50 && st.ma50 < st.ma200 ? 'down' : 'side')) : '';
    o.k_vol = ''; o.k_news = st.news || ''; o.k_an = st.analyst || ''; o.k_ins = ''; o.k_sec = ''; o.k_mood = '';
    o.k_fin = !!st.fin; ['f_audit', 'f_gc', 'f_reg', 'f_thin', 'f_one', 'f_pump'].forEach(function (f) { o[f] = (st.flags || []).indexOf(f) >= 0; });
    return o;
  }
  var PLAIN = {
    'P/E ratio': 'Price compared with profit', 'PEG (P/E ÷ growth)': 'Price compared with profit growth', 'Price to book': 'Price compared with what the company owns',
    'Dividend yield': 'Cash paid to shareholders', 'Dividend cover': 'Can profit pay the dividend?', 'Return on equity': 'How well it uses shareholders\' money',
    'Debt to equity': 'How much it has borrowed', 'Revenue growth': 'Are sales growing?', 'Profit growth': 'Is profit growing?', 'Consistency': 'Steady profits over 5 years',
    'vs 200-day average': 'Long-term price trend', 'vs 50-day average': 'Recent price trend', 'RSI (14)': 'Has the price run too far, too fast?', '3-month trend': 'Price direction',
    'News': 'Recent news', 'Analysts': 'What analysts say', 'Volume': 'Trading activity'
  };
  function buildAnalyser() {
    var box = $('#analyser'); if (!box) return;
    var nc = { cache: 'no-store' }, t = Date.now();
    Promise.all([fetch('stocks.json?t=' + t, nc).then(function (r) { return r.json(); }).catch(function () { return { stocks: [] }; }),
      fetch('directory.json?t=' + t, nc).then(function (r) { return r.json(); }).catch(function () { return { companies: [] }; })]).then(function (res) {
      var d = res[0], dir = res[1].companies || [];
      var full = (d.stocks || []).filter(function (x) { return x.price > 0 && isFinite(x.eps); });
      var have = {}; full.forEach(function (x) { have[x.mkt + '|' + x.sym] = 1; });
      var rest = dir.filter(function (x) { return !have[x.mkt + '|' + x.sym]; }).map(function (x) { return Object.assign({ pending: true, price_asof: x.asof }, x); });
      DB = full.concat(rest).sort(function (a, b) { return (b.mcap || 0) - (a.mcap || 0) || (a.name < b.name ? -1 : 1); });
      if (!DB.length) { box.innerHTML = '<div class="az az-simple"><p class="lead" style="margin:0;text-align:center">Loading the stock list…</p></div>'; setTimeout(buildAnalyser, 15000); return; }
      drawAnalyser(box, d); tape();
    });
  }
  function tape() {
    var t = $('#tape'); if (!t || !DB.length) return;
    var items = DB.filter(function (x) { return x.price; }).slice(0, 30).map(function (x) { var c = isFinite(x.chg) ? x.chg : null; return '<span><b>' + esc(x.sym) + '</b>' + (CUR[x.cur] || '') + fmt(x.price, x.price < 100 ? 2 : 0) + (c != null ? ' <em class="' + (c >= 0 ? 'u' : 'd') + '">' + (c >= 0 ? '▲' : '▼') + fmt(Math.abs(c), 2) + '%</em>' : '') + '</span>'; }).join('');
    t.innerHTML = items + items;
  }
  function drawAnalyser(box, d) {
    var counts = { all: DB.length, ngx: 0, us: 0, af: 0 }; DB.forEach(function (x) { counts[x.mkt]++; });
    var snap = DB.filter(function (x) { return !x.pending; }).slice(0, 4).map(function (x) { var c = isFinite(x.chg) ? x.chg : null; return '<div class="sn"><b>' + esc(x.sym) + '</b><span>' + (CUR[x.cur] || '') + fmt(x.price, 2) + '</span>' + (c != null ? '<em class="' + (c >= 0 ? 'u' : 'd') + '">' + (c >= 0 ? '▲' : '▼') + fmt(Math.abs(c), 2) + '%</em>' : '<em>' + esc(x.ex) + '</em>') + '</div>'; }).join('');
    box.innerHTML = '<div class="az az-simple term">' +
      '<div class="term-top"><span class="dot"></span><span>SIPFINANCE STOCK ANALYSER</span><span class="cnt">' + DB.length + ' stocks</span></div>' +
      '<div class="snap">' + snap + '</div>' +
      '<div class="knob" role="tablist" aria-label="What do you want?"><button type="button" data-k="verdict" class="on">BUY / HOLD / SELL</button><button type="button" data-k="fund">Fundamental analysis</button><button type="button" data-k="tech">Technical analysis</button></div>' +
      '<label class="azl" for="azc">1. Country</label>' +
      '<select id="azc" class="azsel"><option value="all">All countries</option>' + [['ngx', 'Nigeria'], ['us', 'United States'], ['af', 'Other African markets']].filter(function (m) { return DB.some(function (x) { return x.mkt === m[0]; }); }).map(function (m) { return '<option value="' + m[0] + '">' + m[1] + '</option>'; }).join('') + '</select>' +
      '<label class="azl" for="azq" style="margin-top:12px">2. Stock</label>' +
      '<div class="combo"><input id="azq" type="text" role="combobox" aria-expanded="false" aria-controls="azlist" aria-autocomplete="list" autocomplete="off" placeholder="Tap to choose, or type a name"><svg class="caret" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M6 9l6 6 6-6"/></svg><ul id="azlist" role="listbox" hidden></ul></div>' +
      '<div id="azMini"></div>' +
      '<div class="lights" aria-live="polite"><div class="lt buy" id="ltB"><i></i>BUY</div><div class="lt hold" id="ltH"><i></i>HOLD</div><div class="lt sell" id="ltS"><i></i>SELL</div></div>' +
      '<button class="go" id="azGo" type="button" disabled>Analyse</button><div class="steps-live" id="azLive"></div>' +
      '<div id="azRes"></div>' +
      '<p class="azdisc">For educational purposes only. DYOR. · <a href="#compare" style="color:#9FD9C2">Not sure about stocks? Compare with funds and T-bills</a></p>' +
      '</div>' +
      '<div id="azBoard"></div>' +
      '<div class="card" id="wlBox2" style="margin-top:16px" hidden></div>';
    var q = $('#azq'), ul = $('#azlist');
    function list() {
      var t = q.value.trim().toLowerCase();
      var words = t.split(/\s+/).filter(Boolean);
      var L = DB.filter(function (x) { var h = (x.name + ' ' + x.sym + ' ' + (x.sector || '') + ' ' + x.ex).toLowerCase().replace(/[.,()]/g, ' '); return (AZ.mkt === 'all' || x.mkt === AZ.mkt) && words.every(function (w) { return h.indexOf(w.replace(/[.,()]/g, '')) >= 0; }); });
      AZ.list = L; AZ.hi = L.length ? 0 : -1;
      ul.innerHTML = L.length ? L.slice(0, 250).map(function (x, i) { return '<li role="option" data-i="' + i + '" class="' + (i === 0 ? 'on' : '') + '"><span class="sy">' + esc(x.sym) + '</span><span class="nm">' + esc(x.name) + '<small>' + esc(x.ex) + (x.sector ? ' · ' + esc(x.sector) : '') + '</small></span><span class="px">' + (CUR[x.cur] || '') + fmt(x.price, x.price < 100 ? 2 : 0) + '</span></li>'; }).join('') : '<li class="none">No stock matches "' + esc(q.value) + '" yet. More stocks are added every day. You can enter its figures yourself below.</li>';
      ul.hidden = false; q.setAttribute('aria-expanded', 'true');
    }
    function close() { ul.hidden = true; q.setAttribute('aria-expanded', 'false'); }
    function hl(i) { var li = $$('li[data-i]', ul); if (!li.length) return; AZ.hi = (i + li.length) % li.length; li.forEach(function (x, j) { x.classList.toggle('on', j === AZ.hi); }); li[AZ.hi].scrollIntoView({ block: 'nearest' }); }
    q.addEventListener('focus', list); q.addEventListener('click', list); q.addEventListener('input', list);
    q.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); if (ul.hidden) list(); else hl(AZ.hi + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); hl(AZ.hi - 1); }
      else if (e.key === 'Enter') { e.preventDefault(); if (AZ.list && AZ.list[AZ.hi]) pick(AZ.list[AZ.hi]); }
      else if (e.key === 'Escape') close();
    });
    ul.addEventListener('mousedown', function (e) { var li = e.target.closest('li[data-i]'); if (li) { e.preventDefault(); pick(AZ.list[+li.getAttribute('data-i')]); } });
    D.addEventListener('click', function (e) { if (!e.target.closest('.combo')) close(); });
        $('#azc').addEventListener('change', function () { AZ.mkt = this.value; q.value = ''; AZ.sel = null; $('#azMini').innerHTML = ''; resetLights(); $('#azRes').innerHTML = ''; var g = $('#azGo'); g.disabled = true; g.innerHTML = 'Analyse'; list(); q.focus(); });
    $$('.knob button', box).forEach(function (b) { b.addEventListener('click', function () { AZ.mode = b.getAttribute('data-k'); $$('.knob button', box).forEach(function (x) { x.classList.toggle('on', x === b); }); $('.lights').style.display = AZ.mode === 'verdict' ? '' : 'none'; resetLights(); $('#azRes').innerHTML = ''; if (AZ.sel) { var g = $('#azGo'); g.disabled = false; g.innerHTML = goLabel(AZ.sel); } }); });
    $('#azGo').addEventListener('click', analyse);
    var want = (location.hash.match(/check\/([A-Za-z0-9._-]+)/) || [])[1];
    if (want) { var f = DB.filter(function (x) { return x.sym.toLowerCase() === want.toLowerCase(); })[0]; if (f) { var autogo = /\/go$/.test(location.hash); pick(f); if (autogo) setTimeout(analyse, 350); } }
    paintWL(); drawBoard();
  }
  function goLabel(st) { var n = esc(st.name.replace(/ (Plc|PLC|Inc\.?|Limited|Ltd|Holdings? Company|Corporation|Corp\.?)$/, '')); return AZ.mode === 'fund' ? 'Run fundamental analysis' : AZ.mode === 'tech' ? 'Run technical analysis' : 'Analyse ' + n; }
  function resetLights() { ['ltB', 'ltH', 'ltS'].forEach(function (i) { var e = D.getElementById(i); e.classList.remove('on', 'dim'); }); }
  function pick(st) {
    AZ.sel = st; AZ.userP = null; var q = $('#azq'); q.value = st.name; $('#azlist').hidden = true; q.blur();
    resetLights(); $('#azRes').innerHTML = ''; $('#azLive').textContent = '';
    var go = $('#azGo'); go.disabled = false; go.innerHTML = goLabel(st);
    var c = st.cur;
    $('#azMini').innerHTML = '<dl class="mini">' +
      '<div class="w"><dt>Official name</dt><dd>' + esc(st.name) + '</dd></div>' +
      '<div><dt>Abbreviation</dt><dd>' + esc(st.sym) + '</dd></div>' +
      '<div><dt>Market cap</dt><dd>' + (st.mcap ? money(st.mcap, c) : 'Loading') + '</dd></div>' +
      '</dl>';
    var it = [['Company', st.name], ['Ticker', st.sym], ['Exchange', st.ex], ['Sector', st.sector], ['Price', st.price ? (CUR[c] || '') + fmt(st.price, 2) : null], ['Change today', isFinite(st.chg) && st.chg != null ? (st.chg >= 0 ? '▲ ' : '▼ ') + fmt(Math.abs(st.chg), 2) + '%' : null], ['Market cap', st.mcap ? money(st.mcap, c) : null], ['Shares traded daily', isFinite(st.vol) && st.vol ? qty(st.vol) : null], ['52-week high', isFinite(st.hi52) && st.hi52 ? (CUR[c] || '') + fmt(st.hi52, 2) : null], ['52-week low', isFinite(st.lo52) && st.lo52 ? (CUR[c] || '') + fmt(st.lo52, 2) : null], ['Profit per share', isFinite(st.eps) && st.eps != null ? (CUR[c] || '') + fmt(st.eps, 2) : null], ['P/E', st.eps > 0 && st.price ? fmt(st.price / st.eps, 1) : null], ['Dividend', isFinite(st.dps) && st.dps != null ? (CUR[c] || '') + fmt(st.dps, 2) : null], ['Founded', st.founded ? String(st.founded) : null], ['Listed since', st.listed ? String(st.listed).slice(0, 4) : null], ['Next results', st.next_results ? nice(st.next_results) : null], ['Figures as of', st.price_asof ? nice(st.price_asof) : null]].filter(function (x) { return x[1]; });
    var row = it.map(function (x) { return '<span><em>' + esc(x[0]) + '</em> ' + esc(x[1]) + '</span>'; }).join('<b>•</b>');
    $('#azMini').insertAdjacentHTML('beforeend', '<div class="stape" aria-label="Stock details"><div class="stape-in" style="animation-duration:' + Math.max(18, it.length * 3.2) + 's">' + row + '<b>•</b>' + row + '<b>•</b></div></div>');
    try { history.replaceState(null, '', '#check/' + st.sym); } catch (e) {}
  }
  function sheet(st) {
    var c = st.cur, pos = (isFinite(st.hi52) && isFinite(st.lo52) && st.hi52 > st.lo52) ? Math.max(0, Math.min(1, (st.price - st.lo52) / (st.hi52 - st.lo52))) : null;
    var src = (st.src || []).map(function (s) { return '<a href="' + esc(s[1]) + '" target="_blank" rel="noopener">' + esc(s[0]) + '</a>'; }).join(' · ');
    return '<div class="sheet">' +
      '<div class="sh-top"><div><span class="tk">' + esc(st.sym) + ' · ' + esc(st.ex) + '</span><h2>' + esc(st.name) + '</h2>' + (st.about ? '<p style="margin:4px 0 0;color:var(--ink2);font-size:14.5px">' + esc(st.about) + '</p>' : '') + '</div>' +
      '<div class="pr"><small>Price</small><b>' + (CUR[c] || '') + fmt(st.price, 2) + '</b><small>' + (st._you ? 'entered by you today' : 'as of ' + nice(st.price_asof)) + '</small></div></div>' +
      '<dl class="facts">' +
      '<div><dt>Ticker</dt><dd>' + esc(st.sym) + '</dd></div>' +
      '<div><dt>Sector</dt><dd>' + esc(st.sector || 'n/a') + '</dd></div>' +
      '<div><dt>Listed since</dt><dd>' + esc(st.listed ? String(st.listed).slice(0, 4) : 'n/a') + '</dd></div>' +
      '<div><dt>Market value</dt><dd>' + money(st.mcap, c) + '</dd></div>' +
      '<div><dt>Shares traded daily</dt><dd>' + (isFinite(st.vol) ? qty(st.vol) : 'n/a') + '</dd></div>' +
      '<div><dt>Dividend per share</dt><dd>' + (isFinite(st.dps) ? (CUR[c] || '') + fmt(st.dps, 2) : 'n/a') + '</dd></div>' +
      '</dl>' +
      (pos != null ? '<div class="rng"><b style="font-size:13px">52-week range</b><div class="bar"><i style="left:calc(' + (pos * 100) + '% - 1px)"></i></div><div class="lab"><span>Low ' + (CUR[c] || '') + fmt(st.lo52, 2) + '</span><span>High ' + (CUR[c] || '') + fmt(st.hi52, 2) + '</span></div></div>' : '') +
      '<div class="asof">Results: ' + esc(st.fund_period || nice(st.fund_asof)) + (src ? ' · Sources: ' + src : '') + '</div></div>';
  }
  function userPrice() { var v = num(($('#azP') || {}).value); return v > 0 ? v : null; }
  function gate() {
    var go = $('#azGo'), live = $('#azLive');
    if (AZ.stale && !userPrice()) { go.disabled = true; go.innerHTML = 'Type today\'s price above to analyse'; live.textContent = 'The saved price is from ' + nice(AZ.sel.price_asof) + ', too old for a fair result.'; }
    else { go.disabled = false; go.innerHTML = 'Analyse this stock'; live.textContent = ''; }
  }
  function analyse() {
    var st = AZ.sel; if (!st) return;
    if (st.pending) { var g0 = $('#azGo'); g0.disabled = true; g0.innerHTML = '<span class="spin"></span>Checking ' + esc(st.sym) + '…'; setTimeout(function () { g0.disabled = false; g0.innerHTML = 'Analyse ' + esc(st.sym); $('#azRes').innerHTML = '<div class="verdict-line"><b>Almost ready.</b> ' + esc(st.name) + '\'s latest figures are being checked today. Its BUY, HOLD or SELL result appears here automatically once they are verified. Try GTCO, Zenith Bank or Microsoft now.</div>'; }, 1200); return; }
    var go = $('#azGo'), live = $('#azLive'); go.disabled = true; go.innerHTML = '<span class="spin"></span>Analysing ' + esc(st.sym) + '…';
    resetLights(); $('#azRes').innerHTML = '';
    var msgs = AZ.mode === 'tech' ? ['Reading the price chart…', 'Checking the 50-day and 200-day averages…', 'Measuring momentum (RSI)…', 'Placing the price in its 52-week range…'] : AZ.mode === 'fund' ? ['Reading the latest results…', 'Checking profit and sales growth…', 'Looking at debt and return on equity…', 'Valuing the price against profit…'] : ['Reading the latest results…', 'Checking price against profit…', 'Looking at debt and dividends…', 'Reading the price trend…', 'Weighing the risks…'], i = 0;
    live.textContent = msgs[0];
    var iv = setInterval(function () { i++; if (i < msgs.length) live.textContent = msgs[i]; }, 520);
    setTimeout(function () {
      clearInterval(iv); live.textContent = '';
      var up = AZ.userP || null, st2 = up ? Object.assign({}, st, { price: up, price_asof: new Date().toISOString().slice(0, 10), _you: true }) : st;
      var o = toO(st2), r = score(o);
      var due = st.next_results ? Math.round((new Date(st.next_results + 'T12:00:00').getTime() - Date.now()) / 864e5) : null;
      if (r.zone === 'buy' && due != null && due >= 0 && due <= 7) { r.zone = 'hold'; r.notes.push('It scores in the BUY zone, but new results are due within 7 days (' + nice(st.next_results) + '). Wait for them.'); }
      if (up && Math.abs(up / st.price - 1) > 0.25) r.notes.push('Your price is very different from the saved price. Check you picked the right stock and currency.');
      AZ.r = r; AZ.o = o;
      if (AZ.mode === 'fund' || AZ.mode === 'tech') { go.disabled = false; go.innerHTML = goLabel(st); $('#azRes').innerHTML = modeView(AZ.mode, st2, r) + '<p class="azdisc" style="margin-top:10px"><a href="#" id="azToV" style="color:#9FD9C2">Also see the BUY, HOLD or SELL result</a></p>'; $('#azToV').addEventListener('click', function (e) { e.preventDefault(); $('.knob button[data-k="verdict"]').click(); analyse(); }); setTimeout(function () { $('#azRes').scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 60); return; }
      var id = { buy: 'ltB', hold: 'ltH', sell: 'ltS' }[r.zone];
      ['ltB', 'ltH', 'ltS'].forEach(function (x) { D.getElementById(x).classList.add(x === id ? 'on' : 'dim'); });
      if (navigator.vibrate) navigator.vibrate(35);
      setTimeout(function () { $('.lights').scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 60);
      go.disabled = false; go.innerHTML = 'Analyse again';
      var old = st.price_asof ? Math.round((Date.now() - new Date(st.price_asof + 'T12:00:00').getTime()) / 864e5) : 99;
      var line = { buy: 'Strong on our checklist.', hold: 'A mixed picture. Wait and watch.', sell: 'Weak or risky on our checklist.' }[r.zone];
      $('#azRes').innerHTML = '<div class="verdict-line ' + r.zone + '"><b>' + ZL[r.zone].replace(' zone', '') + '</b> · ' + r.s + '/100. ' + line + (old > 10 && !up ? '<br><small>Price used is from ' + nice(st2.price_asof) + '. Update it below for today\'s result.</small>' : '') + '</div><button class="seebtn" type="button" id="azSee">See results and reasons ▾</button><div id="azWhy" hidden></div>' + planner(st2, r);
      ['plU', 'plB', 'plM'].forEach(function (id) { var e = D.getElementById(id); e.addEventListener('input', function () { planCalc(st2, r); }); e.addEventListener('change', function () { planCalc(st2, r); }); });
      $('#azSee').addEventListener('click', function () { var w = $('#azWhy'); w.hidden = !w.hidden; this.innerHTML = w.hidden ? 'See results and reasons ▾' : 'Hide results and reasons ▴'; if (!w.innerHTML) w.innerHTML = why(st2, o, r); bindWhy(st2, o, r); });
      try { if (W.gtag) W.gtag('event', 'analyse_stock', { stock: st.sym, zone: r.zone }); } catch (e) {}
    }, 2700);
  }

  var BROKERS = {
    ngx: [['Your own stockbroker (SEC-registered)', 1.35], ['Stanbic IBTC Stockbrokers', 1.35], ['Meristem Stockbrokers', 1.35], ['CardinalStone Securities', 1.35], ['Bamboo (NGX shares)', 1.35], ['Trove (NGX shares)', 1.35]],
    us: [['Bamboo', 1.5], ['Trove', 1], ['Risevest', 1], ['Another SEC-registered app', 1.5]],
    af: [['A stockbroker licensed on that exchange', 1]]
  };
  function planner(st, r) {
    var c = CUR[st.cur] || '', B = BROKERS[st.mkt] || BROKERS.af;
    var title = r.zone === 'sell' ? 'Thinking of trading it anyway? Plan it first' : 'Plan your purchase';
    return '<div class="plan"><h4>' + title + '</h4>' +
      '<div class="pg"><label>How many units (shares)?<input id="plU" inputmode="numeric" placeholder="e.g. 500"></label>' +
      '<label>Stockbroker or app<select id="plB">' + B.map(function (b, i) { return '<option value="' + b[1] + '">' + esc(b[0]) + '</option>'; }).join('') + '</select></label>' +
      '<label>Money you have for investing<input id="plM" inputmode="decimal" placeholder="optional, e.g. 1,000,000"></label></div>' +
      '<div id="plOut" class="plout"><p>Enter the number of units to see the full cost.</p></div>' +
      '<p class="plnote">Check any broker on the SEC Nigeria website (sec.gov.ng) before you send money. Fees shown are typical: confirm with your broker. <a href="#buy/' + (st.mkt === 'us' ? 'us' : 'ngx') + '">Step-by-step: how to buy</a></p></div>';
  }
  function planCalc(st, r) {
    var u = Math.floor(num(v('plU'))), b = num(v('plB')) / 100, M = num(v('plM')), P = st._you ? st.price : st.price, c = CUR[st.cur] || '';
    var out = $('#plOut'); if (!out) return;
    if (!(u > 0)) { out.innerHTML = '<p>Enter the number of units to see the full cost.</p>'; return; }
    var V = u * P, fee, lines;
    if (st.mkt === 'ngx') { var brk = V * b, vat = brk * 0.075, sec = V * 0.003, stamp = V * 0.0008; fee = brk + vat + sec + stamp; lines = 'Brokerage ' + c + fmt(brk, 2) + ', VAT ' + c + fmt(vat, 2) + ', SEC fee ' + c + fmt(sec, 2) + ', stamp duty ' + c + fmt(stamp, 2); }
    else { fee = V * b; lines = 'App or broker fee about ' + (b * 100) + '% (' + c + fmt(fee, 2) + '), plus any currency conversion spread'; }
    var tips = [];
    if (r.zone === 'buy') tips.push('Buy in two or three parts over a few weeks so one bad day does not set your whole price.');
    if (r.zone === 'hold') tips.push('A mixed result: many investors wait for the next results or a lower price before buying.');
    if (r.zone === 'sell') tips.push('The checklist is weak for this stock. Read "What to watch" before putting any money in.');
    tips.push('Use a limit order: set the highest price you will pay, so a sudden jump does not cost you more.');
    if (isFinite(M) && M > 0) { var share = (V + fee) / M; tips.push('This trade is ' + pct(share, 0) + ' of your investing money.' + (share > 0.2 ? ' Many investors keep one stock below 10% to 20% so one company cannot sink their plan.' : ' That keeps your risk spread out.')); }
    tips.push('Keep 3 to 6 months of expenses as an emergency fund before buying shares.');
    tips.push('Write down why you are buying and when you will review it, for example after the next results' + (st.next_results ? ' (' + nice(st.next_results) + ')' : '') + '.');
    out.innerHTML = '<div class="k"><div><span>Shares cost</span><b>' + c + fmt(V, 2) + '</b></div><div><span>Fees</span><b>' + c + fmt(fee, 2) + '</b></div><div><span>Total to pay</span><b>' + c + fmt(V + fee, 2) + '</b></div></div>' +
      '<p class="plf">' + esc(lines) + '.</p><h5>Recommendations</h5><ul>' + tips.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul><p class="plf">Educational guide only. DYOR.</p>';
  }


  var AX = [['Value', ['P/E ratio', 'PEG (P/E ÷ growth)', 'Price to book']], ['Growth', ['Revenue growth', 'Profit growth']], ['Track record', ['Consistency', 'vs 200-day average', 'vs 50-day average', '3-month trend']], ['Health', ['Debt to equity', 'Return on equity', 'RSI (14)']], ['Dividend', ['Dividend yield', 'Dividend cover']]];
  function axes(r) { return AX.map(function (a) { var m = r.m.filter(function (x) { return a[1].indexOf(x.n) >= 0; }), got = m.reduce(function (t, x) { return t + x.p; }, 0), mx = m.reduce(function (t, x) { return t + x.x; }, 0); return [a[0], mx ? got / mx : null]; }); }
  function radarSVG(r, zone) {
    var A = axes(r), n = A.length, cx = 130, cy = 120, R = 92, col = { buy: '#13A26B', hold: '#D98E1F', sell: '#D8352A' }[zone];
    function pt(i, f) { var a = -Math.PI / 2 + i * 2 * Math.PI / n; return [cx + Math.cos(a) * R * f, cy + Math.sin(a) * R * f]; }
    var grid = [0.25, 0.5, 0.75, 1].map(function (f) { return '<polygon points="' + A.map(function (_, i) { return pt(i, f).join(','); }).join(' ') + '" fill="none" stroke="#D9D3C7" stroke-width="1"/>'; }).join('');
    var spokes = A.map(function (_, i) { var p = pt(i, 1); return '<line x1="' + cx + '" y1="' + cy + '" x2="' + p[0] + '" y2="' + p[1] + '" stroke="#E6E0D3"/>'; }).join('');
    var shape = '<polygon points="' + A.map(function (a, i) { return pt(i, a[1] == null ? 0.05 : Math.max(0.06, a[1])).join(','); }).join(' ') + '" fill="' + col + '" fill-opacity=".32" stroke="' + col + '" stroke-width="2.5"/>';
    var labels = A.map(function (a, i) { var p = pt(i, 1.2); return '<text x="' + p[0] + '" y="' + (p[1] + 4) + '" text-anchor="middle" font-size="12" font-weight="800" fill="#3C4250">' + a[0] + '</text><text x="' + p[0] + '" y="' + (p[1] + 18) + '" text-anchor="middle" font-size="11" fill="#6E6A60">' + (a[1] == null ? 'n/a' : Math.round(a[1] * 100) + '%') + '</text>'; }).join('');
    return '<div class="radar"><svg viewBox="0 0 260 250" role="img" aria-label="Five-point picture of the stock">' + grid + spokes + shape + labels + '</svg><p>The fuller the shape, the stronger the stock on that point of our checklist.</p></div>';
  }
  function boardScores(mkt) {
    return DB.filter(function (x) { return !x.pending && (mkt === 'all' || x.mkt === mkt); }).map(function (x) { var r = score(toO(x)); return { st: x, s: r.s, zone: r.zone }; }).sort(function (a, b) { return b.s - a.s; });
  }
  function drawBoard() {
    var box = $('#azBoard'); if (!box) return;
    var mkt = AZ.bmkt || 'ngx', L = boardScores(mkt), top = L.slice(0, 10), low = L.slice(-5).reverse();
    var counts = { buy: 0, hold: 0, sell: 0 }; L.forEach(function (x) { counts[x.zone]++; });
    function row(x, i) { return '<button type="button" class="brow" data-sym="' + esc(x.st.sym) + '"><span class="bn">' + (i + 1) + '</span><span class="bl ' + x.zone + '"></span><span class="bt"><b>' + esc(x.st.name) + '</b><small>' + esc(x.st.sym) + ' · ' + esc(x.st.ex) + '</small></span><span class="bs">' + x.s + '</span></button>'; }
    box.innerHTML = '<div class="board" id="board"><p class="bq">Don\'t know which stock to buy? Start here.</p><div class="bh"><h3>Stock board</h3><div class="mkts">' + [['ngx', 'Nigeria'], ['us', 'USA'], ['af', 'Africa'], ['all', 'All']].map(function (m) { return '<button type="button" data-bm="' + m[0] + '" class="' + (m[0] === mkt ? 'on' : '') + '">' + m[1] + '</button>'; }).join('') + '</div></div>' +
      '<p class="bsum"><span class="bl buy"></span>' + counts.buy + ' in BUY zone <span class="bl hold"></span>' + counts.hold + ' HOLD <span class="bl sell"></span>' + counts.sell + ' SELL, out of ' + L.length + ' stocks with full figures</p>' +
      '<h4>Highest checklist scores</h4>' + top.map(row).join('') +
      (L.length > 10 ? '<h4>Lowest checklist scores</h4>' + low.map(function (x, i) { return row(x, L.length - 1 - i); }).join('') : '') +
      '<p class="plf">Scores use each company\'s latest published figures and our fixed checklist. Tap a stock to see the reasons. Educational only, not a list of recommendations. DYOR.</p></div>';
    $$('[data-bm]', box).forEach(function (b) { b.addEventListener('click', function () { AZ.bmkt = b.getAttribute('data-bm'); drawBoard(); }); });
    $$('.brow', box).forEach(function (b) { b.addEventListener('click', function () { var f = DB.filter(function (x) { return x.sym === b.getAttribute('data-sym'); })[0]; if (f) { pick(f); $('.az').scrollIntoView({ behavior: 'smooth' }); setTimeout(analyse, 450); } }); });
  }

  function subScore(r, grp) {
    var m = r.m.filter(function (x) { return x.g === grp; }), got = m.reduce(function (t, x) { return t + x.p; }, 0), mx = m.reduce(function (t, x) { return t + x.x; }, 0);
    var sc = mx ? Math.round(got / mx * 100) : null;
    return { m: m, s: sc, zone: sc == null ? null : sc >= 68 ? 'buy' : sc >= 45 ? 'hold' : 'sell' };
  }
  function levelsChart(st) {
    var c = CUR[st.cur] || '', pts = [['Price', st.price, '#0B1F3A'], ['50-day average', st.ma50, '#1F4E79'], ['200-day average', st.ma200, '#8A6D3B']].filter(function (x) { return x[1] > 0; });
    var has52 = isFinite(st.lo52) && st.lo52 > 0 && isFinite(st.hi52) && st.hi52 > st.lo52;
    var vals = pts.map(function (x) { return x[1]; });
    var lo = has52 ? Math.min(st.lo52, Math.min.apply(null, vals)) : Math.min.apply(null, vals) * 0.9, hi = has52 ? Math.max(st.hi52, Math.max.apply(null, vals)) : Math.max.apply(null, vals) * 1.1;
    if (!(hi > lo) || pts.length < 2 && !has52) return '';
    var pos = function (v) { return Math.max(0, Math.min(100, (v - lo) / (hi - lo) * 100)); };
    return '<div class="lvl"><b>Where the price sits</b><div class="lvbar" style="height:' + (30 + pts.length * 18) + 'px"><span class="lvz"></span>' + pts.map(function (x, i) { var L = pos(x[1]); return '<i style="left:' + L + '%;background:' + x[2] + '"></i><em style="left:' + Math.max(12, Math.min(88, L)) + '%;top:' + (i * 18 + 22) + 'px;color:' + x[2] + '">' + x[0] + ' ' + c + fmt(x[1], 2) + '</em>'; }).join('') + '</div><div class="lvlab"><span>' + (has52 ? '52-week low ' : '') + c + fmt(lo, 2) + '</span><span>' + (has52 ? '52-week high ' : '') + c + fmt(hi, 2) + '</span></div></div>';
  }
  function modeView(kind, st, r) {
    var grp = kind === 'fund' ? 'Fundamental' : 'Technical', x = subScore(r, grp), c = CUR[st.cur] || '';
    var title = (kind === 'fund' ? 'Fundamental analysis' : 'Technical analysis') + ': ' + st.name;
    var intro = kind === 'fund' ? 'Is the business strong and is the price fair? Profit, growth, debt, dividends and valuation from the latest results.' : 'What is the price doing? Trend, moving averages, momentum and where the price sits in its 52-week range.';
    var lines = [];
    if (kind === 'tech') {
      var P = st.price;
      if (st.ma200) lines.push('Price is ' + pct(Math.abs(P / st.ma200 - 1), 1) + (P >= st.ma200 ? ' above' : ' below') + ' its 200-day average (' + c + fmt(st.ma200, 2) + '), so the long-term trend is ' + (P >= st.ma200 ? 'up.' : 'down.'));
      if (st.ma50) lines.push('Price is ' + pct(Math.abs(P / st.ma50 - 1), 1) + (P >= st.ma50 ? ' above' : ' below') + ' its 50-day average (' + c + fmt(st.ma50, 2) + ').');
      if (st.ma50 && st.ma200) lines.push(st.ma50 > st.ma200 ? 'The 50-day average is above the 200-day average: a sign of an uptrend (called a golden cross when it first happens).' : 'The 50-day average is below the 200-day average: a sign of a downtrend (called a death cross when it first happens).');
      if (st.rsi != null && isFinite(st.rsi)) lines.push('RSI (14-day momentum) is ' + fmt(st.rsi, 0) + (st.rsi > 70 ? ': overbought, the price may have run too far, too fast.' : st.rsi < 30 ? ': oversold, the price has fallen fast.' : ': healthy, not stretched either way.'));
      if (isFinite(st.hi52) && isFinite(st.lo52) && st.hi52 > st.lo52) lines.push('Price is ' + Math.round((P - st.lo52) / (st.hi52 - st.lo52) * 100) + '% of the way from its 52-week low (' + c + fmt(st.lo52, 2) + ') to its 52-week high (' + c + fmt(st.hi52, 2) + ').');
      if (isFinite(st.vol) && st.vol) lines.push('About ' + qty(st.vol) + ' shares trade on an average day' + (st.vol * P < 5e6 && st.mkt === 'ngx' ? ', which is thin: prices can jump and orders may take time to fill.' : '.'));
    } else {
      if (st.eps > 0 && st.price) lines.push('You pay ' + c + fmt(st.price / st.eps, 1) + ' for every ' + c + '1 of yearly profit (P/E ' + fmt(st.price / st.eps, 1) + ').');
      if (st.eps <= 0) lines.push('The company made a loss in the last 12 months.');
      if (st.pg != null && isFinite(st.pg)) lines.push('Profit ' + (st.pg >= 0 ? 'grew ' : 'fell ') + fmt(Math.abs(st.pg), 1) + '% in the latest results against a year earlier.');
      if (st.rg != null && isFinite(st.rg)) lines.push('Sales ' + (st.rg >= 0 ? 'grew ' : 'fell ') + fmt(Math.abs(st.rg), 1) + '%.');
      if (st.roe != null && isFinite(st.roe)) lines.push('It earns ' + fmt(st.roe, 1) + '% a year on shareholders\' money (return on equity).');
      if (!st.fin && st.de != null && isFinite(st.de)) lines.push('It has borrowed ' + fmt(st.de, 2) + ' times its shareholders\' money (debt to equity).');
      if (st.dps > 0 && st.price) lines.push('It paid ' + c + fmt(st.dps, 2) + ' per share in dividends over the last year: a ' + pct(st.dps / st.price, 1) + ' yield.');
      if (st.bvps > 0 && st.price) lines.push('The price is ' + fmt(st.price / st.bvps, 2) + ' times what the company owns per share (price to book).');
    }
    if (x.s == null) return '<div class="mode"><h4>' + esc(title) + '</h4><p>' + intro + '</p><div class="alert y">Not enough ' + (kind === 'fund' ? 'results figures' : 'chart figures') + ' for ' + esc(st.name) + ' yet. They are added as the daily data check verifies them.</div>' + (kind === 'tech' ? levelsChart(st) : '') + (lines.length ? '<ul class="tl">' + lines.map(function (y) { return '<li>' + esc(y) + '</li>'; }).join('') + '</ul>' : '') + '</div>';
    var word = kind === 'fund' ? { buy: 'Strong fundamentals', hold: 'Mixed fundamentals', sell: 'Weak fundamentals' }[x.zone] : { buy: 'Positive chart', hold: 'Neutral chart', sell: 'Negative chart' }[x.zone];
    var rows = x.m.map(function (y) { var q = y.p / y.x, col = q >= 0.7 ? '#0B6B4F' : q >= 0.4 ? '#B7791F' : '#B42318'; return '<tr><td><b>' + esc(PLAIN[y.n] || y.n) + '</b><br><small>' + esc(y.n) + '</small></td><td>' + esc(y.v) + '</td><td><span class="sc" style="background:' + col + '">' + y.p + '/' + y.x + '</span></td><td>' + esc(y.w) + '</td></tr>'; }).join('');
    return '<div class="mode"><h4>' + esc(title) + '</h4><p>' + intro + '</p><div class="mv ' + x.zone + '"><span class="bl ' + x.zone + '"></span><b>' + word + '</b><span>' + x.s + '/100</span></div>' + (kind === 'tech' ? levelsChart(st) : '') +
      '<ul class="tl">' + lines.map(function (y) { return '<li>' + esc(y) + '</li>'; }).join('') + '</ul>' +
      '<div class="tw"><table class="t"><thead><tr><th>Check</th><th>Figure</th><th>Points</th><th>What it means</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<p class="plf">' + (kind === 'fund' ? 'Results: ' + esc(st.fund_period || nice(st.fund_asof)) + '.' : 'Chart figures as of ' + nice(st.price_asof) + '.') + ' Learn how it works: <a href="#learn/track-' + kind + '">' + (kind === 'fund' ? 'Fundamental' : 'Technical') + ' analysis lessons</a>. Educational only. DYOR.</p></div>';
  }

  function why(st, o, r) {
    var good = r.m.filter(function (x) { return x.p / x.x >= 0.6; }).sort(function (a, b) { return b.p / b.x - a.p / a.x; });
    var bad = r.m.filter(function (x) { return x.p / x.x < 0.4; }).sort(function (a, b) { return a.p / a.x - b.p / b.x; });
    function li(x) { return '<li><i></i><span><b>' + esc(PLAIN[x.n] || x.n) + '</b> (' + esc(x.v) + '). ' + esc(x.w) + '<small>' + esc(x.n) + ' · ' + x.p + ' of ' + x.x + ' points</small></span></li>'; }
    var rows = r.m.map(function (x) { var c = x.p / x.x, col = c >= 0.7 ? '#0B6B4F' : c >= 0.4 ? '#B7791F' : '#B42318'; return '<tr><td><b>' + esc(PLAIN[x.n] || x.n) + '</b><br><small>' + esc(x.n) + '</small></td><td>' + esc(x.v) + '</td><td><span class="sc" style="background:' + col + '">' + x.p + '/' + x.x + '</span></td></tr>'; }).join('');
    return sheet(st) + radarSVG(r, r.zone) + '<div class="conf2"><label for="azP">Today\'s price from your broker app</label><div><input id="azP" inputmode="decimal" placeholder="' + fmt(st.price, 2) + '"><button class="btn sm" type="button" id="azPgo">Update result</button></div></div>' + '<div class="reasons">' +
      '<div class="scorebar"><div class="tr"><i style="left:calc(' + r.s + '% - 2px)"></i></div><b>' + r.s + '/100</b></div>' +
      '<p style="margin:4px 0 0;color:var(--ink3);font-size:13px">SELL below 45 · HOLD 45 to 67 · BUY 68 and above · Confidence: ' + r.conf + '</p>' +
      (r.notes.length ? '<div class="alert r" style="margin-top:10px">' + esc(r.notes.join(' ')) + '</div>' : '') +
      (good.length ? '<h4>What looks good</h4><ul class="rs g">' + good.map(li).join('') + '</ul>' : '') +
      (bad.length ? '<h4>What to watch</h4><ul class="rs r">' + bad.map(li).join('') + '</ul>' : '') +
      '<h4>Full scorecard</h4><div class="tw"><table class="t"><thead><tr><th>Check</th><th>Figure</th><th>Points</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      ((st.risks && st.risks.length) ? '<h4>What could go wrong</h4><ul class="rs r">' + st.risks.map(function (x) { return '<li><i></i><span>' + esc(x[0]) + (x[1] ? ' <a href="' + esc(x[1]) + '" target="_blank" rel="noopener">Source</a>' : '') + '</span></li>'; }).join('') + '</ul>' : '') +
      '<p style="font-size:13px;color:var(--ink3)">Figures: price ' + (st._you ? 'entered by you today' : 'as of ' + nice(st.price_asof)) + ', results ' + esc(st.fund_period || nice(st.fund_asof)) + '. Sources: ' + (st.src || []).map(function (s) { return '<a href="' + esc(s[1]) + '" target="_blank" rel="noopener">' + esc(s[0]) + '</a>'; }).join(', ') + '. Learn what each check means in the <a href="#learn/track-fund">Fundamental analysis</a> lessons.</p>' +
      '<div class="start"><button class="btn" type="button" id="azSave">Save to my watchlist</button><button class="btn ghost" type="button" id="azCopy">Copy result</button><button class="btn ghost" type="button" id="azShare">Share</button></div>' +
      '<p class="disc">' + esc(DYOR) + '</p></div>';
  }
  function bindWhy(st, o, r) {
    var s1 = $('#azSave'); if (!s1 || s1._b) return; s1._b = 1;
    $('#azPgo').addEventListener('click', function () { var v = num($('#azP').value); if (!(v > 0)) { $('#azP').focus(); return; } AZ.userP = v; analyse(); });
    s1.addEventListener('click', function () { save(o, r); paintWL(); });
    $('#azCopy').addEventListener('click', function () { copy(summary(o, r)); });
    $('#azShare').addEventListener('click', function () {
      var t = 'SipFinance analysed ' + st.name + ' (' + st.sym + '): ' + ZL[r.zone] + ', ' + r.s + '/100 on the checklist. Educational only, DYOR.', u = location.origin + '/finance/#check/' + st.sym;
      if (navigator.share) navigator.share({ title: 'SipFinance', text: t, url: u }).catch(function () {}); else copy(t + ' ' + u);
    });
  }


  /* ---------- Compare: stocks vs mutual funds vs Treasury bills ---------- */
  function buildCompare() {
    var box = $('#cmp'); if (!box) return;
    box.innerHTML = '<div class="az term cmp">' +
      '<div class="term-top"><span class="dot"></span><span>SIPFINANCE COMPARE</span><span class="cnt">Rates checked Jan 2027</span></div>' +
      '<div class="cmpin">' +
      '<label>Amount to invest (₦)<input id="cA" inputmode="decimal" value="1,000,000"></label>' +
      '<label>How long can you leave it?<select id="cT"><option value="0.25">3 months</option><option value="0.5">6 months</option><option value="1" selected>1 year</option><option value="2">2 years</option><option value="3">3 years</option><option value="5">5 years</option></select></label>' +
      '<label>If it fell 20% in a year, you would…<select id="cR"><option value="low">Panic and sell</option><option value="mid" selected>Worry but wait</option><option value="high">Stay calm or buy more</option></select></label>' +
      '</div>' +
      '<details class="rates"><summary>Rates used (tap to change)</summary><div class="cmpin">' +
      '<label>T-bill rate, 364-day (%)<input id="rTB" inputmode="decimal" value="17.72"></label>' +
      '<label>T-bill rate, 91-day (%)<input id="rTB3" inputmode="decimal" value="16.49"></label>' +
      '<label>Money market fund yield (%)<input id="rMM" inputmode="decimal" value="19.5"></label>' +
      '<label>Inflation (%)<input id="rIN" inputmode="decimal" value="13.92"></label>' +
      '<label>Stocks: average year (%)<input id="rSA" inputmode="decimal" value="18"></label>' +
      '<label>Stocks: bad year (%)<input id="rSB" inputmode="decimal" value="-25"></label>' +
      '<label>Stocks: good year (%)<input id="rSG" inputmode="decimal" value="45"></label>' +
      '</div><p style="margin:10px 0 0">T-bill rates: CBN auction of 23 December 2026 (364-day 17.72%, 91-day 16.49%). Money market funds: top funds paid about 19% to 21% year to date to 27 November 2026 (SEC data via Nairametrics). Inflation: NBS, 13.92% in November 2026. Stocks: the NGX All-Share Index rose 51.19% in 2025 and 52.33% in 2026, but fell 7.73% in two weeks of December 2026. The stock figures are scenarios to show the range, not forecasts.</p></details>' +
      '<div id="cOut"></div></div>';
    $$('#cmp input, #cmp select').forEach(function (e) { e.addEventListener('input', runCompare); e.addEventListener('change', runCompare); });
    runCompare();
  }
  function runCompare() {
    var A = num(v('cA')), T = num(v('cT')), R = v('cR'), tb = num(v('rTB')) / 100, tb3 = num(v('rTB3')) / 100, mm = num(v('rMM')) / 100, inf = num(v('rIN')) / 100, sa = num(v('rSA')) / 100, sb = num(v('rSB')) / 100, sg = num(v('rSG')) / 100;
    var out = $('#cOut'); if (!(A > 0)) { out.innerHTML = '<p>Enter an amount.</p>'; return; }
    // T-bills: true yield from discount rate, rolled over
    var tbr = T < 1 ? tb3 : tb, days = T < 1 ? 91 : 364, ty = (1 / (1 - tbr * days / 365) - 1) * 365 / days;
    var tbEnd = A * Math.pow(1 + ty * days / 365, T * 365 / days);
    var mmEnd = A * Math.pow(1 + mm, T);
    var cost = 0.033; // NGX fees both ways, about 3.3% at 1.35% brokerage
    var stA = A * (1 - cost) * Math.pow(1 + sa, T), stB = A * (1 - cost) * Math.pow(1 + sb, Math.min(T, 1)) * Math.pow(1 + sa, Math.max(0, T - 1)) , stG = A * (1 - cost) * Math.pow(1 + sg, Math.min(T, 1)) * Math.pow(1 + sa, Math.max(0, T - 1));
    var real = function (x) { return x / Math.pow(1 + inf, T); };
    var O = [
      { k: 'tb', n: 'Treasury bills', c: '#1F4E79', end: tbEnd, lo: tbEnd, hi: tbEnd, risk: 'Very low', riskN: 1, liq: 'Locked until maturity (can sell early through a bank, sometimes at a loss)', min: 'From about ₦100,000 through banks; over ₦50 million direct at CBN', best: 'Money you will not need before the bill matures', how: '#buy/tbill' },
      { k: 'mm', n: 'Money market fund', c: '#0B6B4F', end: mmEnd, lo: A * Math.pow(1 + mm - 0.03, T), hi: A * Math.pow(1 + mm + 0.02, T), risk: 'Low', riskN: 2, liq: 'Withdraw in 1 to 3 working days', min: 'Often ₦1,000 to ₦10,000', best: 'Emergency money and short goals', how: '#buy/mmf' },
      { k: 'st', n: 'Stocks (shares)', c: '#B7791F', end: stA, lo: stB, hi: stG, risk: 'High', riskN: 3, liq: 'Sell any trading day, but the price may be down', min: 'Price of the shares plus fees', best: 'Money you can leave for 5 years or more', how: '#buy/ngx' }
    ];
    var score = function (o) { var sc = 0; if (o.k === 'st') { sc += T >= 5 ? 3 : T >= 3 ? 1 : -3; sc += R === 'high' ? 2 : R === 'mid' ? 0 : -3; } if (o.k === 'mm') { sc += T <= 1 ? 2 : 1; sc += R === 'low' ? 2 : 1; } if (o.k === 'tb') { sc += T >= 0.5 && T <= 3 ? 2 : 1; sc += R === 'low' ? 2 : 1; sc += (o.end - A) > (mmEnd - A) ? 1 : 0; } return sc; };
    O.forEach(function (o) { o.sc = score(o); });
    var best = O.slice().sort(function (a, b) { return b.sc - a.sc; })[0];
    var mix = T < 1 ? [70, 30, 0] : T < 3 ? (R === 'high' ? [40, 40, 20] : [50, 40, 10]) : T < 5 ? (R === 'low' ? [40, 50, 10] : R === 'mid' ? [30, 40, 30] : [20, 30, 50]) : (R === 'low' ? [30, 50, 20] : R === 'mid' ? [20, 30, 50] : [10, 20, 70]);
    var maxV = Math.max.apply(null, O.map(function (o) { return o.hi; }));
    var yrs = T < 1 ? (T * 12) + ' months' : T + (T === 1 ? ' year' : ' years');
    out.innerHTML = '<div class="opts">' + O.map(function (o) {
      var g = o.end - A;
      return '<div class="opt' + (o === best ? ' best' : '') + '" style="--c:' + o.c + '">' + (o === best ? '<span class="tag">BEST FIT FOR YOU</span>' : '') + '<h3>' + o.n + '</h3>' +
        '<p class="big">' + N + fmt(o.end) + '</p><p class="sub">' + (o.k === 'st' ? 'in an average year · range ' + N + fmt(o.lo) + ' to ' + N + fmt(o.hi) : 'after ' + yrs) + '</p>' +
        '<dl><div><dt>You gain</dt><dd>' + N + fmt(g) + ' (' + pct(g / A) + ')</dd></div><div><dt>After inflation</dt><dd>' + N + fmt(real(o.end)) + '</dd></div><div><dt>Risk</dt><dd>' + o.risk + '</dd></div><div><dt>Getting your money</dt><dd>' + o.liq + '</dd></div><div><dt>Start with</dt><dd>' + o.min + '</dd></div><div><dt>Best for</dt><dd>' + o.best + '</dd></div></dl>' +
        '<p style="margin:10px 0 0"><a href="' + o.how + '">How to buy</a></p></div>';
    }).join('') + '</div>' +
      '<div class="bars"><b>What ' + N + fmt(A) + ' could become in ' + yrs + '</b>' + O.map(function (o) { return '<div class="b" style="--c:' + o.c + '"><span>' + o.n + '</span><span class="tr"><i style="width:' + Math.max(3, o.end / maxV * 100) + '%"></i></span><span>' + N + fmt(o.end) + '</span></div>'; }).join('') +
      '<div class="b" style="--c:#B42318"><span>Stocks, bad year</span><span class="tr"><i style="width:' + Math.max(3, O[2].lo / maxV * 100) + '%"></i></span><span>' + N + fmt(O[2].lo) + '</span></div>' +
      '<div class="b" style="--c:#6E6A60"><span>Cash kept idle</span><span class="tr"><i style="width:' + Math.max(3, real(A) / maxV * 100) + '%"></i></span><span>' + N + fmt(real(A)) + ' in today\'s money</span></div></div>' +
      '<div class="mix"><h4>A common way to split it</h4><div class="mixbar"><i style="width:' + mix[0] + '%;background:#0B6B4F">' + (mix[0] ? mix[0] + '%' : '') + '</i><i style="width:' + mix[1] + '%;background:#1F4E79">' + (mix[1] ? mix[1] + '%' : '') + '</i><i style="width:' + mix[2] + '%;background:#B7791F">' + (mix[2] ? mix[2] + '%' : '') + '</i></div>' +
      '<p style="margin:4px 0 0"><b style="color:#0B6B4F">Money market fund ' + mix[0] + '%</b> (' + N + fmt(A * mix[0] / 100) + ') · <b style="color:#1F4E79">Treasury bills ' + mix[1] + '%</b> (' + N + fmt(A * mix[1] / 100) + ') · <b style="color:#B7791F">Stocks ' + mix[2] + '%</b> (' + N + fmt(A * mix[2] / 100) + ')</p>' +
      '<ul style="margin:10px 0 0;padding-left:18px">' +
      (T < 3 ? '<li>For ' + yrs + ', keep most of it safe: share prices can fall and take years to recover.</li>' : '<li>Over ' + yrs + ', shares have more time to recover from bad years, so a bigger share can make sense.</li>') +
      (R === 'low' ? '<li>You said a 20% fall would make you sell. Selling after a fall turns a temporary drop into a real loss, so keep stocks small.</li>' : '') +
      '<li>Keep 3 to 6 months of expenses in a money market fund first.</li>' +
      '<li>T-bill and fund returns beat inflation (' + pct(inf, 2) + ') at today\'s rates; cash does not.</li>' +
      (mix[2] ? '<li>For the stock part, use <a href="#check">Analyse a stock</a> and spread it across several companies.</li>' : '') +
      '</ul><p class="plf">Educational guide only, not advice. DYOR. Rates change every week: check the latest CBN auction and your fund\'s factsheet. Tax may apply to some returns.</p></div>';
  }

  /* ---------- Watchlist ---------- */
  function wl() { return store('sipfin.wl') || []; }
  function save(o, r) {
    var list = wl(), key = (o.k_tick || o.k_name || 'stock').toUpperCase() + '|' + o.k_mkt;
    list = list.filter(function (x) { return x.key !== key; });
    list.push({ key: key, name: o.k_name || o.k_tick || 'Stock', tick: o.k_tick, mkt: o.k_mkt, date: o.k_date, s: r.s, zone: r.zone, conf: r.conf, o: o, at: Date.now() });
    store('sipfin.wl', list); paintWL(); toast('Saved to your watchlist');
  }
  function paintWL() {
    ['#wlBox', '#wlBox2'].forEach(function (id) { var b = $(id); if (b) paintWLinto(b); });
  }
  function paintWLinto(box) {
    if (box.id === 'wlBox2') box.hidden = !wl().length;
    var list = wl().sort(function (a, b) { return b.s - a.s; });
    var ML = { ngx: 'NGX', us: 'US', af: 'Africa' };
    box.innerHTML = '<div class="wl"><h3 style="margin:0">My watchlist and comparison</h3><small style="color:var(--ink3)">' + list.length + ' saved · stays on this device</small></div>' +
      (list.length ? '<div class="tw" style="margin-top:10px"><table class="t"><thead><tr><th>Stock</th><th>Market</th><th>Score</th><th>Zone</th><th>Figures as of</th><th></th></tr></thead><tbody>' +
        list.map(function (x, i) { return '<tr><td><b>' + esc(x.name) + '</b>' + (x.tick ? '<br><small>' + esc(x.tick) + '</small>' : '') + '</td><td>' + (ML[x.mkt] || '') + '</td><td><b>' + x.s + '</b></td><td><span class="vz ' + x.zone + '">' + ZL[x.zone] + '</span></td><td>' + esc(x.date || '') + '</td><td style="white-space:nowrap"><button class="btn sm ghost" type="button" data-wl-load="' + esc(x.key) + '">Open</button> <button class="btn sm ghost" type="button" data-wl-del="' + esc(x.key) + '" aria-label="Remove">✕</button></td></tr>'; }).join('') +
        '</tbody></table></div><p class="disc" style="margin-top:8px">Sorted by checklist score. Scores are only as current as the figures you entered. Educational purposes only. DYOR.</p>' :
        '<p style="margin:8px 0 0;color:var(--ink2)">Check a stock and tap "Save to my watchlist". Save as many as you like, then compare them here side by side.</p>');
  }
  D.addEventListener('click', function (e) {
    var l = e.target.closest('[data-wl-load]'), d = e.target.closest('[data-wl-del]');
    if (l) { var x = wl().filter(function (i) { return i.key === l.getAttribute('data-wl-load'); })[0]; if (x) { var f = DB.filter(function (s) { return s.sym === x.tick && s.mkt === x.mkt; })[0]; if (f) { location.hash = 'check/' + f.sym; pick(f); analyse(); } else { fill(x.o); runCheck(true); } } }
    if (d) { store('sipfin.wl', wl().filter(function (i) { return i.key !== d.getAttribute('data-wl-del'); })); paintWL(); toast('Removed'); }
  });

  /* ---------- Start ---------- */
  buildTools(); buildChecker(); buildAnalyser(); buildCompare(); paintProgress(); route();
})();
