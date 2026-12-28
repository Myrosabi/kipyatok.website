const find = selector => document.querySelector(selector);
const header = find("header");
const home = find("#home");
const about = find("#about");
const menu = find("#menu");
const music = find("audio");
const sound = find("#sound");
const viewer = find("#viewer");
const video = find("video");
const figure = find("figure");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const clamp = value => Math.min(1, Math.max(0, value));

function setMenu(open) {
  header.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
}
menu.onclick = () => setMenu(!header.classList.contains("open"));
document.addEventListener("click", event => {
  if (!menu.contains(event.target)) setMenu(false);
});

const dust = find(".dust");
for (let i = 0; i < 65; i++) {
  const particle = document.createElement("i");
  particle.style.left = Math.random() * 100 + "%";
  particle.style.top = Math.random() * 120 + "%";
  particle.style.width = particle.style.height = 1 + Math.random() * 2 + "px";
  particle.style.animationDelay = -Math.random() * 12 + "s";
  dust.append(particle);
}

let scheduled = false;
function updateScroll() {
  scheduled = false;
  const story = about.getBoundingClientRect();
  const travel = story.height - find(".story").offsetHeight;
  const leave = clamp(window.scrollY / home.offsetHeight);
  const progress = travel > 0 ? clamp(-story.top / travel) : 1;
  header.classList.toggle("solid", window.scrollY > 40);
  home.style.setProperty("--leave", reduced.matches ? 0 : leave);
  about.style.setProperty("--progress", reduced.matches ? 1 : progress);
}
function scheduleScroll() {
  if (!scheduled) requestAnimationFrame(updateScroll);
  scheduled = true;
}
window.addEventListener("scroll", scheduleScroll, {passive: true});
window.addEventListener("resize", scheduleScroll);
reduced.addEventListener("change", scheduleScroll);
updateScroll();

function carousel(container, count, render) {
  let index = 0;
  function show(next) {
    index = (next + count) % count;
    render(index);
  }
  find(container + " .prev").onclick = () => show(index - 1);
  find(container + " .next").onclick = () => show(index + 1);
  let start;
  find(container).addEventListener("touchstart", event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive: true});
  find(container).addEventListener("touchend", event => {
    if (!start) return;
    const end = event.changedTouches[0];
    const distance = end.clientX - start.clientX;
    if (Math.abs(distance) > Math.max(50, Math.abs(end.clientY - start.clientY) * 2)) {
      show(index - Math.sign(distance));
    }
    start = null;
  }, {passive: true});
  return show;
}

const cameras = [...document.querySelectorAll(".scenery img")];
carousel("#home", cameras.length, index => {
  cameras.forEach((image, i) => image.classList.toggle("active", i === index));
  find(".camera span").textContent = "CAM 0" + (index + 1);
  find(".camera b").textContent = cameras[index].dataset.place;
});

function musicState() {
  sound.setAttribute("aria-pressed", String(!music.paused));
  find("#sound-label").textContent = music.paused ? "Звук выкл." : "Звук вкл.";
}
music.volume = .45;
music.onplaying = music.onpause = musicState;
sound.onclick = () => music.paused ? music.play().catch(musicState) : music.pause();

const shots = [...document.querySelectorAll(".shots a")];
const showShot = carousel("figure", shots.length, index => {
  const image = find("figure img");
  image.src = shots[index].href;
  image.alt = shots[index].firstElementChild.alt;
  find("figcaption").textContent = (index + 1) + " / " + shots.length + " — " + image.alt;
});
shots.forEach((link, index) => {
  link.onclick = event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    video.hidden = true;
    figure.hidden = false;
    showShot(index);
    viewer.showModal();
  };
});

let resume = false;
document.querySelectorAll("[data-film]").forEach(button => {
  button.onclick = () => {
    resume = !music.paused;
    music.pause();
    figure.hidden = true;
    video.hidden = false;
    viewer.showModal();
    video.play().catch(() => video.focus());
  };
});
find(".close").onclick = () => viewer.close();
viewer.onclick = event => {
  if (event.target === viewer) viewer.close();
};
viewer.onclose = () => {
  video.pause();
  video.currentTime = 0;
  if (resume) music.play().catch(musicState);
  resume = false;
};
document.addEventListener("keydown", event => {
  if (event.key === "Escape") setMenu(false);
  if (viewer.open && !figure.hidden) {
    if (event.key === "ArrowRight") find("figure .next").click();
    if (event.key === "ArrowLeft") find("figure .prev").click();
  }
});
