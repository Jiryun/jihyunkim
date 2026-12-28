/* Chalk lines: each one is drawn once, when it first comes into view. Styles are in motion.css. */
(function () {
if (!document.documentElement.classList.contains('mo')) return;
var wide = matchMedia('(min-width:1241px)'), io = new IntersectionObserver(function (e) { e.forEach(function (x) { if (!x.isIntersecting) return; io.unobserve(x.target); var t = x.target.closest('.step') || x.target;
  /* on wide screens the thread opens each decision when it arrives; this is only a safety net */
  setTimeout(function () { t.classList.add('go'); }, t !== x.target && wide.matches && document.documentElement.classList.contains('th') ? 6000 : 0); }); }, { rootMargin: '0px 0px -14% 0px' });
document.querySelectorAll('.draw,.mycall').forEach(function (e) { io.observe(e); });
})();
