import { Capacitor } from "@capacitor/core";
const bar = document.querySelector("progress")!;
async function boot() {
  const ui = await import("./ui");
  bar.value++;
  const assets = await (await import("./art")).fetchCharacters();
  bar.value++;
  await document.fonts.load('700 20px "Alexandria Variable"', "سوق");
  bar.value++;
  ui.start(assets);
  if (
    import.meta.env.PROD &&
    window.isSecureContext &&
    !Capacitor.isNativePlatform()
  )
    navigator.serviceWorker?.register("./sw.js");
}
boot();
