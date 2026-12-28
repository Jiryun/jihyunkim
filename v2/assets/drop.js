/* The delivery on the first project: plays from the start each time that project comes up. The scene is in motion.css. */
(function () {
var d = document.querySelector('.dl'); if (!d || !document.documentElement.classList.contains('mo')) return;
var li = d.closest('li'), seen = false, wide = matchMedia('(min-width:861px) and (min-height:480px)'), t = 0;
function set() { var on = seen && (!wide.matches || li.classList.contains('on')); clearTimeout(t); if (on) t = setTimeout(function () { d.classList.add('play'); }, 180); else t = setTimeout(function () { d.classList.remove('play'); }, 420); }
new IntersectionObserver(function (e) { var r = e[e.length - 1].intersectionRatio; seen = seen ? r > .1 : r > .62; set(); }, { threshold: [0, .1, .62, .9] }).observe(d);
new MutationObserver(set).observe(li, { attributes: true, attributeFilter: ['class'] });
})();
