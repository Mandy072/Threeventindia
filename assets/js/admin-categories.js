/* ThreeventIndia admin — categories table */
(function () {
  "use strict";
  var A = window.TVAdmin;
  var tbody = document.getElementById("cat-rows");
  var statsEl = document.getElementById("admin-stats");
  var searchEl = document.getElementById("cat-search");

  function counts(catId) {
    var total = 0, live = 0;
    A.data.vendors.forEach(function (v) {
      if (v.categoryId !== catId) return;
      total++;
      if (A.status(v).active) live++;
    });
    return { total: total, live: live };
  }

  function render() {
    var q = searchEl.value.trim().toLowerCase();
    var rows = A.data.categories.filter(function (c) {
      return !q || c.name.toLowerCase().indexOf(q) !== -1;
    });
    tbody.innerHTML = rows.length
      ? rows
          .map(function (c, i) {
            var n = counts(c.id);
            var badge = c.enabled
              ? '<span class="badge badge--on">Active</span>'
              : '<span class="badge badge--off">Disabled</span>';
            return (
              '<tr class="' + (c.enabled ? "" : "is-off") + '">' +
              '<td class="muted">' + String(A.data.categories.indexOf(c) + 1).padStart(2, "0") + "</td>" +
              '<td><p class="cell-title">' + A.esc(c.name) + '</p><p class="cell-sub">/' + A.esc(c.id) + "</p></td>" +
              "<td>" + n.total + "</td>" +
              "<td>" + n.live + (n.total && n.live !== n.total ? ' <span class="cell-sub">of ' + n.total + "</span>" : "") + "</td>" +
              "<td>" + badge + "</td>" +
              '<td class="col-action"><button type="button" class="switch" role="switch" aria-checked="' + c.enabled +
              '" aria-label="Enable ' + A.esc(c.name) + '" data-id="' + A.esc(c.id) + '"></button></td></tr>'
            );
          })
          .join("")
      : '<tr><td colspan="6" class="empty">No categories match your search.</td></tr>';
    A.renderStats(statsEl);
  }

  tbody.addEventListener("click", function (e) {
    var btn = e.target.closest(".switch");
    if (!btn) return;
    var c = A.catById(btn.getAttribute("data-id"));
    if (c.enabled) {
      var n = counts(c.id);
      A.confirm({
        title: "Disable " + c.name + "?",
        text:
          n.live > 0
            ? n.live + " active vendor" + (n.live === 1 ? "" : "s") + " in this category will be disabled automatically. They come back when you enable the category again."
            : "No active vendors are registered in this category.",
        confirmLabel: "Disable category",
      }).then(function (ok) {
        if (!ok) return;
        c.enabled = false;
        A.save();
        render();
        A.toast("success", c.name + " disabled" + (n.live ? " · " + n.live + " vendors auto-disabled" : ""));
      });
    } else {
      c.enabled = true;
      A.save();
      render();
      A.toast("success", c.name + " enabled");
    }
  });

  searchEl.addEventListener("input", render);

  /* ---- Add category ---- */
  var dlg = document.getElementById("add-dialog");
  var form = document.getElementById("add-form");
  var nameEl = document.getElementById("add-name");
  var errEl = document.getElementById("add-name-error");

  document.getElementById("add-open").addEventListener("click", function () {
    form.reset();
    errEl.textContent = "";
    dlg.showModal();
    nameEl.focus();
  });
  document.getElementById("add-cancel").addEventListener("click", function () {
    dlg.close();
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = nameEl.value.trim().replace(/\s+/g, " ");
    var id = A.slugify(name);
    var dup = A.data.categories.some(function (c) {
      return c.id === id || c.name.toLowerCase() === name.toLowerCase();
    });
    if (name.length < 2) errEl.textContent = "Enter a category name";
    else if (name.length > 60) errEl.textContent = "Name must be under 60 characters";
    else if (dup) errEl.textContent = "This category already exists";
    else {
      errEl.textContent = "";
      A.data.categories.push({ id: id, name: name, enabled: true });
      A.save();
      dlg.close();
      searchEl.value = "";
      render();
      A.toast("success", name + " added");
      return;
    }
    nameEl.setAttribute("aria-invalid", "true");
  });

  render();
})();