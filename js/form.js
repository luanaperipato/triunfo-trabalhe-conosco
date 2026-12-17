/* Trabalhe Conosco — Triunfo Dent's
 * Formulário em etapas (celular), máscaras, itens que se repetem,
 * competências em tópicos e validação com rolagem até o campo que falta.
 */
(function () {
  'use strict';

  var form = document.getElementById('tc-form');
  var done = document.getElementById('done');
  var endpoint = (form.getAttribute('data-endpoint') || '').trim();
  var MAX_MB = 5;
  var STEP_NAMES = ['Dados pessoais', 'Formação', 'Experiência', 'Idiomas e currículo'];
  var step = 1;

  if (!endpoint) document.getElementById('demo-note').hidden = false;

  /* ---------- Estados (UF) ---------- */
  var uf = document.getElementById('uf');
  'AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' ').forEach(function (s) {
    var o = document.createElement('option'); o.value = s; o.textContent = s; uf.appendChild(o);
  });

  /* ---------- Máscaras ---------- */
  var masks = {
    data: function (d) { return d.slice(0, 8).replace(/(\d{2})(\d)/, '$1/$2').replace(/(\d{2})\/(\d{2})(\d)/, '$1/$2/$3'); },
    cpf: function (d) { return d.slice(0, 11).replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2'); },
    cep: function (d) { return d.slice(0, 8).replace(/(\d{5})(\d)/, '$1-$2'); },
    mes: function (d) { return d.slice(0, 6).replace(/(\d{2})(\d)/, '$1/$2'); },
    tel: function (d) {
      d = d.slice(0, 11);
      if (!d.length) return '';
      if (d.length <= 2) return '(' + d;
      var r = d.slice(2), k = r.length > 8 ? 5 : 4;
      return '(' + d.slice(0, 2) + ') ' + (r.length > k ? r.slice(0, k) + '-' + r.slice(k) : r);
    }
  };

  /* ---------- Itens que se repetem ---------- */
  var X_ICON = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';

  function makeItem(list) {
    var name = list.getAttribute('data-list');
    var label = list.getAttribute('data-label');
    var it = document.createElement('div');
    it.className = 'it';
    it.innerHTML =
      '<div class="ih"><strong>' + label + ' <span class="n"></span></strong><button type="button" class="lnk" data-remove>Remover</button></div>' +
      '<div class="row"></div>';
    var row = it.querySelector('.row');
    row.appendChild(document.getElementById('tpl-' + name).content.cloneNode(true));
    var rm = document.createElement('button');
    rm.type = 'button'; rm.className = 'rm wo'; rm.setAttribute('data-remove', '');
    rm.setAttribute('aria-label', 'Remover ' + label.toLowerCase());
    rm.innerHTML = X_ICON;
    var sp = document.createElement('div'); sp.className = 'spacer wo';
    row.appendChild(rm); row.appendChild(sp);
    list.appendChild(it);
    refresh(list);
    return it;
  }

  function refresh(list) {
    var items = list.querySelectorAll(':scope > .it');
    var many = items.length > 1;
    items.forEach(function (it, i) {
      it.querySelector('.n').textContent = i + 1;
      it.querySelector('.ih').hidden = !many;
      it.querySelector('.rm').hidden = !many;
      it.querySelector('.spacer').hidden = many;
    });
  }

  function resetLists() {
    document.querySelectorAll('[data-list]').forEach(function (list) { list.innerHTML = ''; makeItem(list); });
  }
  resetLists();

  form.addEventListener('click', function (e) {
    var add = e.target.closest('[data-add]');
    if (add) {
      var list = form.querySelector('[data-list="' + add.getAttribute('data-add') + '"]');
      var it = makeItem(list);
      var first = it.querySelector('input, select, textarea');
      if (first) first.focus();
      return;
    }
    var rem = e.target.closest('[data-remove]');
    if (rem) {
      var item = rem.closest('.it'), l = item.parentNode;
      item.remove(); refresh(l);
    }
  });

  /* ---------- Caixinhas "não tenho" ---------- */
  form.querySelectorAll('[data-optout]').forEach(function (cb) {
    cb.addEventListener('change', function () {
      var grp = document.getElementById(cb.getAttribute('data-optout'));
      grp.disabled = cb.checked; grp.hidden = cb.checked;
    });
  });

  /* ---------- Competências em tópicos ---------- */
  var tagBlocks = [].slice.call(form.querySelectorAll('.tags'));
  tagBlocks.forEach(function (box) {
    box._tags = [];
    var inp = box.querySelector('.tg input'), plus = box.querySelector('.plus');
    inp.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ',' || e.keyCode === 13) { e.preventDefault(); addTags(box); }
    });
    inp.addEventListener('blur', function () { addTags(box); });
    plus.addEventListener('click', function () { addTags(box); inp.focus(); });
    box.querySelector('.chips').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-tag]');
      if (!b) return;
      var t = b.getAttribute('data-tag');
      box._tags = box._tags.filter(function (x) { return x !== t; });
      renderTags(box);
    });
  });

  function addTags(box) {
    var inp = box.querySelector('.tg input');
    var parts = String(inp.value || '').split(/[,;]/).map(function (t) { return t.trim(); }).filter(Boolean);
    inp.value = '';
    if (!parts.length) return;
    parts.forEach(function (p) {
      if (!box._tags.some(function (c) { return c.toLowerCase() === p.toLowerCase(); })) box._tags.push(p);
    });
    box.classList.remove('err');
    renderTags(box);
  }

  function renderTags(box) {
    var chips = box.querySelector('.chips');
    chips.innerHTML = '';
    box._tags.forEach(function (t) {
      var c = document.createElement('span'); c.className = 'chip';
      var s = document.createElement('span'); s.textContent = t;
      var b = document.createElement('button'); b.type = 'button'; b.setAttribute('data-tag', t);
      b.setAttribute('aria-label', 'Remover ' + t);
      b.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
      c.appendChild(s); c.appendChild(b); chips.appendChild(c);
    });
    box.querySelector('input[type=hidden]').value = box._tags.join('; ');
    box.querySelector('.tg input').required = box._tags.length === 0;
  }

  /* ---------- Entrada de dados: máscaras, idioma, "atual" ---------- */
  form.addEventListener('input', function (e) {
    var t = e.target;
    var m = t.getAttribute && t.getAttribute('data-mask');
    if (m && masks[m]) t.value = masks[m](t.value.replace(/\D/g, ''));
    if (t.classList.contains('idioma')) {
      t.closest('.it').querySelector('.idioma-nivel').required = t.value.trim().length > 0;
    }
    clearErr(t);
  });

  form.addEventListener('change', function (e) {
    var t = e.target;
    if (t.classList.contains('atual')) {
      var box = t.closest('.f');
      var fim = box.querySelector('.termino');
      fim.disabled = t.checked; fim.required = !t.checked;
      fim.placeholder = t.checked ? 'Atual' : 'mm/aaaa';
      if (t.checked) fim.value = '';
      box.querySelector('.atual-val').value = t.checked ? 'sim' : 'nao';
    }
    if (t.id === 'curriculo') checkFile(t);
    clearErr(t);
  });

  /* ---------- Currículo: só PDF, até 5 MB ---------- */
  function checkFile(inp) {
    var f = inp.files && inp.files[0], msg = '';
    if (f) {
      if (!/\.pdf$/i.test(f.name)) msg = 'Envie o currículo em PDF.';
      else if (f.size > MAX_MB * 1024 * 1024) msg = 'O arquivo tem ' + (f.size / 1048576).toFixed(1).replace('.', ',') + ' MB. O limite é ' + MAX_MB + ' MB.';
    }
    inp.setCustomValidity(msg);
    var box = inp.closest('.f');
    if (msg) { box.classList.add('err'); inp.reportValidity(); } else box.classList.remove('err');
  }

  /* ---------- Validação ---------- */
  function clearErr(t) {
    if (!t || !t.closest) return;
    var box = t.closest('.f, .chk');
    if (!box || !box.classList.contains('err')) return;
    var fields = box.querySelectorAll('input, select, textarea');
    for (var i = 0; i < fields.length; i++) if (!fields[i].checkValidity()) return;
    box.classList.remove('err');
  }

  function validate(root) {
    if (!root) return true;
    root.querySelectorAll('.err').forEach(function (n) { n.classList.remove('err'); });
    var els = root.querySelectorAll('input, select, textarea'), first = null;
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.type === 'hidden' || el.disabled) continue;
      if (!el.checkValidity()) {
        var box = el.closest('.f, .chk');
        if (box) box.classList.add('err');
        if (!first) first = el;
      }
    }
    if (!first) return true;
    var target = first.closest('.f, .chk') || first;
    try { target.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (err) { target.scrollIntoView(); }
    setTimeout(function () {
      try { first.focus({ preventScroll: true }); } catch (err) { first.focus(); }
      first.reportValidity();
    }, 450);
    return false;
  }

  /* ---------- Etapas (só aparecem em telas estreitas) ---------- */
  var steps = [].slice.call(form.querySelectorAll('.st'));
  var segs = [].slice.call(form.querySelectorAll('.seg'));
  var btnPrev = document.getElementById('btn-prev');
  var btnNext = document.getElementById('btn-next');
  var btnSubM = document.getElementById('btn-submit-m');

  function stepped() {
    var off = form.querySelector('.st:not(.on)');
    return !!off && getComputedStyle(off).display === 'none';
  }

  function go(n, scroll) {
    step = Math.max(1, Math.min(4, n));
    steps.forEach(function (s) { s.classList.toggle('on', +s.getAttribute('data-step') === step); });
    segs.forEach(function (s, i) { s.classList.toggle('on', i < step); });
    document.getElementById('step-n').textContent = step;
    document.getElementById('step-name').textContent = STEP_NAMES[step - 1];
    btnPrev.hidden = step === 1;
    btnNext.hidden = step === 4;
    btnSubM.hidden = step !== 4;
    if (scroll) try { form.scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (err) { form.scrollIntoView(); }
  }

  btnNext.addEventListener('click', function () {
    if (validate(form.querySelector('.st.on'))) go(step + 1, true);
  });
  btnPrev.addEventListener('click', function () { go(step - 1, true); });

  /* ---------- Envio ---------- */
  var sendError = document.getElementById('send-error');

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    sendError.hidden = true;
    tagBlocks.forEach(addTags);
    if (stepped()) {
      if (!validate(form.querySelector('.st.on'))) return;
      if (step < 4) { go(step + 1, true); return; }
      // confere as etapas anteriores também; se algo ficou faltando, volta para lá
      for (var s = 1; s <= 4; s++) {
        var st = form.querySelector('.st[data-step="' + s + '"]');
        var bad = st.querySelector(':invalid:not(fieldset)');
        if (bad && !bad.disabled) { go(s, false); validate(st); return; }
      }
    } else if (!validate(form)) return;

    if (!endpoint) { showDone(); return; }

    var buttons = form.querySelectorAll('button[type=submit]');
    buttons.forEach(function (b) { b.disabled = true; b.textContent = 'Enviando...'; });
    fetch(endpoint, { method: 'POST', body: new FormData(form), credentials: 'same-origin' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); showDone(); })
      .catch(function () {
        sendError.textContent = 'Não foi possível enviar agora. Verifique sua conexão e tente de novo.';
        sendError.hidden = false;
      })
      .then(function () { buttons.forEach(function (b) { b.disabled = false; b.textContent = 'Enviar candidatura'; }); });
  });

  function showDone() {
    form.hidden = true; done.hidden = false;
    try { done.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (err) { done.scrollIntoView(); }
  }

  document.getElementById('btn-again').addEventListener('click', function () {
    form.reset();
    form.querySelectorAll('.err').forEach(function (n) { n.classList.remove('err'); });
    form.querySelectorAll('.grp').forEach(function (g) { g.disabled = false; g.hidden = false; });
    document.getElementById('curriculo').setCustomValidity('');
    tagBlocks.forEach(function (b) { b._tags = []; renderTags(b); });
    resetLists();
    go(1, false);
    done.hidden = true; form.hidden = false;
    form.scrollIntoView({ block: 'start' });
  });

  go(1, false);
})();
