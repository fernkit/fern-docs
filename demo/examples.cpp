// The live examples in the documentation. Each function is a complete program.
// The site shows its code with "void name()" changed to "int main()".
#include <fern/fern.hpp>
#include <functional>
#include <map>
using namespace Fern;

void text() {
    Fern::initialize(320, 130);

    Text(Point(24, 20), "Small", 1, Colors::LightGray);
    Text(Point(24, 42), "Medium", 2, Colors::White);
    Text(Point(24, 76), "Large", 4, Colors::Gold);

    Fern::setDrawCallback([] { Draw::fill(Colors::Black); });
    Fern::startRenderLoop();
}

void button() {
    Fern::initialize(320, 100);

    auto button = Button(ButtonPresets::Success(80, 28, 160, 44, "Click me"));
    int clicks = 0;
    button->onClick.connect([=]() mutable {
        clicks++;
        button->setLabel("Clicks " + std::to_string(clicks));
    });

    Fern::setDrawCallback([] { Draw::fill(Colors::Black); });
    Fern::startRenderLoop();
}

void textInput() {
    Fern::initialize(320, 120);

    auto greeting = Text(Point(40, 78), "Hello", 2, Colors::White);
    auto name = TextInput(TextInputConfig(40, 24, 240, 36)
        .placeholder("Your name")
        .maxLength(9)
        .style(TextInputStyle()
            .backgroundColor(Colors::White)
            .textColor(Colors::Black)
            .padding(10)));
    name->onTextChanged.connect([=](const std::string& value) {
        greeting->setText("Hello " + value);
    });

    Fern::setDrawCallback([] { Draw::fill(Colors::Black); });
    Fern::startRenderLoop();
}

void slider() {
    Fern::initialize(320, 110);

    auto label = Text(Point(40, 66), "Volume 50", 2, Colors::White);
    auto slider = Slider(SliderConfig(40, 28, 240, 20)
        .range(0, 100)
        .initialValue(50)
        .style(SliderStyle().showValue(false)), true);
    slider->onValueChanged.connect([=](float value) {
        label->setText("Volume " + std::to_string(int(value)));
    });

    Fern::setDrawCallback([] { Draw::fill(Colors::Black); });
    Fern::startRenderLoop();
}

void dropdown() {
    Fern::initialize(320, 190);

    auto circle = Circle(30, Point(220, 20), Colors::Coral);
    auto menu = Dropdown(DropdownConfig(30, 24, 150, 36)
        .addItem("Coral")
        .addItem("Gold")
        .addItem("Lime")
        .selectedIndex(0), true);
    menu->onSelectionChanged.connect([=](int index) {
        const uint32_t colors[] = {Colors::Coral, Colors::Gold, Colors::Lime};
        circle->setColor(colors[index]);
    });

    Fern::setDrawCallback([] { Draw::fill(Colors::Black); });
    Fern::startRenderLoop();
}

void radioButton() {
    Fern::initialize(320, 130);

    auto circle = Circle(15, Point(225, 50), Colors::Gold);
    auto style = RadioButtonStyle().textColor(Colors::White).selectedColor(Colors::Success);
    auto small = RadioButton(RadioButtonConfig(30, 24, "Small", "size").selected(true).style(style), true);
    auto medium = RadioButton(RadioButtonConfig(30, 57, "Medium", "size").style(style), true);
    auto large = RadioButton(RadioButtonConfig(30, 90, "Large", "size").style(style), true);

    // Only one button in a group can be selected
    auto sizes = RadioGroup();
    sizes->addButton(small);
    sizes->addButton(medium);
    sizes->addButton(large);

    auto resize = [=](int radius) {
        circle->setRadius(radius);
        circle->setPosition(Point(240 - radius, 65 - radius));
    };
    small->onSelected.connect([=] { resize(15); });
    medium->onSelected.connect([=] { resize(30); });
    large->onSelected.connect([=] { resize(45); });

    Fern::setDrawCallback([] { Draw::fill(Colors::Black); });
    Fern::startRenderLoop();
}

void progressBar() {
    Fern::initialize(320, 130);

    auto bar = ProgressBar(ProgressBarConfig(40, 24, 240, 24)
        .range(0, 100)
        .value(30)
        .style(ProgressBarStyle().showPercentage(false)), true);
    auto button = Button(ButtonPresets::Primary(40, 66, 240, 40, "Add ten"));
    button->onClick.connect([=] { bar->setValue(bar->getValue() + 10); });
    bar->onComplete.connect([=] { button->setLabel("Done"); });

    Fern::setDrawCallback([] { Draw::fill(Colors::Black); });
    Fern::startRenderLoop();
}

void circularIndicator() {
    Fern::initialize(320, 130);

    auto ring = CircularIndicator(CircularIndicatorConfig(30, 20, 45)
        .range(0, 100)
        .value(60)
        .style(CircularIndicatorStyle().showPercentage(false)), true);
    auto slider = Slider(SliderConfig(150, 55, 140, 20)
        .range(0, 100)
        .initialValue(60)
        .style(SliderStyle().showValue(false)), true);
    slider->onValueChanged.connect([=](float value) { ring->setValue(value); });

    Fern::setDrawCallback([] { Draw::fill(Colors::Black); });
    Fern::startRenderLoop();
}

void circle() {
    Fern::initialize(320, 120);

    auto circle = Circle(20, Point(140, 40), Colors::Gold);
    circle->onHover.connect([=](bool hovered) {
        circle->setColor(hovered ? Colors::Orange : Colors::Gold);
    });
    circle->onClick.connect([=] {
        int radius = circle->getRadius() < 50 ? circle->getRadius() + 10 : 20;
        circle->setRadius(radius);
        circle->setPosition(Point(160 - radius, 60 - radius));   // Keeps the center in place
    });

    Fern::setDrawCallback([] { Draw::fill(Colors::Black); });
    Fern::startRenderLoop();
}

void line() {
    Fern::initialize(320, 130);

    for (int i = 0; i <= 12; i++) {
        uint32_t color = i % 2 ? Colors::Gold : Colors::SkyBlue;
        Line(Point(40 + i * 20, 20), Point(280 - i * 20, 110), 1, color);
    }

    Fern::setDrawCallback([] { Draw::fill(Colors::Black); });
    Fern::startRenderLoop();
}

void row() {
    Fern::initialize(320, 150);

    auto row = std::make_shared<RowWidget>(20, 20, 280, 50);
    row->add(Container(Colors::Coral, 0, 0, 50, 50));
    row->add(Container(Colors::Gold, 0, 0, 50, 50));
    row->add(Container(Colors::SkyBlue, 0, 0, 50, 50));
    addWidget(row);

    // Each click tries the next way to share out the free space
    const std::vector<std::pair<std::string, MainAxisAlignment>> options = {
        {"Start", MainAxisAlignment::Start},
        {"Center", MainAxisAlignment::Center},
        {"End", MainAxisAlignment::End},
        {"SpaceBetween", MainAxisAlignment::SpaceBetween},
        {"SpaceEvenly", MainAxisAlignment::SpaceEvenly},
    };
    size_t current = 0;
    auto button = Button(ButtonPresets::Primary(40, 90, 240, 40, "Start"));
    button->onClick.connect([=]() mutable {
        current = (current + 1) % options.size();
        button->setLabel(options[current].first);
        row->setMainAxisAlignment(options[current].second);
    });

    Fern::setDrawCallback([] { Draw::fill(Colors::Black); });
    Fern::startRenderLoop();
}

void column() {
    Fern::initialize(320, 200);

    // The same three boxes, with the free space shared out in four ways
    const std::vector<std::pair<std::string, MainAxisAlignment>> options = {
        {"Start", MainAxisAlignment::Start},
        {"Center", MainAxisAlignment::Center},
        {"End", MainAxisAlignment::End},
        {"Between", MainAxisAlignment::SpaceBetween},
    };
    int x = 20;
    for (const auto& [name, alignment] : options) {
        auto column = std::make_shared<ColumnWidget>(x, 15, 60, 150, alignment);
        column->add(Container(Colors::Coral, 0, 0, 60, 30));
        column->add(Container(Colors::Gold, 0, 0, 60, 30));
        column->add(Container(Colors::SkyBlue, 0, 0, 60, 30));
        addWidget(column);
        Text(Point(x, 178), name, 1, Colors::White);
        x += 74;
    }

    Fern::setDrawCallback([] { Draw::fill(Colors::Black); });
    Fern::startRenderLoop();
}

void center() {
    Fern::initialize(320, 130);

    Container(Colors::Charcoal, 40, 15, 240, 100, nullptr, true);

    auto center = std::make_shared<CenterWidget>(40, 15, 240, 100);
    center->add(Container(Colors::Gold, 0, 0, 100, 40));
    addWidget(center);

    Fern::setDrawCallback([] { Draw::fill(Colors::Black); });
    Fern::startRenderLoop();
}

void expanded() {
    Fern::initialize(320, 100);

    // The middle box gets twice the width of the others
    auto row = std::make_shared<RowWidget>(20, 20, 280, 60);
    row->add(Expanded(Container(Colors::Coral, 0, 0, 0, 60), 1));
    row->add(Expanded(Container(Colors::Gold, 0, 0, 0, 60), 2));
    row->add(Expanded(Container(Colors::SkyBlue, 0, 0, 0, 60), 1));
    addWidget(row);

    Fern::setDrawCallback([] { Draw::fill(Colors::Black); });
    Fern::startRenderLoop();
}

void padding() {
    Fern::initialize(320, 130);

    Container(Colors::Charcoal, 40, 15, 240, 100, nullptr, true);

    // Left, top, right, bottom
    auto padding = std::make_shared<PaddingWidget>(40, 15, 240, 100, 60, 10, 20, 10);
    padding->add(Container(Colors::Gold, 0, 0, 0, 0));
    addWidget(padding);

    Fern::setDrawCallback([] { Draw::fill(Colors::Black); });
    Fern::startRenderLoop();
}

void spacing() {
    Fern::initialize(320, 90);

    auto row = std::make_shared<RowWidget>(20, 20, 280, 50);
    row->add(Container(Colors::Coral, 0, 0, 50, 50));
    row->add(SizedBox(10, 0));
    row->add(Container(Colors::Gold, 0, 0, 50, 50));
    row->add(SizedBox(60, 0));
    row->add(Container(Colors::SkyBlue, 0, 0, 50, 50));
    addWidget(row);

    Fern::setDrawCallback([] { Draw::fill(Colors::Black); });
    Fern::startRenderLoop();
}

void layout() {
    Fern::initialize(320, 200);

    // A side bar and a page, sharing the width one to three
    auto body = std::make_shared<RowWidget>(0, 0, 280, 120);
    body->add(Expanded(Container(Colors::Gold, 0, 0, 0, 120), 1));
    body->add(SizedBox(10, 0));
    body->add(Expanded(Container(Colors::SkyBlue, 0, 0, 0, 120), 3));

    // A header above them
    auto page = std::make_shared<ColumnWidget>(20, 20, 280, 160,
        MainAxisAlignment::Start, CrossAxisAlignment::Start);
    page->add(Container(Colors::Coral, 0, 0, 280, 30));
    page->add(SizedBox(0, 10));
    page->add(body);
    addWidget(page);

    Fern::setDrawCallback([] { Draw::fill(Colors::Black); });
    Fern::startRenderLoop();
}

void primitives() {
    Fern::initialize(320, 130);

    Fern::setDrawCallback([] {
        Draw::fill(Colors::Black);
        Draw::rect(20, 35, 60, 60, Colors::Coral);
        Draw::circle(125, 65, 30, Colors::Gold);
        Draw::roundedRect(170, 35, 60, 60, 12, Colors::SkyBlue);
        Draw::line(250, 95, 300, 35, 4, Colors::Lime);
    });
    Fern::startRenderLoop();
}

void colors() {
    Fern::initialize(320, 150);

    static auto name = Text(Point(20, 120), "Point at a color", 1, Colors::White);

    Fern::setDrawCallback([] {
        static const std::vector<std::pair<std::string, uint32_t>> colors = {
            {"Crimson", Colors::Crimson}, {"Coral", Colors::Coral}, {"Orange", Colors::Orange},
            {"Gold", Colors::Gold}, {"Lime", Colors::Lime}, {"Forest", Colors::Forest},
            {"Teal", Colors::Teal}, {"Turquoise", Colors::Turquoise}, {"SkyBlue", Colors::SkyBlue},
            {"Primary", Colors::Primary}, {"Violet", Colors::Violet}, {"HotPink", Colors::HotPink},
        };
        const InputState& input = Input::getState();

        Draw::fill(Colors::Black);
        for (int i = 0; i < int(colors.size()); i++) {
            int x = 20 + i % 6 * 48, y = 20 + i / 6 * 48;
            Draw::rect(x, y, 40, 40, colors[i].second);
            if (input.mouseX >= x && input.mouseX < x + 40 && input.mouseY >= y && input.mouseY < y + 40)
                name->setText("Colors::" + colors[i].first);
        }
    });
    Fern::startRenderLoop();
}

void fonts() {
    Fern::initialize(320, 150);

    Fern::setDrawCallback([] {
        Draw::fill(Colors::Black);
        DrawText::drawText("Scale 1", 20, 16, 1, Colors::LightGray);
        DrawText::drawText("Scale 2", 20, 34, 2, Colors::SkyBlue);
        DrawText::drawText("Scale 3", 20, 62, 3, Colors::Gold);
        DrawText::drawText("Scale 4", 20, 100, 4, Colors::Coral);
    });
    Fern::startRenderLoop();
}

void canvas() {
    Fern::initialize(320, 160);

    Fern::setDrawCallback([] {
        // Red grows to the right and green grows downwards
        for (int y = 0; y < Fern::getHeight(); y++) {
            for (int x = 0; x < Fern::getWidth(); x++) {
                uint32_t red = x * 255 / Fern::getWidth();
                uint32_t green = y * 255 / Fern::getHeight();
                globalCanvas->setPixel(x, y, 0xFF000060 | red << 16 | green << 8);
            }
        }
    });
    Fern::startRenderLoop();
}

void mouse() {
    Fern::initialize(320, 160);

    static auto place = Text(Point(12, 12), "Move the mouse here", 1, Colors::White);

    Fern::setDrawCallback([] {
        const InputState& input = Input::getState();
        Draw::fill(Colors::Black);
        if (input.mouseX <= 0) return;

        Draw::circle(input.mouseX, input.mouseY, input.mouseDown ? 30 : 15, Colors::Gold);
        place->setText("x " + std::to_string(input.mouseX) + "  y " + std::to_string(input.mouseY));
    });
    Fern::startRenderLoop();
}

void signals() {
    Fern::initialize(320, 130);

    static Signal<uint32_t> colorPicked;

    // Two parts of the program listen to the same signal
    auto circle = Circle(25, Point(60, 15), Colors::White);
    auto word = Text(Point(195, 32), "Hello", 2, Colors::White);
    colorPicked.connect([=](uint32_t color) { circle->setColor(color); });
    colorPicked.connect([=](uint32_t color) { word->setColor(color); });

    auto coral = Button(ButtonConfig(20, 80, 130, 36, "Coral"));
    auto gold = Button(ButtonConfig(170, 80, 130, 36, "Gold"));
    coral->onClick.connect([] { colorPicked.emit(Colors::Coral); });
    gold->onClick.connect([] { colorPicked.emit(Colors::Gold); });

    Fern::setDrawCallback([] { Draw::fill(Colors::Black); });
    Fern::startRenderLoop();
}

int main(int argc, char** argv) {
    // The documentation page that shows each example
    const std::map<std::string, std::function<void()>> examples = {
        {"widgets/text", text},
        {"widgets/button", button},
        {"widgets/text-input", textInput},
        {"widgets/slider", slider},
        {"widgets/dropdown", dropdown},
        {"widgets/radio-button", radioButton},
        {"widgets/progress-bar", progressBar},
        {"widgets/circular-indicator", circularIndicator},
        {"widgets/circle", circle},
        {"widgets/line", line},
        {"layout/overview", layout},
        {"layout/row", row},
        {"layout/column", column},
        {"layout/center", center},
        {"layout/expanded", expanded},
        {"layout/padding", padding},
        {"layout/spacing", spacing},
        {"graphics/primitives", primitives},
        {"graphics/colors", colors},
        {"graphics/fonts", fonts},
        {"core/canvas-system", canvas},
        {"input/input-handling", mouse},
        {"input/signals", signals},
    };
    auto example = examples.find(argc > 1 ? argv[1] : "");
    if (example != examples.end()) example->second();
}
