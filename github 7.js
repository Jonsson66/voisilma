(function () {
  var form = document.getElementById('tilaus');
  var summary = document.getElementById('yhteenveto');
  var done = document.getElementById('valmis');
  if (!form) return;

  // Aikaisin valittava päivä: huominen (paikallista aikaa)
  var d = new Date(); d.setDate(d.getDate() + 1);
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var tomorrow = d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  form.paiva.min = tomorrow;

  var labels = { nimi: 'Nimi', puhelin: 'Puhelinnumero', sposti: 'Sähköposti', paiva: 'Päivä', maara: 'Annosmäärä', maku: 'Kakun maku' };

  var rules = {
    nimi: function (v) { return v.trim().length < 2 ? 'Kirjoita nimesi.' : ''; },
    puhelin: function (v) {
      v = v.trim();
      if (!v) return 'Kirjoita puhelinnumero, johon voimme soittaa.';
      return /^(\+358|0)[\d\s-]{6,13}$/.test(v) && v.replace(/\D/g, '').length >= 7 ? '' : 'Puhelinnumero ei näytä oikealta. Kirjoita se muodossa 040 123 4567.';
    },
    sposti: function (v) {
      v = v.trim();
      return v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? 'Sähköpostiosoite ei näytä oikealta. Esimerkki: nimi@example.fi' : '';
    },
    paiva: function (v) {
      if (!v) return 'Valitse päivä, jolloin kakku haetaan.';
      if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return 'Kirjoita päivä muodossa 2026-12-24.';
      return v < tomorrow ? 'Valitse päivä, joka on aikaisintaan huomenna.' : '';
    },
    maara: function (v) {
      if (!v) return 'Kirjoita annosten määrä.';
      var n = Number(v);
      return Number.isInteger(n) && n >= 1 && n <= 100 ? '' : 'Annosmäärän pitää olla kokonaisluku 1–100.';
    },
    maku: function (v) { return v ? '' : 'Valitse kakun maku.'; }
  };

  function show(name, msg) {
    var f = form[name], e = document.getElementById('e-' + name);
    if (msg) { f.setAttribute('aria-invalid', 'true'); e.textContent = 'Virhe: ' + msg; e.hidden = false; }
    else { f.removeAttribute('aria-invalid'); e.textContent = ''; e.hidden = true; }
  }

  // Korjattu kenttä siivoaa oman virheensä heti
  Object.keys(rules).forEach(function (name) {
    var f = form[name];
    var ev = f.tagName === 'SELECT' ? 'change' : 'input';
    f.addEventListener(ev, function () {
      if (f.getAttribute('aria-invalid') === 'true' && !rules[name](f.value)) show(name, '');
    });
  });

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var errors = [];
    Object.keys(rules).forEach(function (name) {
      var msg = rules[name](form[name].value);
      show(name, msg);
      if (msg) errors.push({ name: name, msg: msg });
    });

    if (errors.length) {
      done.hidden = true;
      summary.innerHTML = '';
      var h = document.createElement('h2');
      h.textContent = errors.length === 1 ? 'Yksi kohta pitää korjata' : errors.length + ' kohtaa pitää korjata';
      var ul = document.createElement('ul');
      errors.forEach(function (er) {
        var li = document.createElement('li'), a = document.createElement('a');
        a.href = '#' + er.name;
        a.textContent = labels[er.name] + ': ' + er.msg;
        a.addEventListener('click', function (e) { e.preventDefault(); form[er.name].focus(); });
        li.appendChild(a); ul.appendChild(li);
      });
      summary.appendChild(h); summary.appendChild(ul);
      summary.hidden = false;
      summary.focus();
      return;
    }

    summary.hidden = true;
    var allergies = Array.prototype.slice.call(form.querySelectorAll('input[name=allergia]:checked')).map(function (c) { return c.value; });
    var rows = [
      ['Nimi', form.nimi.value.trim()],
      ['Puhelinnumero', form.puhelin.value.trim()],
      ['Nouto', form.paiva.value],
      ['Annoksia', form.maara.value],
      ['Maku', form.maku.value],
      ['Allergiat', allergies.length ? allergies.join(', ') : 'Ei ilmoitettu']
    ];
    done.innerHTML = '';
    var h2 = document.createElement('h2'); h2.textContent = 'Tilauspyyntö on valmis';
    var p = document.createElement('p'); p.textContent = 'Voisilmä soittaa numeroon ' + form.puhelin.value.trim() + ' ja vahvistaa tilauksen. Tilaus ei ole voimassa ennen vahvistusta.';
    var dl = document.createElement('dl');
    rows.forEach(function (r) {
      var dt = document.createElement('dt'), dd = document.createElement('dd');
      dt.textContent = r[0]; dd.textContent = r[1]; dl.appendChild(dt); dl.appendChild(dd);
    });
    var again = document.createElement('button');
    again.type = 'button'; again.className = 'btn alt'; again.textContent = 'Tee uusi tilauspyyntö';
    again.addEventListener('click', function () { form.reset(); done.hidden = true; form.hidden = false; form.nimi.focus(); });
    done.appendChild(h2); done.appendChild(p); done.appendChild(dl); done.appendChild(again);

    // TODO (IT-kumppani): lähetä lomakkeen tiedot Hannan sähköpostiin tässä kohdassa.
    form.hidden = true;
    done.hidden = false;
    done.focus();
  });
})();
