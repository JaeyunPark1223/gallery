const photoInput = document.querySelector("#photo-input");
const gallery = document.querySelector("#gallery");
const emptyState = document.querySelector("#empty-state");
const searchInput = document.querySelector("#search-input");
const sortSelect = document.querySelector("#sort-select");
const densityButtons = document.querySelectorAll(".density-button");
const viewer = document.querySelector("#viewer");
const viewerImage = document.querySelector("#viewer-image");
const viewerTitle = document.querySelector("#viewer-title");
const viewerMeta = document.querySelector("#viewer-meta");
const closeViewer = document.querySelector("#close-viewer");
const prevPhoto = document.querySelector("#prev-photo");
const nextPhoto = document.querySelector("#next-photo");

let photos = [];
let visiblePhotos = [];
let activeIndex = 0;

const formatBytes = (bytes) => {
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const formatDate = (timestamp) => {
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric"
  }).format(new Date(timestamp));
};

const normalizeName = (name) => name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");

const addPhotos = (files) => {
  const imageFiles = [...files].filter((file) => file.type.startsWith("image/"));

  const newPhotos = imageFiles.map((file) => ({
    id: `${file.name}-${file.lastModified}-${file.size}-${crypto.randomUUID()}`,
    name: file.name,
    title: normalizeName(file.name),
    date: file.lastModified,
    size: file.size,
    type: file.type.replace("image/", "").toUpperCase(),
    url: URL.createObjectURL(file)
  }));

  photos = [...newPhotos, ...photos];
  renderGallery();
};

const getSortedPhotos = () => {
  const query = searchInput.value.trim().toLowerCase();

  return photos
    .filter((photo) => {
      const haystack = `${photo.name} ${photo.title} ${photo.type} ${formatDate(photo.date)}`.toLowerCase();
      return haystack.includes(query);
    })
    .sort((a, b) => {
      if (sortSelect.value === "oldest") return a.date - b.date;
      if (sortSelect.value === "name") return a.name.localeCompare(b.name);
      return b.date - a.date;
    });
};

const renderGallery = () => {
  visiblePhotos = getSortedPhotos();
  gallery.replaceChildren();
  emptyState.classList.toggle("hidden", photos.length > 0);

  visiblePhotos.forEach((photo, index) => {
    const button = document.createElement("button");
    button.className = "photo-card";
    button.type = "button";
    button.setAttribute("aria-label", `Open ${photo.title}`);
    button.addEventListener("click", () => openPhoto(index));

    const image = document.createElement("img");
    image.src = photo.url;
    image.alt = photo.title;
    image.loading = "lazy";

    const label = document.createElement("span");
    label.textContent = photo.title;

    button.append(image, label);
    gallery.append(button);
  });
};

const showPhoto = () => {
  const photo = visiblePhotos[activeIndex];
  if (!photo) return;

  viewerImage.src = photo.url;
  viewerImage.alt = photo.title;
  viewerTitle.textContent = photo.title;
  viewerMeta.textContent = `${formatDate(photo.date)} · ${photo.type} · ${formatBytes(photo.size)}`;
};

const openPhoto = (index) => {
  activeIndex = index;
  showPhoto();
  viewer.showModal();
};

const movePhoto = (direction) => {
  if (!visiblePhotos.length) return;
  activeIndex = (activeIndex + direction + visiblePhotos.length) % visiblePhotos.length;
  showPhoto();
};

photoInput.addEventListener("change", (event) => {
  addPhotos(event.target.files);
  event.target.value = "";
});

searchInput.addEventListener("input", renderGallery);
sortSelect.addEventListener("change", renderGallery);

densityButtons.forEach((button) => {
  button.addEventListener("click", () => {
    densityButtons.forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    gallery.classList.toggle("compact", button.dataset.density === "compact");
    gallery.classList.toggle("comfortable", button.dataset.density !== "compact");
  });
});

closeViewer.addEventListener("click", () => viewer.close());
prevPhoto.addEventListener("click", () => movePhoto(-1));
nextPhoto.addEventListener("click", () => movePhoto(1));

window.addEventListener("keydown", (event) => {
  if (!viewer.open) return;
  if (event.key === "ArrowLeft") movePhoto(-1);
  if (event.key === "ArrowRight") movePhoto(1);
});
