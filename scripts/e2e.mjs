// Shopping-flow checks against a running server. Usage: BASE_URL=http://localhost:3000 node scripts/e2e.mjs
import { chromium } from "playwright-core";
const B = process.env.BASE_URL ?? "http://localhost:3000";
const browser = await chromium.launch({ channel: "chrome" });
let bad = 0;
const ok = (n, c, x = "") => { if (!c) bad++; console.log(c ? "ok  " : "FAIL", n, c ? "" : x); };
async function flow(name, fn, opt = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 850 }, reducedMotion: "reduce", ...opt });
  const p = await ctx.newPage(); p.setDefaultTimeout(12000); p.setDefaultNavigationTimeout(30000);
  p.on("pageerror", (e) => ok(`${name}: no page error`, false, e.message.slice(0, 300)));
  p.on("console", (m) => { if (m.type() === "error" && !/404|422|501/.test(m.text())) ok(`${name}: no console error`, false, m.text().slice(0, 300)); });
  try { await fn(p); } catch (e) { ok(name, false, e.message.slice(0, 500)); }
  await ctx.close();
}
const drawer = (p) => p.getByRole("dialog", { name: "Shopping bag" });
await Promise.all([
  flow("bag and checkout", async (p) => {
    await p.goto(`${B}/shop`);
    await p.locator("article", { hasText: "Fiora Silk Cream" }).getByRole("button", { name: "Add to Bag" }).click();
    await drawer(p).waitFor();
    await drawer(p).getByRole("button", { name: "One more Fiora Silk Cream" }).click();
    ok("subtotal updates", (await drawer(p).innerText()).includes("$136.00"));
    ok("free delivery reached", (await drawer(p).innerText()).includes("on us"));
    await p.reload();
    ok("bag persists", (await p.locator("#bag-icon").getAttribute("aria-label")).includes("2 items"));
    await p.locator("#bag-icon").click(); await drawer(p).waitFor();
    await p.keyboard.press("Escape"); await drawer(p).waitFor({ state: "detached" });
    ok("focus returns to bag icon", await p.evaluate(() => document.activeElement?.id === "bag-icon"));
    await p.goto(`${B}/checkout`);
    const sum = p.getByRole("complementary", { name: "Order summary" });
    await sum.getByLabel("Discount code").locator("visible=true").fill("nope"); await sum.getByRole("button", { name: "Apply" }).click();
    ok("bad code explained", await sum.getByText("don't recognise").isVisible());
    await sum.getByLabel("Discount code").locator("visible=true").fill("bloom10"); await sum.getByRole("button", { name: "Apply" }).click();
    await sum.getByText("$122.40").locator("visible=true").waitFor(); ok("BLOOM10 gives $122.40", true);
    await p.getByRole("button", { name: "Continue to Shipping" }).click();
    ok("empty form blocked", await p.getByText("Enter a first name.").isVisible());
    await p.getByLabel("Email", { exact: true }).fill("test@example.com");
    for (const [l, v] of [["First name", "Test"], ["Last name", "Customer"], ["Address", "1 Garden Street"], ["City", "New York"], ["Postal code", "10001"]]) await p.getByLabel(l, { exact: true }).fill(v);
    await p.getByRole("button", { name: "Continue to Shipping" }).click();
    await p.getByText("Express delivery").click();
    await sum.getByText("$140.40").locator("visible=true").waitFor(); ok("express adds $18", true);
    await p.getByRole("button", { name: "Continue to Payment" }).click();
    await p.getByLabel("Test card number").fill("4111111111111111"); await p.getByRole("button", { name: /Place Order/ }).click();
    ok("non-test card refused", await p.getByText("only accepts the test number").isVisible());
    await p.getByRole("button", { name: "Fill in the test card" }).click();
    ok("card data not persisted", !(await p.evaluate(() => JSON.stringify(localStorage))).includes("4242"));
    await p.getByRole("button", { name: /Place Order/ }).click();
    await p.waitForURL(/confirmation/); await p.getByRole("heading", { name: /Thank you, Test/ }).waitFor(); ok("order confirmed", true);
    ok("total kept on order", await p.getByText("$140.40").isVisible());
    await p.waitForTimeout(600);
    ok("bag emptied", (await p.locator("#bag-icon").getAttribute("aria-label")).includes("0 items"));
    const no = new URL(p.url()).searchParams.get("order");
    await p.goto(`${B}/track-order`); await p.getByLabel("Order number").fill(no); await p.getByLabel("Email used at checkout").fill("test@example.com"); await p.getByRole("button", { name: "Find my order" }).click();
    await p.getByText("Order received").waitFor(); ok("order tracked", true);
    await p.goto(`${B}/account`); await p.getByLabel("Name").fill("Test Customer"); await p.getByLabel("Email").fill("test@example.com"); await p.getByRole("button", { name: "Create profile" }).click();
    await p.getByText(no).waitFor(); ok("order in account", true);
  }),
  flow("browse", async (p) => {
    await p.goto(`${B}/shop`);
    await p.getByRole("button", { name: "Night Care" }).click(); await p.waitForURL(/category=night-care/); await p.waitForTimeout(700);
    ok("filter shows one", (await p.locator("main article").count()) === 1);
    await p.goto(`${B}/shop?sort=low`); ok("sort low first", (await p.locator("main article h2").first().innerText()) === "Rosa Velvet Essence");
    const card = p.locator("article", { hasText: "Luce Radiance Serum" });
    await card.getByRole("button", { name: /Save/ }).click(); await card.hover(); await card.getByRole("button", { name: /Quick View/ }).locator("visible=true").click();
    await p.getByRole("dialog", { name: /Quick view: Luce/ }).waitFor(); ok("quick view opens", true); await p.keyboard.press("Escape");
    await p.goto(`${B}/wishlist`); ok("wishlist persists", await p.locator("main").getByRole("heading", { name: "Luce Radiance Serum" }).isVisible());
    await p.getByRole("button", { name: "Search" }).click(); await p.locator("#site-search").fill("night"); await p.getByText("1 product found").waitFor(); await p.keyboard.press("Enter");
    await p.waitForURL(/search\?q=night/); await p.getByRole("heading", { name: /Results for/ }).waitFor(); ok("search works", await p.locator("main").getByRole("heading", { name: "Notte Recovery Balm" }).isVisible());
    await p.locator("footer select").selectOption("EUR"); ok("currency switches", (await p.locator("main article").first().innerText()).includes("€69.92"));
    await p.goto(`${B}/product/fiora-silk-cream`); await p.getByRole("button", { name: "Buy Now" }).click(); await p.waitForURL(/checkout/); ok("buy now", true);
  }),
  flow("forms", async (p) => {
    await p.goto(`${B}/`);
    await p.getByText("Petal by petal.").waitFor(); ok("reduced motion gets stills", (await p.locator("canvas").count()) === 0 && await p.getByText("Petal by petal.").isVisible());
    await p.getByRole("tab", { name: /Nourish/ }).click(); await p.getByRole("button", { name: "Add Luce to Bag" }).waitFor(); ok("ritual step switches", true);
    await p.getByRole("button", { name: /complete ritual/ }).click(); await drawer(p).waitFor(); ok("complete ritual adds four", (await drawer(p).innerText()).includes("(4)")); await p.keyboard.press("Escape"); await drawer(p).waitFor({ state: "detached" });
    await p.getByRole("button", { name: "Rose", exact: true }).click(); ok("ingredient opens", (await p.getByRole("button", { name: "Rose", exact: true }).getAttribute("aria-expanded")) === "true");
    await p.locator("#news-email").fill("bad"); await p.getByRole("button", { name: "Subscribe" }).click(); ok("newsletter validates", await p.getByText("Enter an email address like").isVisible());
    await p.locator("#news-email").fill("a@example.com"); await p.getByRole("button", { name: "Subscribe" }).click(); await p.getByText("Your address looks good").waitFor(); ok("newsletter success", true);
    await p.goto(`${B}/contact`); await p.getByRole("button", { name: "Send message" }).click(); ok("contact validates", await p.getByText("Enter your name.").isVisible());
  }),
  flow("mobile", async (p) => {
    await p.goto(`${B}/product/rosa-velvet-essence`);
    await p.getByRole("button", { name: "Open menu" }).click(); await p.getByRole("dialog", { name: "Menu" }).getByRole("link", { name: "Shop" }).click(); await p.waitForURL(/\/shop/); await p.getByRole("dialog", { name: "Menu" }).waitFor({ state: "detached" }); ok("mobile menu navigates", true);
    for (const u of ["/", "/shop", "/collections", "/product/notte-recovery-balm", "/our-story", "/ingredients", "/journal", "/journal/how-to-layer-without-hurry", "/search?q=rose", "/wishlist", "/bag", "/checkout", "/account", "/track-order", "/contact", "/faqs", "/shipping-returns", "/privacy", "/terms", "/nope"]) {
      const r = await p.goto(B + u); const over = await p.evaluate(() => document.documentElement.scrollWidth - 360);
      ok(`360px ${u}`, r.status() === (u === "/nope" ? 404 : 200) && over <= 0 && (await p.locator("h1").count()) === 1, `status ${r.status()} overflow ${over} h1 ${await p.locator("h1").count()}`);
    }
  }, { viewport: { width: 360, height: 760 }, isMobile: true, hasTouch: true }),
  (async () => {
    const post = (u, b) => fetch(B + u, { method: "POST", body: JSON.stringify(b) }).then((r) => r.status);
    ok("newsletter API rejects", (await post("/api/newsletter", { email: "x" })) === 422);
    ok("contact API rejects", (await post("/api/contact", {})) === 422);
    if (!process.env.STRIPE_SECRET_KEY) ok("checkout API off without keys", (await post("/api/checkout", {})) === 501);
  })(),
]);
await browser.close();
console.log(bad ? `${bad} failed` : "all passed"); process.exit(bad ? 1 : 0);
