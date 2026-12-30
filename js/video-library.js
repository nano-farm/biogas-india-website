(function () {
  // Add a YouTube video ID to youtubeId when a real educational video is ready.
  // Leave youtubeId empty to keep the placeholder. Do not add unrelated videos.
  const VIDEOS = [
    {
      id: "intro-portable",
      title: "Introduction to Portable Biogas Plants",
      summary: "A short introduction to compact biogas plants and the learning goals of this site.",
      youtubeId: "",
    },
    {
      id: "how-it-works",
      title: "How a Biogas Plant Works",
      summary: "A walkthrough of feeding, digestion, gas collection, and digestate removal.",
      youtubeId: "",
    },
    {
      id: "digester",
      title: "Understanding the Digester",
      summary: "An explanation of the sealed tank where organic material is broken down.",
      youtubeId: "",
    },
    {
      id: "production",
      title: "Biogas Production Process",
      summary: "How anaerobic digestion produces biogas from biodegradable organic material.",
      youtubeId: "",
    },
    {
      id: "demonstration",
      title: "Portable Biogas Plant Demonstration",
      summary: "A future demonstration of a portable plant. No demonstration footage is published yet.",
      youtubeId: "",
    },
    {
      id: "maintenance",
      title: "Maintenance and Operation",
      summary: "Operating and care topics will be added when approved instructional video is available.",
      youtubeId: "",
    },
  ];

  const grid = document.querySelector("[data-video-grid]");
  if (!grid) return;

  function card(video) {
    const article = document.createElement("article");
    article.className = "video-card";
    article.id = "video-" + video.id;

    const frame = document.createElement("div");
    frame.className = "video-frame";
    frame.setAttribute("data-embed-slot", video.id);

    if (video.youtubeId) {
      const iframe = document.createElement("iframe");
      iframe.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(video.youtubeId);
      iframe.title = video.title;
      iframe.loading = "lazy";
      iframe.allow =
        "accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      iframe.referrerPolicy = "strict-origin-when-cross-origin";
      iframe.allowFullscreen = true;
      frame.appendChild(iframe);
    } else {
      const image = document.createElement("img");
      image.src = "assets/images/video-thumb.svg";
      image.alt = "Placeholder thumbnail for the upcoming video: " + video.title;
      image.width = 640;
      image.height = 360;
      image.loading = "lazy";
      frame.appendChild(image);
    }

    const body = document.createElement("div");
    body.className = "card-body";

    const status = document.createElement("p");
    status.className = "status-pill";
    status.textContent = video.youtubeId ? "Video available" : "Video coming soon";

    const heading = document.createElement("h3");
    heading.textContent = video.title;

    const summary = document.createElement("p");
    summary.textContent = video.summary;

    const slot = document.createElement("div");
    slot.className = "embed-slot";
    slot.textContent = video.youtubeId
      ? "Playing from the configured YouTube embed."
      : "YouTube embed area reserved. A video will appear here when an approved URL is added.";

    body.append(status, heading, summary, slot);
    article.append(frame, body);
    return article;
  }

  VIDEOS.forEach(function (video) {
    grid.appendChild(card(video));
  });

  window.BiogasVideos = VIDEOS;
})();
