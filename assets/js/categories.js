/* ThreeventIndia — categories page: search + area/budget filters */
(function () {
  "use strict";

  var search = document.getElementById("cat-search");
  var area = document.getElementById("cat-area");
  var budget = document.getElementById("cat-budget");
  var clearBtn = document.getElementById("cat-clear");
  var emptyClear = document.getElementById("cat-empty-clear");
  var count = document.getElementById("cat-count");
  var empty = document.getElementById("cat-empty");
  var items = Array.prototype.slice.call(document.querySelectorAll(".cat-item"));
  var pills = Array.prototype.slice.call(document.querySelectorAll(".cat-jump__link"));
  if (!search || !items.length) return;

  function norm(s) {
    return (s || "").toLowerCase().replace(/&amp;/g, "&").replace(/[^a-z0-9&\s]/g, " ").replace(/\s+/g, " ").trim();
  }

  // Pre-compute searchable text for each category
  items.forEach(function (el) {
    var parts = [
      el.getAttribute("data-name"),
      el.getAttribute("data-tagline"),
      (el.querySelector(".cat-item__text") || {}).textContent,
      Array.prototype.map
        .call(el.querySelectorAll(".cat-item__highlights li"), function (li) {
          return li.textContent;
        })
        .join(" "),
    ];
    el._catText = norm(parts.join(" "));
    el._svcs = Array.prototype.slice.call(el.querySelectorAll("[data-areas]"));
  });

  function hasAll(text, tokens) {
    return tokens.every(function (t) {
      return text.indexOf(t) !== -1;
    });
  }

  function apply() {
    var q = norm(search.value);
    var tokens = q ? q.split(" ") : [];
    var a = area.value;
    var b = budget.value;
    var visible = 0;
    var shownServices = 0;

    items.forEach(function (el) {
      var catMatch = tokens.length > 0 && hasAll(el._catText, tokens);
      var passing = 0;

      el._svcs.forEach(function (li) {
        var svcMatch = tokens.length > 0 && hasAll(norm(li.textContent + " " + (li.getAttribute("data-keywords") || "")), tokens);
        var qOk = tokens.length === 0 || catMatch || svcMatch;
        var aOk = !a || (" " + li.getAttribute("data-areas") + " ").indexOf(" " + a + " ") !== -1;
        var bOk = !b || (" " + li.getAttribute("data-budgets") + " ").indexOf(" " + b + " ") !== -1;
        var ok = qOk && aOk && bOk;
        li.hidden = !ok;
        
        if (ok) passing++;
      });

      // A category stays visible if any of its services pass all active filters.
      // Categories with no services listed are matched on their own text only.
      var show = el._svcs.length ? passing > 0 : tokens.length === 0 || catMatch;
      if (!el._svcs.length && show) passing = 0;
      el.hidden = !show;
      var pill = document.querySelector('.cat-jump__link[data-slug="' + el.id + '"]');
      if (pill) pill.hidden = !show;
      if (show) {
        el.classList.toggle("cat-item--reversed", visible % 2 === 1);
        visible++;
        shownServices += passing;
      }
    });

    var active = tokens.length > 0 || a || b;
    clearBtn.hidden = !active;
    empty.hidden = visible > 0;
    count.textContent = active
      ? visible + (visible === 1 ? " category" : " categories") + ", " + shownServices + (shownServices === 1 ? " service" : " services") + " found"
      : "";
  }

  function reset() {
    search.value = "";
    area.value = "";
    budget.value = "";
    apply();
    search.focus();
  }

  search.addEventListener("input", apply);
  area.addEventListener("change", apply);
  budget.addEventListener("change", apply);
  clearBtn.addEventListener("click", reset);
  emptyClear.addEventListener("click", reset);

  // Allow /categories/?q=garlands links
  var q = new URLSearchParams(window.location.search).get("q");
  if (q) search.value = q;
  apply();
})();