# Padding Layout

The Padding layout widget adds space around its child widget, creating visual breathing room and improving layout aesthetics.

## Overview

The `PaddingWidget` wraps a single child widget and adds padding on all sides. The child is resized to fill the space that is left.

The `Padding` function makes a widget as large as the window, so use it for the margin around a whole page. To pad a smaller area, such as a card, create a `PaddingWidget` with its own position and size.

## API Reference

### Constructor
```cpp
PaddingWidget(int x, int y, int width, int height, 
              int left, int top, int right, int bottom);
```

### Factory Functions
```cpp
// Apply equal padding to all sides
std::shared_ptr<PaddingWidget> Padding(std::shared_ptr<Widget> child, int all, bool addToManager = false);

// Apply different padding to each side
std::shared_ptr<PaddingWidget> Padding(std::shared_ptr<Widget> child, 
                                     int left, int top, int right, int bottom, bool addToManager = false);
```

### Methods
```cpp
void add(std::shared_ptr<Widget> child);  // Add child widget (replaces any existing child)
```

## Parameters

- **child**: The widget to wrap with padding
- **all**: Padding value applied to all sides (left, top, right, bottom)
- **left**: Left padding in pixels
- **top**: Top padding in pixels
- **right**: Right padding in pixels
- **bottom**: Bottom padding in pixels
- **addToManager**: Whether to automatically add to the widget manager

## Basic Usage

### Equal Padding
```cpp
#include <fern/fern.hpp>

using namespace Fern;

int main() {
    Fern::initialize();

    // A text widget with 20px of padding on every side
    auto text = Text(Point(0, 0), "Hello, World!", 2, Colors::White, false);
    Padding(text, 20, true);

    Fern::setDrawCallback([] { Draw::fill(Colors::Black); });
    Fern::startRenderLoop();
}
```

### Different Padding Per Side
```cpp
#include <fern/fern.hpp>

using namespace Fern;

int main() {
    Fern::initialize();

    auto button = Button(ButtonConfig(0, 0, 120, 40, "Click Me"), false);

    // 10px left, 20px top, 10px right, 5px bottom.
    // The button grows to fill the rest of the window.
    Padding(button, 10, 20, 10, 5, true);

    Fern::setDrawCallback([] { Draw::fill(Colors::Black); });
    Fern::startRenderLoop();
}
```

## Common Use Cases

### 1. Cards
```cpp
// A 320x110 card with 15px of padding inside
auto card = std::make_shared<PaddingWidget>(50, 50, 320, 110, 15, 15, 15, 15);

card->add(Column({
    Text(Point(0, 0), "Card Title", 3, Colors::White, false),
    SizedBox(0, 12),
    Text(Point(0, 0), "Card content goes here", 1, Colors::LightGray, false)
}, false, MainAxisAlignment::Start, CrossAxisAlignment::Start));

addWidget(card);
```

### 2. Forms
```cpp
// A form with a 20px margin around it
auto form = Column({
    TextInput(TextInputConfig(0, 0, 260, 36).placeholder("Your name"), false),
    SizedBox(0, 10),
    TextInput(TextInputConfig(0, 0, 260, 36).placeholder("Your email"), false)
}, false, MainAxisAlignment::Start, CrossAxisAlignment::Start);

Padding(form, 20, true);
```

## Layout Behavior

### Size Calculation
- `Padding` uses the size of the window, and `PaddingWidget` uses the size you give it
- The widget reserves space for the padding values
- Child widget gets the remaining space: `(width - left - right) × (height - top - bottom)`

### Positioning
- Child widget is positioned at `(x + left, y + top)`
- Padding effectively creates an inner content area

## Best Practices

### 1. Consistent Spacing
```cpp
// Use consistent padding values throughout your app
const int STANDARD_PADDING = 16;
const int SMALL_PADDING = 8;
const int LARGE_PADDING = 24;

auto page = Padding(content, STANDARD_PADDING, true);
```

### 2. Responsive Padding
```cpp
// Adjust padding based on screen size
int screenWidth = getWidth();
int padding = screenWidth > 800 ? 20 : 10;

auto responsivePadding = Padding(content, padding, true);
```

## Visual Examples

### Simple Padding
```
┌─────────────────────────────────┐
│        (padding: 20px)          │
│   ┌─────────────────────────┐   │
│   │                         │   │
│   │    Child Widget         │   │
│   │                         │   │
│   └─────────────────────────┘   │
│                                 │
└─────────────────────────────────┘
```

### Asymmetric Padding
```
┌─────────────────────────────────┐
│         (top: 20px)             │
│ (left:  ┌─────────────────┐  (right: │
│  10px)  │                 │   15px)  │
│         │  Child Widget   │          │
│         │                 │          │
│         └─────────────────┘          │
│           (bottom: 5px)              │
└─────────────────────────────────────┘
```

## Tips

1. **Use meaningful padding values**: Standard values like 8, 16, 24, 32 create visual harmony
2. **Consider content hierarchy**: Use more padding for important content
3. **Test on different screen sizes**: Ensure padding scales appropriately
4. **Combine with other layouts**: Padding works well with Column, Row, and Center layouts
5. **Don't over-pad**: Too much padding can waste screen space, especially on mobile

## Related Widgets

- [`SpacingWidget`](spacing.md) - For adding fixed-size spacing between widgets
- [`Column`](column.md) - For vertical layouts that can benefit from padded elements
- [`Row`](row.md) - For horizontal layouts with padded elements
- [`Center`](center.md) - For centering padded content

## Performance Notes

- Padding widgets are lightweight and have minimal performance impact
- Child widgets are positioned once when the layout is arranged
- Redrawing only occurs when the child widget changes
