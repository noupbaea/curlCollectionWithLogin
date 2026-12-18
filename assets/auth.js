(() => {
  let initError = null;
  const ready = fetch("/api/config")
    .then(async response => {
      const config = await response.json();
      if (!response.ok) throw new Error(config.error || "Could not load Supabase configuration.");
      if (!window.supabase?.createClient) throw new Error("The Supabase client library did not load.");
      return window.supabase.createClient(config.supabaseUrl, config.supabaseAnonKey);
    })
    .catch(error => {
      initError = error;
      return null;
    });

  async function getUser() {
    const client = await ready;
    if (!client) return null;
    const { data, error } = await client.auth.getUser();
    if (error) throw error;
    return data.user;
  }

  async function requireUser() {
    const user = await getUser();
    if (!user) throw new Error("Please sign in to save products.");
    return user;
  }

  async function saveProduct(product) {
    const client = await ready;
    if (!client) throw initError || new Error("Supabase is unavailable.");
    const user = await requireUser();
    if (!product?.id) throw new Error("This product has no ID and cannot be saved.");
    const { error } = await client.from("saved_products").upsert({
      user_id: user.id,
      product_id: String(product.id),
      product,
    }, { onConflict: "user_id,product_id" });
    if (error) throw error;
  }

  async function removeSavedProduct(productId) {
    const client = await ready;
    if (!client) throw initError || new Error("Supabase is unavailable.");
    const user = await requireUser();
    const { error } = await client.from("saved_products")
      .delete()
      .eq("user_id", user.id)
      .eq("product_id", String(productId));
    if (error) throw error;
  }

  async function listSavedProducts() {
    const client = await ready;
    if (!client) throw initError || new Error("Supabase is unavailable.");
    const user = await requireUser();
    const { data, error } = await client.from("saved_products")
      .select("product_id, product, saved_at")
      .eq("user_id", user.id)
      .order("saved_at", { ascending: false });
    if (error) throw error;
    return data;
  }

  function localNextPath() {
    const requested = new URLSearchParams(location.search).get("next") || "/saved";
    return requested.startsWith("/") && !requested.startsWith("//") ? requested : "/saved";
  }

  async function updateNav() {
    const authLink = document.getElementById("auth-link");
    const savedLink = document.getElementById("saved-link");
    if (savedLink) savedLink.hidden = false;
    if (!authLink) return;
    const client = await ready;
    if (!client) {
      authLink.title = initError?.message || "Supabase is unavailable.";
      return;
    }
    try {
      const { data, error } = await client.auth.getSession();
      if (error) throw error;
      if (!data.session) return;
      authLink.textContent = "Sign out";
      authLink.href = "#";
      authLink.addEventListener("click", async event => {
        event.preventDefault();
        const { error } = await client.auth.signOut();
        if (error) {
          authLink.textContent = error.message || "Sign out failed";
          return;
        }
        location.href = "/";
      });
    } catch (error) {
      authLink.textContent = "Account unavailable";
      authLink.title = error.message || "Could not check your account.";
    }
  }

  const api = {
    ready,
    get error() { return initError; },
    getUser,
    saveProduct,
    removeSavedProduct,
    listSavedProducts,
    localNextPath,
  };
  window.CurlAuth = api;
  updateNav();
})();
