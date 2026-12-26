#include <fern/fern.hpp>
using namespace Fern;

int radius = 40;

int main() {
    Fern::initialize(320, 240);

    auto button = Button(ButtonPresets::Success(90, 176, 140, 44, "Grow"));
    button->onClick.connect([] {
        radius = radius < 70 ? radius + 10 : 10;
    });

    Fern::setDrawCallback([] {
        Draw::fill(Colors::Black);
        Draw::circle(160, 88, radius, Colors::Gold);
    });
    Fern::startRenderLoop();
}
