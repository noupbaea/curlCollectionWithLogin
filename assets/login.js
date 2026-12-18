const form = document.getElementById("auth-form");
const title = document.getElementById("form-title");
const submitButton = document.getElementById("submit-button");
const modeButton = document.getElementById("mode-button");
const password = document.getElementById("password");
const message = document.getElementById("message");
let creatingAccount = false;

modeButton.addEventListener("click", () => {
  creatingAccount = !creatingAccount;
  title.textContent = creatingAccount ? "Create an account" : "Sign in";
  submitButton.textContent = creatingAccount ? "Create account" : "Sign in";
  modeButton.textContent = creatingAccount ? "Already have an account? Sign in" : "Create an account";
  password.autocomplete = creatingAccount ? "new-password" : "current-password";
  message.textContent = "";
});

form.addEventListener("submit", async event => {
  event.preventDefault();
  submitButton.disabled = true;
  message.textContent = "";
  try {
    const client = await CurlAuth.ready;
    if (!client) throw CurlAuth.error || new Error("Supabase is unavailable.");
    const email = document.getElementById("email").value.trim();
    const passwordValue = password.value;
    const result = creatingAccount
      ? await client.auth.signUp({
        email,
        password: passwordValue,
        options: { emailRedirectTo: new URL(CurlAuth.localNextPath(), location.origin).href },
      })
      : await client.auth.signInWithPassword({ email, password: passwordValue });
    if (result.error) throw result.error;
    if (creatingAccount && !result.data.session) {
      message.textContent = "Check your email to confirm your account, then sign in.";
      return;
    }
    location.href = CurlAuth.localNextPath();
  } catch (error) {
    message.textContent = error.message || "Authentication failed. Please try again.";
  } finally {
    submitButton.disabled = false;
  }
});
