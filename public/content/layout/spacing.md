# Spacing Layout

The Spacing layout widget creates fixed-size empty space in your layout. It's useful for adding precise spacing between widgets or creating visual separators.

## Overview

The `SpacingWidget` (accessible via the `SizedBox` function) creates an invisible widget with specified dimensions. It's commonly used to add consistent spacing between elements in Column and Row layouts.

## API Reference

### Constructor
```cpp
SpacingWidget(int width, int height);
```

### Factory Function
```cpp
std::shared_ptr<SpacingWidget> SizedBox(int width, int height, bool addToManager = false);
```

### Methods
```cpp
void render() override;                         // Does nothing (invisible widget)
bool handleInput(const InputState& input) override; // Returns false (no interaction)
```

## Parameters

- **width**: Width of the spacing in pixels
- **height**: Height of the spacing in pixels  
- **addToManager**: Whether to automatically add to the widget manager

## Basic Usage

### Fixed Spacing Between Widgets
```cpp
#include <fern/fern.hpp>

using namespace Fern;

int main() {
    Fern::initialize();

    // 20px of vertical space between two lines of text
    Column({
        Text(Point(0, 0), "First Widget", 2, Colors::White, false),
        SizedBox(0, 20),
        Text(Point(0, 0), "Second Widget", 2, Colors::White, false)
    }, true);

    Fern::setDrawCallback([] { Draw::fill(Colors::Black); });
    Fern::startRenderLoop();
}
```

### Horizontal Spacing
```cpp
#include <fern/fern.hpp>

using namespace Fern;

int main() {
    Fern::initialize();

    // 30px of horizontal space between two buttons
    Row({
        Button(ButtonConfig(0, 0, 150, 40, "Button 1"), false),
        SizedBox(30, 0),
        Button(ButtonConfig(0, 0, 150, 40, "Button 2"), false)
    }, true);

    Fern::setDrawCallback([] { Draw::fill(Colors::Black); });
    Fern::startRenderLoop();
}
```

## Common Use Cases

### 1. Menu Item Spacing
```cpp
auto menuItems = Column({
    Button(ButtonConfig(0, 0, 180, 35, "New File"), false),
    SizedBox(0, 5),
    Button(ButtonConfig(0, 0, 200, 35, "Open File"), false),
    SizedBox(0, 5),
    Button(ButtonConfig(0, 0, 200, 35, "Save File"), false),
    SizedBox(0, 10),  // Larger space for separator
    Button(ButtonConfig(0, 0, 150, 35, "Exit"), false)
}, true);
```

### 2. Form Field Spacing
```cpp
auto loginForm = Column({
    Text(Point(0, 0), "Username:", 2, Colors::White, false),
    SizedBox(0, 5),
    TextInput(TextInputConfig(0, 0, 200, 30).placeholder("Enter username"), false),
    SizedBox(0, 15),
    Text(Point(0, 0), "Password:", 2, Colors::White, false),
    SizedBox(0, 5),
    TextInput(TextInputConfig(0, 0, 200, 30).placeholder("Enter password"), false),
    SizedBox(0, 20),
    Button(ButtonConfig(0, 0, 120, 35, "Login"), false)
}, true);
```

### 3. Button Group Spacing
```cpp
auto buttonGroup = Row({
    Button(ButtonConfig(0, 0, 100, 35, "Save"), false),
    SizedBox(10, 0),
    Button(ButtonConfig(0, 0, 140, 35, "Cancel"), false),
    SizedBox(10, 0),
    Button(ButtonConfig(0, 0, 100, 35, "Help"), false)
}, true);
```

### 4. Toolbars
```cpp
// A fixed gap between the title and a button
auto toolbar = Row({
    Text(Point(0, 0), "App Title", 2, Colors::White, false),
    SizedBox(200, 0),
    Button(ButtonConfig(0, 0, 180, 35, "Settings"), false)
}, true);
```

## Layout Behavior

### Size Behavior
- SpacingWidget has fixed dimensions specified in constructor
- Does not resize based on content or parent constraints
- Takes up space in layout calculations but renders nothing

### Positioning
- Positioned like any other widget in the layout
- Contributes to the overall size of parent layouts
- Can be positioned independently when not in a layout

## Best Practices

### 1. Consistent Spacing Values
```cpp
// Define standard spacing constants
const int SMALL_SPACING = 5;
const int MEDIUM_SPACING = 10;
const int LARGE_SPACING = 20;

auto form = Column({
    widget1,
    SizedBox(0, MEDIUM_SPACING),
    widget2,
    SizedBox(0, LARGE_SPACING),
    widget3
});
```

### 2. Responsive Spacing
```cpp
// Adjust spacing based on screen size
int screenWidth = getWidth();
int spacing = screenWidth > 800 ? 20 : 10;

auto layout = Row({
    leftWidget,
    SizedBox(spacing, 0),
    rightWidget
});
```

### 3. Semantic Spacing
```cpp
// Use meaningful spacing for different contexts
const int BUTTON_SPACING = 8;
const int SECTION_SPACING = 24;
const int PARAGRAPH_SPACING = 16;

auto ui = Column({
    titleText,
    SizedBox(0, SECTION_SPACING),
    contentText,
    SizedBox(0, PARAGRAPH_SPACING),
    buttonRow
});
```

### 4. Combining with Other Layouts
```cpp
// Use spacing within nested layouts
auto cardContent = Column({
    Text(Point(0, 0), "Card Title", 2, Colors::White, false),
    SizedBox(0, 10),
    Text(Point(0, 0), "Card description", 1, Colors::White, false),
    SizedBox(0, 15),
    Row({
        Button(ButtonConfig(0, 0, 60, 35, "OK"), false),
        SizedBox(10, 0),
        Button(ButtonConfig(0, 0, 140, 35, "Cancel"), false)
    })
});
```

## Visual Examples

### Vertical Spacing
```
┌─────────────────┐
│   Widget 1      │
└─────────────────┘
        
        ↑ 20px spacing
        ↓
        
┌─────────────────┐
│   Widget 2      │
└─────────────────┘
```

### Horizontal Spacing
```
┌─────────┐    ┌─────────┐
│Widget 1 │    │Widget 2 │
└─────────┘    └─────────┘
           ↑30px↓
```

### Mixed Spacing
```
┌─────────────────┐
│   Title         │
└─────────────────┘
        
        ↑ 15px
        ↓
        
┌─────────────────┐
│   Content       │
└─────────────────┘
        
        ↑ 25px
        ↓
        
┌─────────┐    ┌─────────┐
│Button 1 │    │Button 2 │
└─────────┘    └─────────┘
           ↑10px↓
```

## Advanced Usage

### Dynamic Spacing
```cpp
// Adjust spacing based on content
int contentHeight = getContentHeight();
int spacing = contentHeight > 500 ? 30 : 15;

auto layout = Column({
    header,
    SizedBox(0, spacing),
    content,
    SizedBox(0, spacing),
    footer
});
```

### Conditional Spacing
```cpp
// Add spacing only when needed
std::vector<std::shared_ptr<Widget>> items;
items.push_back(firstWidget);

if (needsSpacing) {
    items.push_back(SizedBox(0, 10));
}

items.push_back(secondWidget);
auto layout = Column(items);
```

## Tips

1. **Use consistent spacing values**: Create a spacing scale (4px, 8px, 16px, 24px, 32px)
2. **Consider visual hierarchy**: Use larger spacing to separate different sections
3. **Test on different screen sizes**: Ensure spacing looks good on various displays
4. **Don't overuse**: Too much spacing can make layouts feel disconnected
5. **Combine with padding**: Use SizedBox for spacing between widgets, Padding for space around widgets

## Related Widgets

- [`Padding`](padding.md) - For adding space around widgets
- [`Column`](column.md) - For vertical layouts that benefit from spacing
- [`Row`](row.md) - For horizontal layouts with spacing between elements
- [`Expanded`](expanded.md) - For flexible space that expands to fill available area

## Performance Notes

- SpacingWidget is extremely lightweight
- No rendering or input handling overhead
- Minimal memory footprint
- Safe to use many instances in complex layouts
