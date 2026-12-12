import { createCanvas, GlobalFonts, loadImage } from '@napi-rs/canvas';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const asset = path => fileURLToPath(new URL('../../PersonalSite/wwwroot/' + path, import.meta.url));
const css = await readFile(asset('css/app.css'), 'utf8');
function color(name) {
    const match = css.match(new RegExp('--' + name + ':\\s*(#[a-f0-9]+)', 'i'));
    if (!match) throw new Error('Missing hex color for --' + name);
    return match[1];
}

// Pin the same weights used on the site so local font installations aren't required.
async function registerFont(name, path) {
    const response = await fetch('https://fonts.gstatic.com/s/' + path);
    if (!response.ok || !GlobalFonts.register(Buffer.from(await response.arrayBuffer()), name)) {
        throw new Error('Cannot load ' + name);
    }
}

await Promise.all([
    registerFont('Manrope', 'manrope/v23/xn7_YHE41ni1AdIRqAuZuw1Bx9mbZk59E-_F.ttf'),
    registerFont('Inter', 'inter/v21/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuI6fMZg.ttf')
]);

const canvas = createCanvas(1200, 630);
const ctx = canvas.getContext('2d');
ctx.fillStyle = color('brand-color');
ctx.fillRect(0, 0, canvas.width, canvas.height);

ctx.fillStyle = 'white';
ctx.font = '800 108px Manrope';
ctx.letterSpacing = '-4px';
ctx.fillText('Marina', 90, 220);
ctx.fillText('Sundström', 90, 331);
ctx.font = '500 38px Inter';
ctx.letterSpacing = '-1px';
ctx.fillText('Software engineer', 95, 417);
ctx.fillStyle = color('site-tint');
ctx.font = '500 30px Inter';
ctx.fillText('sundstrom.dev', 95, 480);

const photo = await loadImage(asset('images/profile.jpeg'));
const size = Math.min(photo.width, photo.height);
const radius = 185;
const x = 913;
const y = canvas.height / 2;
ctx.beginPath();
ctx.arc(x, y, radius + 4, 0, 2 * Math.PI);
ctx.fill();
ctx.beginPath();
ctx.arc(x, y, radius, 0, 2 * Math.PI);
ctx.clip();
ctx.drawImage(photo, (photo.width - size) / 2, (photo.height - size) / 2, size, size,
    x - radius, y - radius, radius * 2, radius * 2);

await writeFile(asset('assets/sundstrom-social.png'), canvas.toBuffer('image/png'));
