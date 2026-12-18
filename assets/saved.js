const status = document.getElementById("saved-status");
const results = document.getElementById("saved-results");
const safeUrl = value => /^https?:\/\//i.test(value || "") ? value : null;

function renderSavedProduct(record) {
  const product = record.product || {};
  const item = document.createElement("li");
  const image = document.createElement("img");
  image.className = "r-img";
  image.alt = "";
  const imageUrl = safeUrl(product.image);
  if (imageUrl) {
    image.src = imageUrl;
    image.loading = "lazy";
    image.referrerPolicy = "no-referrer";
  }
  const details = document.createElement("div");
  const name = document.createElement("h3");
  name.className = "r-name";
  name.textContent = product.name || "Unnamed product";
  const meta = document.createElement("p");
  meta.className = "r-meta";
  meta.textContent = [product.brand, product.category, product.price].filter(Boolean).join(", ");
  const description = document.createElement("p");
  description.className = "r-desc";
  description.textContent = product.description || "";
  details.append(name, meta, description);
  if (safeUrl(product.buy_url)) {
    const buy = document.createElement("a");
    buy.className = "r-buy";
    buy.href = product.buy_url;
    buy.target = "_blank";
    buy.rel = "noopener noreferrer";
    buy.textContent = "View product";
    details.appendChild(buy);
  }
  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "save-button remove-saved";
  remove.textContent = "Remove";
  remove.addEventListener("click", async () => {
    remove.disabled = true;
    try {
      await CurlAuth.removeSavedProduct(record.product_id);
      item.remove();
      if (!results.children.length) status.textContent = "You have no saved products yet.";
    } catch (error) {
      status.textContent = error.message || "Could not remove this product.";
      remove.disabled = false;
    }
  });
  details.appendChild(remove);
  item.append(image, details);
  return item;
}

(async () => {
  try {
    const client = await CurlAuth.ready;
    if (!client) throw CurlAuth.error || new Error("Supabase is unavailable.");
    const user = await CurlAuth.getUser();
    if (!user) {
      location.href = "/login?next=%2Fsaved";
      return;
    }
    const products = await CurlAuth.listSavedProducts();
    status.textContent = products.length ? "" : "You have no saved products yet.";
    products.forEach(product => results.appendChild(renderSavedProduct(product)));
  } catch (error) {
    status.textContent = error.message || "Could not load saved products.";
  }
})();
