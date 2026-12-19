(function () {
  var form = document.getElementById('suodatin');
  if (!form) return;
  form.hidden = false;
  var boxes = Array.prototype.slice.call(form.querySelectorAll('input[type=checkbox]'));
  var items = Array.prototype.slice.call(document.querySelectorAll('.tuote'));
  var groups = Array.prototype.slice.call(document.querySelectorAll('.ryhma'));
  var status = document.getElementById('tulos');
  var names = { gluteeni: 'gluteeni', laktoosi: 'laktoosi', pahkinat: 'pähkinät', kananmuna: 'kananmuna' };

  function apply() {
    var avoid = boxes.filter(function (b) { return b.checked; }).map(function (b) { return b.value; });
    var shown = 0;
    items.forEach(function (li) {
      var al = (li.getAttribute('data-allergeenit') || '').split(' ').filter(Boolean);
      var ok = !avoid.some(function (a) { return al.indexOf(a) !== -1; });
      li.hidden = !ok;
      if (ok) shown++;
    });
    groups.forEach(function (g) { g.hidden = !g.querySelector('.tuote:not([hidden])'); });
    if (!avoid.length) {
      status.textContent = 'Näytetään kaikki ' + items.length + ' tuotetta.';
    } else if (!shown) {
      status.textContent = 'Valintoihisi (' + avoid.map(function (a) { return names[a]; }).join(', ') + ') sopivaa tuotetta ei löytynyt. Kysy vaihtoehtoja henkilökunnalta.';
    } else {
      status.textContent = 'Ilman allergeeneja ' + avoid.map(function (a) { return names[a]; }).join(', ') + ': ' + shown + ' / ' + items.length + ' tuotetta.';
    }
  }
  boxes.forEach(function (b) { b.addEventListener('change', apply); });
  document.getElementById('tyhjenna').addEventListener('click', function () {
    boxes.forEach(function (b) { b.checked = false; });
    apply();
  });
  apply();
})();
