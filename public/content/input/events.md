# Events

Fern does not have a separate event system. There are two ways to respond to the user. Widgets send signals, and your code can read the input state once per frame.

## Widget signals

Connect a function to a widget's signal and it runs each time the signal is sent.

```cpp
#include <fern/fern.hpp>
#include <iostream>

using namespace Fern;

int main() {
    Fern::initialize();

    auto button = Button(ButtonConfig(100, 100, 200, 50, "Click Me"));

    button->onClick.connect([]() {
        std::cout << "Clicked" << std::endl;
    });

    button->onHover.connect([](bool hovering) {
        std::cout << (hovering ? "Mouse entered" : "Mouse left") << std::endl;
    });

    Fern::setDrawCallback([] { Draw::fill(Colors::Black); });
    Fern::startRenderLoop();
}
```

These are the signals each widget sends.

| Widget | Signals |
| --- | --- |
| Button | `onClick`, `onHover(bool)`, `onPress(bool)` |
| Circle | `onClick`, `onHover(bool)` |
| Text input | `onTextChanged(string)`, `onEnterPressed(string)`, `onFocusChanged(bool)` |
| Slider | `onValueChanged(float)`, `onDragging(bool)` |
| Dropdown | `onSelectionChanged(int)`, `onItemSelected(DropdownItem)`, `onOpenStateChanged(bool)` |
| Radio button | `onSelected`, `onSelectionChanged(bool)` |
| Radio button group | `onSelectionChanged(shared_ptr<RadioButtonWidget>)` |
| Progress bar | `onValueChanged(float)`, `onComplete` |
| Circular indicator | `onValueChanged(float)`, `onComplete` |

[Signals and Slots](signals.md) explains how to connect, disconnect and write your own.

## Input state

Read `Input::getState()` in the draw callback for anything that does not belong to a widget, such as keyboard shortcuts.

```cpp
Fern::setDrawCallback([]() {
    Draw::fill(Colors::Black);

    const InputState& input = Input::getState();

    if (input.mouseClicked) {
        std::cout << "Clicked at " << input.mouseX << ", " << input.mouseY << std::endl;
    }

    if (input.isKeyJustPressed(KeyCode::Escape)) {
        std::cout << "Escape pressed" << std::endl;
    }
});
```

`mouseClicked`, `keyPressed`, `keyReleased` and `hasTextInput` are true for one frame only. [Input Handling](input-handling.md) covers the rest of the state.

## Which widget gets the input

Fern asks the widgets for input in reverse order, so the last one added goes first. A widget that returns `true` from `handleInput` stops the widgets below it from seeing that input.

```cpp
class ClickArea : public Widget {
public:
    Signal<> onClick;

    ClickArea(int x, int y, int width, int height) {
        setPosition(x, y);
        resize(width, height);
    }

    void render() override {
        Draw::rect(x_, y_, width_, height_, Colors::Primary);
    }

    bool handleInput(const InputState& input) override {
        bool inside = input.mouseX >= x_ && input.mouseX < x_ + width_ &&
                      input.mouseY >= y_ && input.mouseY < y_ + height_;

        if (inside && input.mouseClicked) {
            onClick.emit();
            return true;   // Handled, so widgets below do not see it
        }
        return false;
    }
};
```

## Window size

`setWindowResizeCallback` runs a function when the window changes size.

```cpp
Fern::setWindowResizeCallback([](int width, int height) {
    std::cout << width << " x " << height << std::endl;
});
```

## See also

- [Input Handling](input-handling.md) for the mouse and keyboard
- [Signals and Slots](signals.md) for connecting functions to widgets
- [Button](../widgets/button.md) for an example of a widget with signals
