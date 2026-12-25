/* ThreeventIndia admin — vendors table */
(function () {
  "use strict";
  var A = window.TVAdmin;
  var tbody = document.getElementById("vendor-rows");
  var statsEl = document.getElementById("admin-stats");
  var fSearch = document.getElementById("f-search");
  var fCat = document.getElementById("f-category");
  var fArea = document.getElementById("f-area");
  var fStatus = document.getElementById("f-status");
  var fSort = document.getElementById("f-sort");
  var countEl = document.getElementById("v-count");

  function fillSelects() {
    fCat.innerHTML =
      '<option value="">All categories</option>' +
      A.data.categories.map(function (c) {
        return '<option value="' + A.esc(c.id) + '">' + A.esc(c.name) + "</option>";
      }).join("");
    fArea.innerHTML =
      '<option value="">All areas</option>' +
      A.AREAS.map(function (a) {
        return '<option value="' + a[0] + '">' + a[1] + "</option>";
      }).join("");
    document.getElementById("av-category").innerHTML = A.data.categories.map(function (c) {
      return '<option value="' + A.esc(c.id) + '">' + A.esc(c.name) + (c.enabled ? "" : " (disabled)") + "</option>";
    }).join("");
    document.getElementById("av-area").innerHTML = A.AREAS.map(function (a) {
      return '<option value="' + a[0] + '">' + a[1] + "</option>";
    }).join("");
  }

  function stars(r) {
    return '<span class="rating"><span class="stars" style="--pct:' + (r / 5) * 100 + '%" aria-hidden="true">★★★★★</span> <strong>' + r.toFixed(1) + '</strong><span class="cell-sub"> / 5</span></span>';
  }

  function render() {
    var q = fSearch.value.trim().toLowerCase();
    var list = A.data.vendors.filter(function (v) {
      var c = A.catById(v.categoryId);
      var s = A.status(v).active;
      if (fCat.value && v.categoryId !== fCat.value) return false;
      if (fArea.value && v.area !== fArea.value) return false;
      if (fStatus.value === "active" && !s) return false;
      if (fStatus.value === "disabled" && s) return false;
      if (q && (v.name + " " + (c ? c.name : "") + " " + A.areaName(v.area)).toLowerCase().indexOf(q) === -1) return false;
      return true;
    });
    list.sort(function (a, b) {
      if (fSort.value === "rating-desc") return b.rating - a.rating;
      if (fSort.value === "rating-asc") return a.rating - b.rating;
      return a.name.localeCompare(b.name);
    });

    tbody.innerHTML = list.length
      ? list.map(function (v) {
          var c = A.catById(v.categoryId);
          var st = A.status(v);
          var badge = st.active
            ? '<span class="badge badge--on">Active</span>'
            : st.reason === "category"
            ? '<span class="badge badge--off">Disabled · category</span>'
            : '<span class="badge badge--off">Disabled</span>';
          return (
            '<tr class="' + (st.active ? "" : "is-off") + '">' +
            '<td><p class="cell-title">' + A.esc(v.name) + '</p><p class="cell-sub">' + A.esc(v.phone || "") + "</p></td>" +
            "<td>" + A.esc(c ? c.name : "—") + (c && !c.enabled ? ' <span class="cell-sub">(category off)</span>' : "") + "</td>" +
            "<td>" + A.esc(A.areaName(v.area)) + "</td>" +
            "<td>" + stars(v.rating) + "</td>" +
            "<td>" + badge + "</td>" +
            '<td class="col-action"><button type="button" class="switch" role="switch" aria-checked="' + v.enabled +
            '" aria-label="Enable ' + A.esc(v.name) + '" data-id="' + v.id + '"></button></td></tr>'
          );
        }).join("")
      : '<tr><td colspan="6" class="empty">No vendors match these filters.</td></tr>';
    countEl.textContent = "Showing " + list.length + " of " + A.data.vendors.length + " vendors";
    A.renderStats(statsEl);
  }

  tbody.addEventListener("click", function (e) {
    var btn = e.target.closest(".switch");
    if (!btn) return;
    var v = A.data.vendors.filter(function (x) { return x.id === btn.getAttribute("data-id"); })[0];
    v.enabled = !v.enabled;
    A.save();
    render();
    var c = A.catById(v.categoryId);
    if (v.enabled && c && !c.enabled) A.toast("error", v.name + " enabled, but stays off until " + c.name + " is enabled");
    else A.toast("success", v.name + (v.enabled ? " enabled" : " disabled"));
  });

  [fSearch, fCat, fArea, fStatus, fSort].forEach(function (el) {
    el.addEventListener(el === fSearch ? "input" : "change", render);
  });
  document.getElementById("f-clear").addEventListener("click", function () {
    fSearch.value = ""; fCat.value = ""; fArea.value = ""; fStatus.value = ""; fSort.value = "name";
    render();
  });

  /* ---- Add vendor ---- */
  var dlg = document.getElementById("add-dialog");
  var form = document.getElementById("add-form");
  document.getElementById("add-open").addEventListener("click", function () {
    form.reset();
    ["av-name", "av-rating"].forEach(function (id) {
      document.getElementById(id + "-error").textContent = "";
    });
    dlg.showModal();
    document.getElementById("av-name").focus();
  });
  document.getElementById("add-cancel").addEventListener("click", function () { dlg.close(); });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = document.getElementById("av-name").value.trim().replace(/\s+/g, " ");
    var rating = parseFloat(document.getElementById("av-rating").value);
    var ok = true;
    var nErr = document.getElementById("av-name-error");
    var rErr = document.getElementById("av-rating-error");
    nErr.textContent = name.length < 2 ? "Enter the vendor name" : "";
    rErr.textContent = isNaN(rating) || rating < 0 || rating > 5 ? "Rating must be between 0 and 5" : "";
    if (nErr.textContent || rErr.textContent) return;
    var id = "v" + A.data.nextVendor++;
    A.data.vendors.push({
      id: id,
      name: name,
      categoryId: document.getElementById("av-category").value,
      area: document.getElementById("av-area").value,
      rating: Math.round(rating * 10) / 10,
      phone: document.getElementById("av-phone").value.trim(),
      enabled: true,
    });
    A.save();
    dlg.close();
    render();
    A.toast("success", name + " added");
  });

  fillSelects();
  render();
})();