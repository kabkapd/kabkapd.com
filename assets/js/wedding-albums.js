const photoCountLabel = (count) => {
  if (count === 1) return "1 fotografia";
  if (count >= 2 && count <= 4) return `${count} fotografie`;
  return `${count} fotografií`;
};

const showGalleryError = (container, error) => {
  console.error("Svadobné albumy sa nepodarilo načítať.", error);
  const message = document.createElement("p");
  message.className = "gallery-error";
  message.textContent = "Galériu sa nepodarilo načítať. Skúste to, prosím, neskôr.";
  container.replaceChildren(message);
};

const setMetaContent = (selector, content) => {
  const element = document.querySelector(selector);
  if (element) element.setAttribute("content", content);
};

const createAlbumCard = (album) => {
  const link = document.createElement("a");
  link.className = "wedding-album-card";
  link.href = `/svadobny-album.html?album=${encodeURIComponent(album.id)}`;
  link.setAttribute("aria-label", `Otvoriť album ${album.title}`);

  const cover = document.createElement("div");
  cover.className = "photo-frame album-cover";
  const image = document.createElement("img");
  image.src = album.cover;
  image.alt = `Ukážka svadobného albumu ${album.title}`;
  image.loading = "lazy";
  image.decoding = "async";
  cover.append(image);

  const info = document.createElement("div");
  info.className = "album-info";
  const title = document.createElement("p");
  title.className = "album-title";
  title.textContent = album.title;
  const count = document.createElement("p");
  count.className = "album-count";
  count.textContent = photoCountLabel(album.photos.length);
  info.append(title, count);
  link.append(cover, info);
  return link;
};

const createAlbumPhoto = (album, path, index) => {
  const figure = document.createElement("figure");
  const frame = document.createElement("div");
  frame.className = "photo-frame";
  const image = document.createElement("img");
  image.src = path;
  image.alt = `Svadobná fotografia ${album.title}, záber ${index + 1}`;
  image.loading = "lazy";
  image.decoding = "async";
  frame.append(image);
  figure.append(frame);
  return figure;
};

const initializeWeddingGallery = async () => {
  const response = await fetch("/assets/data/wedding-albums.json");
  if (!response.ok) {
    throw new Error(`Načítanie zoznamu albumov zlyhalo: ${response.status}`);
  }
  const albums = await response.json();
  const albumList = document.getElementById("wedding-albums");
  if (albumList) {
    albumList.replaceChildren(...albums.map(createAlbumCard));
  }

  const gallery = document.getElementById("album-gallery");
  if (!gallery) return;

  const albumId = new URLSearchParams(window.location.search).get("album");
  const album = albums.find((item) => item.id === albumId);
  if (!album) {
    const message = document.createElement("p");
    message.className = "gallery-error";
    message.textContent = "Tento svadobný album sa nenašiel.";
    gallery.replaceChildren(message);
    document.title = "Svadobný album sa nenašiel | KABKA";
    const robots = document.createElement("meta");
    robots.name = "robots";
    robots.content = "noindex,follow";
    document.head.append(robots);
    return;
  }

  document.getElementById("album-title").textContent = album.title;
  document.getElementById("album-count").textContent = photoCountLabel(album.photos.length);
  document.title = `${album.title} – svadobný fotograf Trenčín | KABKA`;
  const description = `Svadobný album ${album.title}: výber ${album.photos.length} fotografií zo svadobného dňa. Svadobné fotenie v Trenčíne a okolí – KABKA.`;
  const albumUrl = new URL(window.location.pathname, window.location.origin);
  albumUrl.searchParams.set("album", album.id);
  const coverUrl = new URL(album.cover, window.location.origin);
  const canonical = document.querySelector('link[rel="canonical"]');
  if (canonical) canonical.href = albumUrl.href;
  setMetaContent('meta[name="description"]', description);
  setMetaContent('meta[property="og:title"]', document.title);
  setMetaContent('meta[property="og:description"]', description);
  setMetaContent('meta[property="og:url"]', albumUrl.href);
  setMetaContent('meta[property="og:image"]', coverUrl.href);
  setMetaContent('meta[name="twitter:image"]', coverUrl.href);
  gallery.replaceChildren(...album.photos.map((path, index) => createAlbumPhoto(album, path, index)));
};

initializeWeddingGallery().catch((error) => {
  const container = document.getElementById("wedding-albums") || document.getElementById("album-gallery");
  if (container) showGalleryError(container, error);
});
