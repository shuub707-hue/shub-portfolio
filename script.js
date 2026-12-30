const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if ("IntersectionObserver" in window && !reduceMotion) {
  document.body.classList.add("js-enabled");
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12 });

  document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));
}

const videoObserver = "IntersectionObserver" in window
  ? new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const video = entry.target;
        const source = video.querySelector("source");

        if (entry.isIntersecting) {
          if (!source.src) {
            source.src = source.dataset.src;
            video.load();
          }
          if (!reduceMotion && video.dataset.autoplay !== undefined) {
            video.play().catch((error) => {
              if (error.name === "NotAllowedError") {
                video.parentElement.classList.add("autoplay-blocked");
                return;
              }
              console.error("Video preview could not play:", error);
            });
          }
        } else {
          video.pause();
        }
      });
    }, { rootMargin: "160px 0px" })
  : null;

document.querySelectorAll(".project-video").forEach((video) => {
  if (videoObserver) {
    videoObserver.observe(video);
    return;
  }

  const source = video.querySelector("source");
  source.src = source.dataset.src;
  video.load();
  if (!reduceMotion) {
    video.play().catch((error) => {
      if (error.name !== "NotAllowedError") console.error("Video preview could not play:", error);
    });
  }
});

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const target = document.querySelector(link.getAttribute("href"));
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  });
});
