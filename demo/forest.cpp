// The forest at the top of fernkit.in. Fern draws all of it, one pixel at a time.
#include <fern/fern.hpp>
#include <algorithm>
#include <chrono>
#include <cmath>
#include <cstdlib>
#include <cstring>
#include <vector>
#include "sprites.hpp"   // The FernKit logos
using namespace Fern;

const uint32_t Page = 0xFF140F0C;   // The page below the scene has this colour too.
const uint32_t Soil = 0xFF492719;
const uint32_t Clay = 0xFF6B3A25;
const uint32_t Earth = 0xFF935535;
const uint32_t Cream = 0xFFF4EBDD;
const float Pi = 3.14159265f;

// Darkest to lightest, for the fronds at the back, in the middle and at the front.
const uint32_t Greens[3][4] = {
    { 0xFF17332A, 0xFF1C4031, 0xFF235039, 0xFF2B6043 },
    { 0xFF1E4631, 0xFF2A6340, 0xFF397E4B, 0xFF57994F },
    { 0xFF255238, 0xFF387A48, 0xFF5BA04F, 0xFF9CCB5E },
};

struct Frond { float lean, length, droop, delay; int layer; };
const Frond Fronds[] = {
    { -48, 0.92f, -0.90f, 0.50f, 0 }, { 50, 0.90f, 0.90f, 0.55f, 0 }, { -19, 1.06f, -0.55f, 0.35f, 0 },
    { 25, 1.02f, 0.60f, 0.40f, 0 }, { -62, 0.74f, -0.95f, 0.45f, 1 }, { 63, 0.72f, 0.95f, 0.40f, 1 },
    { -33, 0.90f, -0.90f, 0.25f, 1 }, { 38, 0.86f, 0.95f, 0.20f, 1 }, { -4, 1.00f, -0.40f, 0.10f, 1 },
    { 14, 0.74f, 0.70f, 0.00f, 2 }, { -46, 0.56f, -1.00f, 0.15f, 2 }, { 49, 0.50f, 1.05f, 0.10f, 2 },
};

int W, H, ground;          // Size of the scene, and the y position of the grass.
int fernX, fireX, gleebX, orbX, orbY;
float fernSize;
bool still = false;        // Set for people who ask for less motion.
float now = 0, sown = 0;   // Seconds since the start, and when the fern last began to grow.
float gust = 0, hop = -9;
int lastMouseX = -1;
std::vector<uint32_t> backdrop;
std::shared_ptr<SliderWidget> wind;
std::shared_ptr<ButtonWidget> regrow;
std::shared_ptr<TextWidget> windLabel;

float clamp01(float v) { return std::min(1.0f, std::max(0.0f, v)); }
float ease(float v) { v = clamp01(v); return v * v * (3 - 2 * v); }

/** A repeatable random number from 0 to 1. */
float noise(int n) {
    uint32_t v = n * 374761393u + 668265263u;
    v = (v ^ (v >> 13)) * 1274126177u;
    return ((v ^ (v >> 16)) & 0xFFFF) / 65535.0f;
}

void dot(int x, int y, uint32_t color) {
    if (x >= 0 && x < W && y >= 0 && y < H) globalCanvas->setPixel(x, y, color);
}

/** Rounds a colour to a few steps, using a dot pattern in place of smooth blending. */
uint32_t dither(int x, int y, float r, float g, float b) {
    static const int bayer[4][4] = { { 0, 8, 2, 10 }, { 12, 4, 14, 6 }, { 3, 11, 1, 9 }, { 15, 7, 13, 5 } };
    float push = (bayer[y & 3][x & 3] + 0.5f) / 16;
    auto step = [&](float v) { return std::min(255, int(v / 14 + push) * 14); };
    return 0xFF000000 | step(r) << 16 | step(g) << 8 | step(b);
}

void sprite(const Sprite& s, int x, int y, float sway = 0) {
    for (int row = 0; row < s.height; row++) {
        int shift = std::lround(sway * std::sin(now * 9 + row * 0.45f) * (1 - float(row) / s.height));
        for (int col = 0; col < s.width; col++) {
            char c = s.rows[row][col];
            if (c != '.') dot(x + col + shift, y + row, s.colors[c - 'a']);
        }
    }
}

void drawBackdrop() {
    backdrop.assign(W * H, Page);
    auto put = [](int x, int y, uint32_t c) { if (x >= 0 && x < W && y >= 0 && y < H) backdrop[y * W + x] = c; };

    for (int y = 0; y < ground; y++) {
        for (int x = 0; x < W; x++) {
            float t = float(y) / ground, dx = x - orbX, dy = y - orbY;
            float glow = std::max(0.0f, 1 - std::sqrt(dx * dx + dy * dy) / (H * 0.62f));
            glow *= glow;
            put(x, y, dither(x, y, 9 + 12 * t + 88 * glow, 15 + 34 * t * t + 44 * glow, 22 + 24 * t + 112 * glow));
        }
    }

    // Two rows of trees, the nearer one darker.
    for (int layer = 0; layer < 2; layer++) {
        int gap = layer ? 17 : 11;
        for (int i = -1; i * gap < W + gap; i++) {
            int x = i * gap + noise(i + layer * 500) * gap;
            int tall = (layer ? 26 : 44) + noise(i + layer * 900 + 77) * (layer ? 30 : 34);
            for (int r = 0; r < tall; r++) {
                int half = (r % 7) * 0.45f + r * 0.17f;
                for (int c = -half; c <= half; c++) put(x + c, ground - tall + r, layer ? 0xFF0B1716 : 0xFF11272A);
            }
        }
    }

    // Soil in blocky layers, like the terra logo.
    for (int x = 0; x < W; x++) {
        int a = 6 + int(noise(x / 9 + 40) * 3) * 2, b = 18 + int(noise(x / 13 + 90) * 4) * 3, c1 = H - ground - 16 + int(noise(x / 7 + 5) * 3) * 3;
        for (int y = ground; y < H; y++) {
            int d = y - ground;
            uint32_t c = d < 2 ? 0xFF397E4B : d < 4 ? 0xFF1E4631 : d < a ? Earth : d < b ? Clay : d < c1 ? Soil : d < c1 + 5 ? 0xFF2C1911 : Page;
            if (d >= 5 && d < c1 && noise(x / 2 * 7919 + y / 2 * 104729) > 0.985f) c = d < a ? 0xFFD79B57 : d < b ? Earth : Clay;
            put(x, y, c);
        }
        if (noise(x + 3000) > 0.6f) for (int k = 0; k < 1 + noise(x + 7) * 4; k++) put(x, ground - 1 - k, k > 1 ? 0xFF57994F : 0xFF397E4B);
    }
}

/** One leaf, thick at the stem and thin at the tip, with a lighter upper edge. */
void leaflet(float x, float y, float angle, float side, float length, const uint32_t* green, bool lit) {
    for (int i = 0; i < length; i++) {
        float t = i / length, thick = std::min(1.0f, length / 12) * (1 - t) * 1.7f;
        x += std::cos(angle);
        y += std::sin(angle);
        angle -= side * 0.014f;
        for (int k = -std::lround(thick); k <= std::lround(thick); k++) {
            int py = std::lround(y + std::cos(angle) * k);
            if (py >= ground) continue;
            bool top = (std::cos(angle) >= 0 ? k : -k) < 0;
            dot(std::lround(x - std::sin(angle) * k), py, green[k == 0 && t > 0.7f ? 2 : top ? (lit ? 3 : 2) : 1]);
        }
    }
}

/** Walks along the stem and turns a little at each step. The part still growing stays curled up. */
void frond(const Frond& f, int index) {
    float grown = still ? 1 : ease((now - sown - f.delay * 1.6f) / 3.2f);
    if (grown <= 0) return;
    const uint32_t* green = Greens[f.layer];
    float length = f.length * fernSize, angle = (f.lean - 90) * Pi / 180, side = f.lean < 0 ? -1 : 1;
    float strength = wind->getValue() / 100;
    float breeze = std::sin(now * (0.9f + strength) + index * 1.7f) * (0.05f + strength * 0.30f) + strength * 0.22f + gust;
    float x = fernX + side * 2, y = ground + 1;
    static std::vector<Point> stem;
    stem.clear();

    for (int i = 0; i < length * grown; i++) {
        float t = i / length;
        float young = (1 - grown) * clamp01((t - grown + 0.45f) / 0.45f);
        angle += (f.droop * (0.4f + t) + breeze * t * 2) / length + side * young * young * 0.5f;
        x += std::cos(angle);
        y += std::sin(angle);
        stem.push_back(Point(std::lround(x), std::lround(y)));
        if (i % 6 != 0 || t < 0.12f) continue;
        float open = clamp01((grown - t) * 3 + (grown >= 1)) * (1 - young);
        float reach = length * 0.27f * std::min(1.0f, (t - 0.06f) * 5) * std::pow(1 - t, 0.75f) * open;
        for (int s = -1; s <= 1; s += 2) {
            float out = angle + s * (1.22f - 0.35f * t);
            leaflet(x, y, out, s, reach, green, std::sin(out) < 0.15f);
        }
    }
    for (size_t i = 0; i < stem.size(); i++) {
        if (stem[i].y >= ground) continue;
        dot(stem[i].x, stem[i].y, green[i < length * 0.6f ? 0 : 1]);
        if (i < length * 0.4f) dot(stem[i].x + 1, stem[i].y, green[1]);
    }
}

void drawFire() {
    float flicker = 0.85f + 0.15f * std::sin(now * 11) * std::sin(now * 7.3f);
    int reach = 62, cy = ground - 14;
    for (int y = std::max(0, cy - reach); y < std::min(H, ground + 6); y++) {
        for (int x = std::max(0, fireX - reach); x < std::min(W, fireX + reach); x++) {
            float dx = x - fireX, dy = y - cy, glow = 1 - std::sqrt(dx * dx + dy * dy) / reach;
            if (glow <= 0) continue;
            glow *= glow * flicker;
            uint32_t c = globalCanvas->getPixel(x, y);
            dot(x, y, dither(x, y, (c >> 16 & 255) + 150 * glow, (c >> 8 & 255) + 74 * glow, (c & 255) + 14 * glow));
        }
    }
    Draw::rect(fireX - 14, ground - 2, 28, 4, Soil);
    Draw::rect(fireX - 11, ground - 4, 24, 3, Clay);
    sprite(Flare, fireX - Flare.width / 2, ground - Flare.height - 1, still ? 0 : 1.8f);
    for (int i = 0; i < 9; i++) {
        float life = std::fmod(now * (0.35f + noise(i) * 0.3f) + noise(i + 60), 1.0f);
        int x = fireX + (noise(i + 20) - 0.5f) * 22 + std::sin(now * 2 + i) * 5 * life;
        dot(x, ground - 30 - life * 60, life < 0.5f ? 0xFFFEC70F : life < 0.8f ? 0xFFFD7700 : 0xFF7A3A12);
    }
}

void drawGleeb() {
    float air = clamp01((now - hop) / 0.55f);
    int lift = std::lround(std::sin(air * Pi) * 20), breathe = still ? 0 : std::lround(0.5f + 0.5f * std::sin(now * 2.2f));
    int x = gleebX - Gleeb.width / 2, y = ground - Gleeb.height + 2 - lift + breathe;
    bool blink = !still && std::fmod(now, 4.6f) < 0.13f;

    Draw::rect(x + 16, y + 7, 10, 14, blink ? Gleeb.colors[2] : Cream);
    if (!blink) {
        InputState input = Input::getState();
        float dx = input.mouseX - (x + 21), dy = input.mouseY - (y + 14), far = std::sqrt(dx * dx + dy * dy) + 1;
        if (input.mouseX < 0) dx = dy = 0;
        Draw::rect(x + 19 + std::lround(dx / far * 2), y + 11 + std::lround(dy / far * 3), 4, 5, 0xFF2F2838);
    }
    sprite(Gleeb, x, y);
}

void draw() {
    static auto start = std::chrono::steady_clock::now();
    if (!still) now = std::chrono::duration<float>(std::chrono::steady_clock::now() - start).count();

    InputState input = Input::getState();
    if (lastMouseX >= 0 && input.mouseX >= 0) gust += (input.mouseX - lastMouseX) * 0.004f;
    gust = still ? 0 : std::max(-0.6f, std::min(0.6f, gust * 0.94f));
    lastMouseX = input.mouseX;
    if (input.mouseClicked && std::abs(input.mouseX - gleebX) < 20 && input.mouseY > ground - 42 && input.mouseY < ground) hop = now;

    std::memcpy(globalCanvas->getBuffer(), backdrop.data(), backdrop.size() * sizeof(uint32_t));

    for (int i = 0; i < W * ground / 1100; i++) {
        int x = noise(i * 3) * W, y = noise(i * 3 + 1) * ground * 0.7f;
        if (std::sin(now * (0.5f + noise(i)) + i) > -0.4f) dot(x, y, noise(i + 11) > 0.8f ? 0xFF8FB0A8 : 0xFF35524F);
    }

    int bob = still ? 0 : std::lround(std::sin(now * 0.8f) * 2);
    sprite(Conduit, orbX - 15, orbY - 15 + bob);
    const int sparks[][2] = { { -24, -14 }, { 25, 2 }, { -23, 13 }, { 22, -13 }, { 21, 12 } };
    for (int i = 0; i < 5; i++) {
        if (std::sin(now * 1.7f + i * 2.1f) < -0.5f) continue;
        int x = orbX + sparks[i][0], y = orbY + sparks[i][1] + bob, arm = i < 3 ? 2 : 0;
        for (int k = -arm; k <= arm; k++) { dot(x + k, y, 0xFFF2B554); dot(x, y + k, 0xFFF2B554); }
    }

    int count = sizeof(Fronds) / sizeof(Fronds[0]);
    for (int i = 0; i < count; i++) frond(Fronds[i], i);
    drawFire();
    drawGleeb();

    for (int i = 0; i < 16; i++) {
        float a = now * (0.13f + noise(i) * 0.12f) + i * 2.4f;
        int x = fernX + std::sin(a) * W * 0.24f + std::sin(a * 2.7f) * 14;
        int y = ground - 24 - noise(i + 30) * fernSize * 0.8f + std::cos(a * 1.9f) * 12;
        float shine = std::sin(now * 1.4f + i * 1.9f);
        if (shine < 0) continue;
        dot(x, y, 0xFFFFE28A);
        if (shine > 0.6f) for (int k = -1; k <= 1; k += 2) { dot(x + k, y, 0xFF8A7A3A); dot(x, y + k, 0xFF8A7A3A); }
    }

    // The controls sit in the soil on a plain panel.
    int left = windLabel->getX() - 9, top = regrow->getY() - 5, width = regrow->getX() + regrow->getWidth() + 5 - left;
    Draw::roundedRect(left - 1, top - 1, width + 2, 30, 3, Earth);
    Draw::roundedRect(left, top, width, 28, 3, Page);
}

void arrange(int width, int height) {
    W = width;
    H = height;
    bool narrow = W < 300;
    ground = H - (narrow ? 58 : 60);
    fernSize = narrow ? std::min(W * 0.66f, H * 0.42f) : std::min(W * 0.33f, ground * 0.80f);
    fernX = W * (narrow ? 0.50f : 0.715f);
    fireX = W * (narrow ? 0.87f : 0.915f);
    gleebX = narrow ? W * 0.13f : std::max(W * 0.535f, 205.0f);   // Clear of the text on the page.
    orbX = W * (narrow ? 0.85f : 0.90f);
    orbY = narrow ? 54 : ground * 0.24f;

    int panel = 176, left = (narrow ? W / 2 : fernX) - panel / 2 + 4, top = ground + 16;
    windLabel->setPosition(left, top + 5);
    wind->setPosition(left + 40, top + 3);
    regrow->setPosition(left + 110, top);
    drawBackdrop();
}

int main(int argc, char** argv) {
    int width = argc > 1 ? std::atoi(argv[1]) : 480, height = argc > 2 ? std::atoi(argv[2]) : 270;
    still = argc > 3 && !std::strcmp(argv[3], "still");
    Fern::initialize(width, height);

    windLabel = Text(Point(0, 0), "Wind", 1, Cream);
    wind = Slider(SliderConfig(0, 0, 56, 12).range(0, 100).initialValue(30).style(SliderStyle()
        .trackColor(Clay).fillColor(0xFF5BA04F).thumbColor(Cream).thumbHoverColor(Cream).thumbRadius(5).showValue(false)), true);
    regrow = Button(ButtonConfig(0, 0, 60, 18, "Regrow").style(ButtonStyle()
        .normalColor(0xFF5BA04F).hoverColor(0xFF9CCB5E).pressColor(Cream).textColor(Page).textScale(1).borderRadius(2)));
    regrow->onClick.connect([] { sown = now; });

    arrange(width, height);
    Fern::setWindowResizeCallback(arrange);
    Fern::setDrawCallback(draw);
    Fern::startRenderLoop();
}
