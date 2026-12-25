/* ThreeventIndia admin — shared data store, toast, confirm dialog.
   Data lives in localStorage for now. Swap load()/save() for API calls when the backend is ready. */
(function () {
  "use strict";

  var KEY = "tvAdminData_v1";

  var AREAS = [
    ["north", "North India"],
    ["south", "South India"],
    ["east", "East India"],
    ["west", "West India"],
    ["central", "Central India"],
    ["north-east", "North-East India"],
  ];

  var CATEGORY_NAMES = [
    "Beauty & Makeup",
    "Music & Entertainment",
    "Photography & Videography",
    "Decoration & Event Styling",
    "Food & Catering Services",
    "Wedding Special",
    "Rental Services",
    "Event Staff",
    "Transport",
    "Venue and Hotels",
    "Creative & Other Services",
    "Event Management Company",
  ];

  // PLACEHOLDER vendors: [name, category, area, rating, enabled]
  var SEED_VENDORS = [
    ["Glow & Grace Studio", "Beauty & Makeup", "west", 4.8, 1],
    ["Mehendi by Aarohi", "Beauty & Makeup", "west", 4.6, 1],
    ["Royal Bridal Looks", "Beauty & Makeup", "north", 4.4, 1],
    ["Dhol Tasha Beats", "Music & Entertainment", "west", 4.7, 1],
    ["DJ Spinwave", "Music & Entertainment", "north", 4.3, 1],
    ["Sur Sangam Live", "Music & Entertainment", "central", 4.9, 1],
    ["Laughing Lanes Comedy", "Music & Entertainment", "south", 3.9, 1],
    ["Frame Stories", "Photography & Videography", "west", 4.9, 1],
    ["Candid Karma", "Photography & Videography", "south", 4.5, 1],
    ["SkyView Drones", "Photography & Videography", "north", 4.2, 1],
    ["Petal & Pine Decor", "Decoration & Event Styling", "west", 4.7, 1],
    ["Mandap Majesty", "Decoration & Event Styling", "central", 4.6, 1],
    ["Balloon Bazaar", "Decoration & Event Styling", "east", 4.0, 1],
    ["Swad Catering Co.", "Food & Catering Services", "west", 4.5, 1],
    ["Live Chaat Counters", "Food & Catering Services", "north", 4.3, 1],
    ["Sweet Tooth Desserts", "Food & Catering Services", "south", 4.8, 1],
    ["Shubh Vivah Planners", "Wedding Special", "west", 4.9, 1],
    ["Pandit Ji Services", "Wedding Special", "central", 4.4, 1],
    ["EventKart Rentals", "Rental Services", "west", 4.2, 1],
    ["LumiLight Rentals", "Rental Services", "east", 3.8, 0],
    ["SafeGuard Event Security", "Event Staff", "north", 4.1, 1],
    ["HostPro Hospitality", "Event Staff", "south", 4.0, 1],
    ["Heritage Wheels", "Transport", "central", 4.6, 1],
    ["Grand Lawns Banquet", "Venue and Hotels", "west", 4.5, 1],
    ["Seaside Resort Venue", "Venue and Hotels", "south", 4.7, 1],
    ["Print & Pixel Studio", "Creative & Other Services", "east", 4.1, 1],
    ["Celebrate Co. Events", "Event Management Company", "west", 4.8, 1],
  ];

  function slugify(s) {
    return String(s).toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  }

  function seed() {
    var cats = CATEGORY_NAMES.map(function (n) {
      return { id: slugify(n), name: n, enabled: true };
    });
    var vendors = SEED_VENDORS.map(function (v, i) {
      return {
        id: "v" + (i + 1),
        name: v[0],
        categoryId: slugify(v[1]),
        area: v[2],
        rating: v[3],
        phone: "+91 90000 " + String(10000 + i * 7).slice(-5),
        enabled: !!v[4],
      };
    });
    return { categories: cats, vendors: vendors, nextVendor: vendors.length + 1 };
  }

  var data;
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return seed();
  }
  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch (e) {}
  }
  data = load();

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function catById(id) {
    return data.categories.filter(function (c) {
      return c.id === id;
    })[0];
  }

  function areaName(id) {
    var a = AREAS.filter(function (x) {
      return x[0] === id;
    })[0];
    return a ? a[1] : id;
  }

  /* A vendor is live only if the vendor AND its category are enabled. */
  function status(v) {
    var c = catById(v.categoryId);
    if (c && !c.enabled) return { active: false, reason: "category" };
    if (!v.enabled) return { active: false, reason: "vendor" };
    return { active: true, reason: "" };
  }

  function stats() {
    var active = data.vendors.filter(function (v) {
      return status(v).active;
    }).length;
    return {
      vendors: data.vendors.length,
      active: active,
      disabled: data.vendors.length - active,
      categories: data.categories.length,
      activeCategories: data.categories.filter(function (c) {
        return c.enabled;
      }).length,
    };
  }

  function renderStats(el) {
    var s = stats();
    var items = [
      ["Total vendors", s.vendors],
      ["Active vendors", s.active],
      ["Disabled vendors", s.disabled],
      ["Active categories", s.activeCategories + " / " + s.categories],
    ];
    el.innerHTML = items
      .map(function (i) {
        return '<div class="stat"><p class="stat__label">' + i[0] + '</p><p class="stat__value">' + i[1] + "</p></div>";
      })
      .join("");
  }

  /* ---- Toast ---- */
  var region;
  function toast(type, msg) {
    if (!region) {
      region = document.createElement("div");
      region.className = "toast-region";
      region.setAttribute("aria-live", "polite");
      document.body.appendChild(region);
    }
    var el = document.createElement("div");
    el.className = "toast toast--" + type;
    el.innerHTML =
      '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/>' +
      (type === "success"
        ? '<path d="m16 9-5.5 5.5L8 12"/>'
        : '<line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>') +
      "</svg><span></span>";
    el.querySelector("span").textContent = msg;
    region.appendChild(el);
    setTimeout(function () {
      el.classList.add("is-leaving");
      setTimeout(function () {
        el.remove();
      }, 250);
    }, 3500);
  }

  /* ---- Confirm dialog ---- */
  function confirmDialog(opts) {
    return new Promise(function (resolve) {
      var d = document.createElement("dialog");
      d.className = "modal";
      d.innerHTML =
        '<div class="modal__body"><h2 class="modal__title"></h2><p class="modal__text"></p></div>' +
        '<div class="modal__actions"><button type="button" class="btn btn--line btn--lg" data-r="0">Cancel</button>' +
        '<button type="button" class="btn btn--charcoal btn--lg" data-r="1"></button></div>';
      d.querySelector(".modal__title").textContent = opts.title;
      d.querySelector(".modal__text").textContent = opts.text;
      d.querySelector('[data-r="1"]').textContent = opts.confirmLabel || "Confirm";
      document.body.appendChild(d);
      var result = false;
      d.addEventListener("click", function (e) {
        var b = e.target.closest("[data-r]");
        if (b) {
          result = b.getAttribute("data-r") === "1";
          d.close();
        }
      });
      d.addEventListener("close", function () {
        d.remove();
        resolve(result);
      });
      d.showModal();
    });
  }

  function resetDemo() {
    data = seed();
    save();
  }

  var resetBtn = document.getElementById("admin-reset");
  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      confirmDialog({
        title: "Reset demo data?",
        text: "This restores the sample vendors and categories and removes any changes you made.",
        confirmLabel: "Reset",
      }).then(function (ok) {
        if (ok) {
          resetDemo();
          location.reload();
        }
      });
    });
  }

  var navToggle = document.getElementById("admin-nav-toggle");
  if (navToggle) {
    navToggle.addEventListener("click", function () {
      document.body.classList.toggle("nav-open");
    });
  }

  window.TVAdmin = {
    AREAS: AREAS,
    get data() {
      return data;
    },
    save: save,
    esc: esc,
    slugify: slugify,
    catById: catById,
    areaName: areaName,
    status: status,
    stats: stats,
    renderStats: renderStats,
    toast: toast,
    confirm: confirmDialog,
  };
})();