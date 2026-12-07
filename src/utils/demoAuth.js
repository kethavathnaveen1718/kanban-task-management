const ACCOUNTS_KEY = "taskflow_demo_accounts";
const COOKIE_NAME = "taskflow_session";

export const DEMO_USER = {
  id: "demo-user",
  name: "Demo User",
  email: "demo@taskflow.com",
  role: "Admin",
};

export function getAccounts() {
  try {
    return JSON.parse(
      localStorage.getItem(ACCOUNTS_KEY) || "[]"
    );
  } catch {
    return [];
  }
}

async function hashPassword(password) {
  const data = new TextEncoder().encode(password);
  const hash = await crypto.subtle.digest("SHA-256", data);

  return Array.from(new Uint8Array(hash))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export async function registerAccount(name, email, password) {
  email = email.trim().toLowerCase();

  const accounts = getAccounts();

  if (
    email === DEMO_USER.email ||
    accounts.some((account) => account.email === email)
  ) {
    throw new Error("Email already registered.");
  }

  const account = {
    id: crypto.randomUUID(),
    name: name.trim(),
    email,
    passwordHash: await hashPassword(password),
    role: "Member",
  };

  localStorage.setItem(
    ACCOUNTS_KEY,
    JSON.stringify([...accounts, account])
  );
}

export async function authenticate(email, password) {
  email = email.trim().toLowerCase();

  if (
    email === DEMO_USER.email &&
    password === "Demo123"
  ) {
    return DEMO_USER;
  }

  const passwordHash = await hashPassword(password);

  const account = getAccounts().find(
    (item) =>
      item.email === email &&
      item.passwordHash === passwordHash
  );

  if (!account) {
    throw new Error("Invalid email or password.");
  }

  const { passwordHash: _ignored, ...user } = account;

  return user;
}

export function clearSession() {
  document.cookie =
    COOKIE_NAME + "=; Path=/; Max-Age=0; SameSite=Lax";

  localStorage.removeItem(COOKIE_NAME);
  sessionStorage.removeItem(COOKIE_NAME);
}

export function saveSession(user, rememberMe) {
  clearSession();

  if (!user) return;

  const value = encodeURIComponent(
    JSON.stringify({
      userId: user.id,
      rememberMe,
    })
  );

  const duration = rememberMe
    ? "; Max-Age=604800"
    : "";

  const secure =
    window.location.protocol === "https:"
      ? "; Secure"
      : "";

  document.cookie =
    COOKIE_NAME +
    "=" +
    value +
    "; Path=/; SameSite=Lax" +
    duration +
    secure;
}

export function loadSession() {
  try {
    const cookie = document.cookie
      .split("; ")
      .find((item) =>
        item.startsWith(COOKIE_NAME + "=")
      );

    if (!cookie) return null;

    const session = JSON.parse(
      decodeURIComponent(
        cookie.slice(COOKIE_NAME.length + 1)
      )
    );

    if (session.userId === DEMO_USER.id) {
      return {
        user: DEMO_USER,
        rememberMe: session.rememberMe,
      };
    }

    const account = getAccounts().find(
      (item) => item.id === session.userId
    );

    if (!account) return null;

    const { passwordHash: _passwordHash, ...user } = account;

    return {
      user,
      rememberMe: session.rememberMe,
    };
  } catch {
    return null;
  }
}
