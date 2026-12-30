// OM Textiles — image slideshow for product cards.
// Each .slideshow box auto-advances through its .slide children every
// 4 seconds, and the dots let a visitor jump to a specific image.
// catalog.js calls window.initSlideshow() for the cards it creates.

window.initSlideshow = function (box) {
  if (box.dataset.ready) return;
  box.dataset.ready = "1";

  var slides = box.querySelectorAll('.slide');
  var dots = box.querySelectorAll('.dot');
  var current = 0;
  var timer = null;

  function show(index) {
    slides.forEach(function (slide, i) {
      slide.classList.toggle('active', i === index);
    });
    dots.forEach(function (dot, i) {
      dot.classList.toggle('active', i === index);
    });
    current = index;
  }

  function start() {
    if (slides.length < 2 || timer) return;
    timer = setInterval(function () {
      show((current + 1) % slides.length);
    }, 4000);
  }

  function stop() {
    clearInterval(timer);
    timer = null;
  }

  dots.forEach(function (dot, i) {
    dot.addEventListener('click', function () { show(i); });
  });

  box.addEventListener('mouseenter', stop);
  box.addEventListener('mouseleave', start);

  show(0);
  start();
};

document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('.slideshow').forEach(window.initSlideshow);
});
