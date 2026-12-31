// 1) اسحب بين الصورة الحقيقية والأفاتار
const swap = document.getElementById("swap");
const range = swap.querySelector("input");
const setSwap = (v) => swap.style.setProperty("--p", v + "%");
let touched = false;
range.addEventListener("input", () => { touched = true; setSwap(range.value); });

// حركة واحدة أول ما الصفحة تفتح، علشان الزائر يعرف إن الخط بيتسحب
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const stops = [50, 88, 14, 50];
  const seg = 750;
  let start;
  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const step = (now) => {
    if (touched) return;
    start ??= now;
    const t = (now - start) / seg;
    const i = Math.floor(t);
    if (i >= stops.length - 1) { setSwap(50); return; }
    setSwap(stops[i] + (stops[i + 1] - stops[i]) * ease(t - i));
    requestAnimationFrame(step);
  };
  addEventListener("load", () => setTimeout(() => requestAnimationFrame(step), 500));
}

// 2) اختار الموقف: الأمر والأفاتار بيتغيروا
const tabs = [...document.querySelectorAll('.picks [role="tab"]')];
const text = document.getElementById("cmdText");
const pose = document.getElementById("pose");
const copy = document.getElementById("copy");
const pick = (tab) => {
  tabs.forEach((t) => {
    const on = t === tab;
    t.setAttribute("aria-selected", on);
    t.tabIndex = on ? 0 : -1;
  });
  text.textContent = tab.dataset.cmd;
  pose.src = tab.dataset.pose;
  pose.alt = tab.dataset.alt;
  document.getElementById("cmd").setAttribute("aria-labelledby", tab.id);
  copy.textContent = "انسخ الأمر";
};
tabs.forEach((tab, i) => {
  tab.addEventListener("click", () => pick(tab));
  tab.addEventListener("keydown", (e) => {
    const d = { ArrowLeft: 1, ArrowRight: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    const next = tabs[(i + d + tabs.length) % tabs.length];
    next.focus();
    pick(next);
  });
});

// 3) النسخ
copy.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(text.textContent);
    copy.textContent = "اتنسخ";
  } catch {
    getSelection().selectAllChildren(text);
    copy.textContent = "اضغط نسخ من موبايلك";
  }
  setTimeout(() => (copy.textContent = "انسخ الأمر"), 2500);
});

document.getElementById("year").textContent = Math.max(2027, new Date().getFullYear());

// 4) المواعيد التلاتة بتبدأ 3 يناير 2027، والسطر ده بيختفي لوحده بعدها
document.getElementById("from").hidden = Date.now() >= Date.parse("2027-01-03T00:00:00+02:00");
