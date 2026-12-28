document.addEventListener("DOMContentLoaded", function () {
  var appName = document.body.getAttribute("data-app-name") || "App";
  document.querySelectorAll(".tab").forEach(function (b) {
    b.addEventListener("click", function () {
      document.querySelectorAll(".tab").forEach(function (x) {
        x.classList.remove("active");
      });
      b.classList.add("active");
      var s = b.getAttribute("data-s") || "Home";
      var t = document.getElementById("scr-title");
      var p = document.getElementById("scr-body");
      if (t) t.textContent = s;
      if (p) {
        p.textContent =
          "Viewing " + s + " screen inside " + appName + ". Hosted on khatuuniversal.in — smooth in Google Chrome.";
      }
    });
  });
});
