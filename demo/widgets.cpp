// The eight widgets on the landing page. They are connected to each other with signals.
#include <fern/fern.hpp>
#include <emscripten.h>
#include <chrono>
#include <cmath>
#include <cstdlib>
#include <cstring>
using namespace Fern;

const uint32_t Panel = 0xFF1D1612;
const uint32_t Dark = 0xFF140F0C;
const uint32_t Clay = 0xFF6B3A25;
const uint32_t Leaf = 0xFF5BA04F;
const uint32_t Lime = 0xFF9CCB5E;
const uint32_t Cream = 0xFFF4EBDD;

std::shared_ptr<TextWidget> text;
std::shared_ptr<TextInputWidget> input;
std::shared_ptr<ButtonWidget> button;
std::shared_ptr<DropdownWidget> dropdown;
std::shared_ptr<SliderWidget> slider;
std::shared_ptr<ProgressBarWidget> bar;
std::shared_ptr<CircularIndicatorWidget> ring;
std::shared_ptr<RadioButtonWidget> automatic, manual;
int clicks = 0;
float cellWidth = 0;

/** Puts a widget in the middle of a cell. There are four columns, or two when the page is tall. */
template <typename Widget>
void center(const Widget& widget, int cell, int width, int height, int down = 0) {
    int columns = Fern::getHeight() < 250 ? 4 : 2;
    cellWidth = float(Fern::getWidth()) / columns;
    widget->setPosition(std::lround(cellWidth * (cell % columns + 0.5f)) - width / 2, cell / columns * 86 + 34 - height / 2 + down);
}

void arrange(int = 0, int = 0) {
    center(text, 0, text->getText().length() * 16, 16);
    center(input, 1, input->getWidth(), 22);
    center(button, 2, button->getWidth(), 24);
    center(dropdown, 3, dropdown->getWidth(), 22);
    center(slider, 4, slider->getWidth(), 14);
    center(bar, 5, bar->getWidth(), 12);
    center(ring, 6, 44, 44);
    center(automatic, 7, 64, 10, -10);
    center(manual, 7, 64, 10, 10);
}

void say(const std::string& words) {
    text->setText(words);
    arrange();
}

void draw() {
    static auto start = std::chrono::steady_clock::now();
    float seconds = std::chrono::duration<float>(std::chrono::steady_clock::now() - start).count();
    if (automatic->isSelected()) slider->setValue(50 - 45 * std::cos(seconds * 0.8f + 0.9f));
    Draw::fill(Panel);
}

int main(int argc, char** argv) {
    int width = argc > 1 ? std::atoi(argv[1]) : 480, height = argc > 2 ? std::atoi(argv[2]) : 172;
    bool still = argc > 3 && !std::strcmp(argv[3], "still");
    Fern::initialize(width, height);
    int wide = std::min(100, width / (height < 250 ? 4 : 2) - 12);

    text = Text(Point(0, 0), "Fern", 2, Cream);

    input = TextInput(TextInputConfig(0, 0, wide, 22).maxLength(wide / 14)
        .style(TextInputStyle().backgroundColor(Dark).borderColor(Clay).focusBorderColor(Leaf)
            .textColor(Cream).cursorColor(Lime).padding(7).fontSize(1)));
    input->setText("Fern");
    input->onTextChanged.connect(say);

    button = Button(ButtonConfig(0, 0, wide, 24, "Click me")
        .style(ButtonStyle().normalColor(Leaf).hoverColor(Lime).pressColor(Cream).textColor(Dark).textScale(1).borderRadius(2)));
    button->onClick.connect([] { button->setLabel("Clicks " + std::to_string(++clicks)); });

    slider = Slider(SliderConfig(0, 0, wide, 14).range(0, 100).initialValue(40)
        .style(SliderStyle().trackColor(Clay).fillColor(Leaf).thumbColor(Cream).thumbHoverColor(Cream)
            .thumbRadius(5).showValue(false)), true);
    slider->onValueChanged.connect([](float value) { bar->setValue(value); ring->setValue(value); });
    slider->onDragging.connect([](bool dragging) { if (dragging) manual->setSelected(true); });

    bar = ProgressBar(ProgressBarConfig(0, 0, wide, 12).range(0, 100).value(40)
        .style(ProgressBarStyle().backgroundColor(Clay).fillColor(Leaf).borderWidth(0).showPercentage(false)), true);

    ring = CircularIndicator(CircularIndicatorConfig(0, 0, 22).range(0, 100).value(40)
        .style(CircularIndicatorStyle().backgroundColor(Clay).fillColor(Leaf).borderWidth(0)
            .thickness(8).showPercentage(false)), true);

    auto radio = RadioButtonStyle().borderColor(Clay).selectedColor(Lime).textColor(Cream)
        .borderWidth(1).radius(6).spacing(6).fontSize(1);
    automatic = RadioButton(RadioButtonConfig(0, 0, "Auto", "move").selected(!still).style(radio), true);
    manual = RadioButton(RadioButtonConfig(0, 0, "Manual", "move").selected(still).style(radio), true);
    automatic->resize(66, 12);   // Makes the words clickable too, not only the circles.
    manual->resize(66, 12);
    automatic->onSelected.connect([] { manual->setSelected(false); });
    manual->onSelected.connect([] { automatic->setSelected(false); });

    // Added last, so its open list is drawn over the other widgets and gets clicks first.
    dropdown = Dropdown(DropdownConfig(0, 0, wide, 22).addItem("Fern").addItem("Moss").addItem("Leaf").selectedIndex(0)
        .style(DropdownStyle().backgroundColor(Dark).borderColor(Clay).hoverColor(Clay).textColor(Cream)
            .dropdownBackgroundColor(Dark).borderWidth(1).padding(7).fontSize(1)), true);
    dropdown->onItemSelected.connect([](const DropdownItem& item) { say(item.text); });
    dropdown->onOpenStateChanged.connect([](bool open) { EM_ASM({ if (window.onListOpen) onListOpen($0); }, open); });

    arrange();
    Fern::setWindowResizeCallback(arrange);
    Fern::setDrawCallback(draw);
    Fern::startRenderLoop();
}
