// The app's manifest (manifest.webmanifest): what installing it, and the app store package built from it, read
// for the app's name, identity, language, category, orientation, icons and screenshots.
'use strict';

const { test, expect, openApp } = require('./helpers');

// The manifest the page links to, with its address, so relative links in it resolve as the browser resolves them.
async function readManifest(page) {
  return page.evaluate(async () => {
    const url = new URL(document.querySelector('link[rel="manifest"]').href);
    return { url: url.href, manifest: await (await fetch(url)).json() };
  });
}

test('the manifest gives the app a fixed identity, its language and category, and icons of the sizes it says', async ({ page }) => {
  await openApp(page);
  const { url, manifest } = await readManifest(page);
  const startUrl = new URL(manifest.start_url, url).href;

  // The id is the app's identity for installs and the store. It must stay the address apps were installed from before
  // it was set (the start page), or installed copies would count as a different app.
  expect(new URL(manifest.id, startUrl).href).toBe(startUrl);
  expect(manifest.name).toBeTruthy();
  expect(manifest.short_name.length).toBeLessThanOrEqual(12); // fits under a home-screen icon
  expect(manifest.description).toBeTruthy();
  expect(manifest.lang).toBe('en');
  expect(manifest.dir).toBe('ltr');
  expect(manifest.categories).toEqual(expect.arrayContaining(['education', 'kids']));
  expect(manifest.display).toBe('standalone');

  // Every icon is there at the size it claims, with a maskable one for Android's shaped icons
  expect(manifest.icons.some((icon) => icon.purpose === 'maskable')).toBe(true);
  for (const icon of manifest.icons) expect(await imageSize(page, new URL(icon.src, url).href), icon.src).toBe(icon.sizes);
});

test('the app turns both ways, and the manifest shows it with phone and tablet screenshots that are there at their sizes', async ({ page }) => {
  await openApp(page);
  const { url, manifest } = await readManifest(page);

  // The tablet is used both ways round, so the app store package mustn't lock it to one
  expect(manifest.orientation).toBe('any');

  // Install prompts and the app store want at least one of each shape, labeled, with no side more than twice the other
  for (const form of ['narrow', 'wide']) expect(manifest.screenshots.some((shot) => shot.form_factor === form), form).toBe(true);
  for (const shot of manifest.screenshots) {
    expect(shot.label, shot.src).toBeTruthy();
    expect(await imageSize(page, new URL(shot.src, url).href), shot.src).toBe(shot.sizes);
    const [width, height] = shot.sizes.split('x').map(Number);
    expect(shot.form_factor, shot.src).toBe(width > height ? 'wide' : 'narrow');
    expect(Math.max(width, height) / Math.min(width, height), shot.src).toBeLessThanOrEqual(2);
  }
});

// An image's real size, as "widthxheight" like the manifest writes it.
function imageSize(page, src) {
  return page.evaluate(async (address) => {
    const img = new Image();
    img.src = address;
    await img.decode();
    return `${img.naturalWidth}x${img.naturalHeight}`;
  }, src);
}
