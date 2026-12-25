/* ThreeventIndia — enquiry form (validation, toast, success state) */
(function () {
  "use strict";

  var form = document.getElementById("enquiry-form");
  if (!form) return;

  var success = document.getElementById("enquiry-success");
  var again = document.getElementById("enquiry-again");
  var submitBtn = form.querySelector(".enquiry-form__submit");
  var submitLabel = submitBtn.innerHTML;
  var dateInput = form.elements.eventDate;

  var SERVICES = {
    "beauty-makeup": "Beauty & Makeup",
    "music-entertainment": "Music & Entertainment",
    "photography-videography": "Photography & Videography",
    "decoration-event-styling": "Decoration & Event Styling",
    "food-catering": "Food & Catering Services",
    "wedding-special": "Wedding Special",
    "rental-services": "Rental Services",
    "event-staff": "Event Staff",
    "transport": "Transport",
    "venue-hotels": "Venue and Hotels",
    "creative-other-services": "Creative & Other Services",
    "event-management-company": "Event Management Company",
    /* legacy slugs from the first three categories */
    "phool-wala": "Phool Wala",
    camera: "Camera",
    "mandap-wala": "Mandap Wala",
  };

  var ICONS = {
    success:
      '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m16 9-5.5 5.5L8 12"/></svg>',
    error:
      '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>',
  };

  function todayISO() {
    var d = new Date();
    var m = String(d.getMonth() + 1).padStart(2, "0");
    var day = String(d.getDate()).padStart(2, "0");
    return d.getFullYear() + "-" + m + "-" + day;
  }

  /* ---- Toast ---- */
  var region = document.createElement("div");
  region.className = "toast-region";
  region.setAttribute("aria-live", "polite");
  document.body.appendChild(region);

  function toast(type, message) {
    var el = document.createElement("div");
    el.className = "toast toast--" + type;
    el.setAttribute("role", "status");
    el.innerHTML = ICONS[type] + "<span></span>";
    el.querySelector("span").textContent = message;
    region.appendChild(el);
    setTimeout(function () {
      el.classList.add("is-leaving");
      setTimeout(function () {
        el.remove();
      }, 250);
    }, 4000);
  }

  /* ---- Prefill from ?service= (contact page) ---- */
  var params = new URLSearchParams(window.location.search);
  var serviceName = SERVICES[params.get("service")];
  var defaultMessage = serviceName
    ? "I'm interested in " + serviceName + " services for my event."
    : "";
  form.elements.message.value = defaultMessage;

  var introText = document.getElementById("contact-intro-text");
  if (introText && serviceName) {
    introText.textContent =
      "Tell us about your event and we'll connect you with the right " +
      serviceName +
      " professionals.";
  }

  dateInput.min = todayISO();

  /* ---- Validation ---- */
  var validators = {
    fullName: function (v) {
      v = v.trim();
      if (v.length < 2) return "Please enter your full name";
      if (v.length > 100) return "Name must be under 100 characters";
      return "";
    },
    mobile: function (v) {
      v = v.trim().replace(/[\s-]/g, "");
      return /^(\+91|0)?[6-9]\d{9}$/.test(v) ? "" : "Enter a valid 10-digit Indian mobile number";
    },
    email: function (v) {
      v = v.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return "Enter a valid email address";
      if (v.length > 255) return "Email must be under 255 characters";
      return "";
    },
    eventType: function (v) {
      return v.trim() ? "" : "Please choose an event type";
    },
    eventDate: function (v) {
      if (!v) return "Please select your event date";
      if (v < todayISO()) return "Event date can't be in the past";
      return "";
    },
    message: function (v) {
      v = v.trim();
      if (v.length < 10) return "Tell us a little more (at least 10 characters)";
      if (v.length > 1000) return "Message must be under 1000 characters";
      return "";
    },
  };

  function setError(name, message) {
    var field = form.elements[name];
    var err = document.getElementById(name + "-error");
    err.textContent = message;
    if (message) {
      field.setAttribute("aria-invalid", "true");
      field.setAttribute("aria-describedby", name + "-error");
    } else {
      field.removeAttribute("aria-invalid");
      field.removeAttribute("aria-describedby");
    }
  }

  function validateAll() {
    var valid = true;
    Object.keys(validators).forEach(function (name) {
      var message = validators[name](form.elements[name].value);
      setError(name, message);
      if (message) valid = false;
    });
    return valid;
  }

  Object.keys(validators).forEach(function (name) {
    form.elements[name].addEventListener("blur", function () {
      setError(name, validators[name](form.elements[name].value));
    });
    form.elements[name].addEventListener("input", function () {
      if (form.elements[name].getAttribute("aria-invalid") === "true") {
        setError(name, validators[name](form.elements[name].value));
      }
    });
  });

  /* ---- Submit (design-only: nothing is saved or sent yet) ---- */
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!validateAll()) {
      toast("error", "Please check the highlighted fields and try again.");
      return;
    }
    submitBtn.disabled = true;
    submitBtn.innerHTML =
      '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg> Sending…';
    setTimeout(function () {
      submitBtn.disabled = false;
      submitBtn.innerHTML = submitLabel;
      form.reset();
      form.elements.message.value = defaultMessage;
      form.hidden = true;
      success.hidden = false;
      toast("success", "Thank you! Your enquiry has been received.");
    }, 700);
  });

  again.addEventListener("click", function () {
    success.hidden = true;
    form.hidden = false;
  });
})();