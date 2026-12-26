# Signals and Slots

A signal lets one part of a program tell others that something happened. Functions connected to a signal are called slots, and they all run when the signal is emitted. Fern's widgets use signals to report clicks, typed text and changed values.

## Connecting to a widget

```cpp
#include <fern/fern.hpp>
#include <iostream>

using namespace Fern;

int main() {
    Fern::initialize();

    auto nameInput = TextInput(TextInputConfig(100, 100, 300, 36)
        .placeholder("Your name")
        .style(TextInputStyle()
            .backgroundColor(Colors::White)
            .borderColor(Colors::Gray)
            .focusBorderColor(Colors::Primary)
            .textColor(Colors::Black)
            .cursorColor(Colors::Black)));
    auto greeting = Text(Point(100, 160), "Hello", 2, Colors::White);

    // Runs each time the text changes
    nameInput->onTextChanged.connect([greeting](const std::string& name) {
        greeting->setText("Hello " + name);
    });

    nameInput->onEnterPressed.connect([](const std::string& name) {
        std::cout << "Submitted " << name << std::endl;
    });

    Fern::setDrawCallback([] { Draw::fill(Colors::Black); });
    Fern::startRenderLoop();
}
```

[Events](events.md) lists the signals of every widget.

## Writing your own signal

The types in the angle brackets are the values the signal carries. `emit` calls every connected function in the order they were connected.

```cpp
Signal<int> scoreChanged;

scoreChanged.connect([](int score) {
    std::cout << "Score is " << score << std::endl;
});

scoreChanged.connect([](int score) {
    if (score >= 100) std::cout << "You win" << std::endl;
});

scoreChanged.emit(100);
```

A class usually exposes its signals as public members.

```cpp
class Timer {
public:
    Signal<> onFinished;

    explicit Timer(int frames) : framesLeft_(frames) {}

    // Call once per frame
    void update() {
        if (framesLeft_ > 0 && --framesLeft_ == 0) {
            onFinished.emit();
        }
    }

private:
    int framesLeft_;
};
```

## Disconnecting

`connect` returns an id. Pass it to `disconnect` on the same signal to stop receiving it.

```cpp
Signal<int> valueChanged;

auto id = valueChanged.connect([](int value) {
    std::cout << value << std::endl;
});

valueChanged.disconnect(id);
```

Signals do not disconnect on their own. If a slot captures `this` or a reference, disconnect it before that object is destroyed.

```cpp
class ScoreLabel {
public:
    explicit ScoreLabel(Signal<int>& scoreChanged) : scoreChanged_(scoreChanged) {
        id_ = scoreChanged_.connect([this](int score) { score_ = score; });
    }

    ~ScoreLabel() { scoreChanged_.disconnect(id_); }

private:
    Signal<int>& scoreChanged_;
    Signal<int>::ConnectionID id_;
    int score_ = 0;
};
```

## Things to know

- Signals are not thread-safe. Emit and connect from the same thread.
- Do not connect or disconnect a signal from inside one of its own slots.
- Two slots that change each other's widgets can call each other without end. Check that the value is different before setting it.

## See also

- [Events](events.md) for the signals each widget sends
- [Input Handling](input-handling.md) for the mouse and keyboard
