# API Reference

The functions and classes of Fern 0.1.0, taken from its header files. Each part links to the page that explains it with examples. Everything is in the `Fern` namespace and comes with `#include <fern/fern.hpp>`.

## The app

A program calls `initialize` once, creates its widgets and then calls `startRenderLoop`, which does not return. The draw callback runs on every frame, before the widgets are drawn.

```cpp
void Fern::initialize(uint32_t* pixelBuffer, int width, int height);
void Fern::initialize();
void Fern::initialize(int width, int height);
int Fern::getWidth();
int Fern::getHeight();
Point Fern::getCanvasSize();
void Fern::startRenderLoop();
void Fern::setDrawCallback(std::function<void()> callback);
void Fern::setWindowResizeCallback(std::function<void(int, int)> callback);
```

`initialize()` without a size opens an 800 by 600 window on Linux and fills the page on the web.

## Widgets

Every widget has a function that creates it. The last argument, `addToManager`, says whether Fern should draw it on its own. It is `true` unless you say otherwise for text, buttons, text inputs, circles and lines, and `false` for the other widgets. Pass `false` for a widget that goes inside a layout.

### All widgets

```cpp
void setPosition(int x, int y);
void resize(int width, int height);
int getX() const;
int getY() const;
int getWidth() const;
int getHeight() const;

void addWidget(std::shared_ptr<Widget> widget);
void removeWidget(std::shared_ptr<Widget> widget);
```

To write your own, inherit from `Widget` and implement `render()` and `handleInput(const InputState& input)`. See [Widget System](core/widget-system.md).

### Text

Draws a line of text. See [Text](widgets/text.md).

```cpp
std::shared_ptr<TextWidget> Text(const TextConfig& config, bool addToManager = true);
std::shared_ptr<TextWidget> Text(Point position, const std::string& text, int size, uint32_t color,
    bool addToManager = true, FontType fontType = FontType::Bitmap);

// Settings, chained after TextConfig(...)
TextConfig(int x, int y, const std::string& text)
    .style(const TextStyle& s)
    .text(const std::string& t)
    .position(int x, int y)

// Looks, chained after TextStyle()
    .color(uint32_t c)
    .backgroundColor(uint32_t c)
    .fontSize(int size)
    .padding(int p)
    .alignment(int a)
    .shadow(bool enabled, uint32_t shadowColor = 0xFF000000, int offset = 1)
    .useBitmapFont()
    .useTTFFont(const std::string& fontName = "")

// Methods
void setText(const std::string& text);
void setSize(int size);
void setColor(uint32_t color);
void setFontType(FontType type);
void setConfig(const TextConfig& config);
const std::string& getText() const;
int getSize() const;
uint32_t getColor() const;
FontType getFontType() const;
const TextConfig& getConfig() const;
```

### Button

A rectangle with a label that can be clicked. See [Button](widgets/button.md).

```cpp
std::shared_ptr<ButtonWidget> Button(const ButtonConfig& config, bool addToManager = true);

// Settings, chained after ButtonConfig(...)
ButtonConfig(int x, int y, int width, int height, const std::string& label)
    .style(const ButtonStyle& s)
    .label(const std::string& text)
    .position(int x, int y)
    .size(int width, int height)

// Looks, chained after ButtonStyle()
    .normalColor(uint32_t color)
    .hoverColor(uint32_t color)
    .pressColor(uint32_t color)
    .textColor(uint32_t color)
    .textScale(int scale)
    .borderRadius(int radius)
    .border(int width, uint32_t color)

// Methods
void setConfig(const ButtonConfig& config);
void setLabel(const std::string& label);
const ButtonConfig& getConfig() const;
void autoSizeToContent(int padding = 16);
static int calculateTextWidth(const std::string& text, int textScale);
static int calculateTextHeight(int textScale);

// Signals
Signal<> onClick;
Signal<bool> onHover;
Signal<bool> onPress;
```

`ButtonPresets` has ready configurations named `Primary`, `Secondary`, `Success`, `Danger`, `Warning`, `Info`, `Light`, `Dark`. Each takes `(x, y, width, height, label)`.

### Text Input

A text field with one line. See [Text Input](widgets/text-input.md).

```cpp
std::shared_ptr<TextInputWidget> TextInput(const TextInputConfig& config, bool addToManager = true);

// Settings, chained after TextInputConfig(...)
TextInputConfig(int x, int y, int width, int height)
    .placeholder(const std::string& text)
    .maxLength(size_t length)
    .style(const TextInputStyle& s)

// Looks, chained after TextInputStyle()
    .backgroundColor(uint32_t color)
    .borderColor(uint32_t color)
    .focusBorderColor(uint32_t color)
    .textColor(uint32_t color)
    .cursorColor(uint32_t color)
    .borderWidth(int width)
    .padding(int pad)
    .fontSize(int size)
    .useBitmapFont()
    .useTTFFont(const std::string& fontName = "")

// Methods
void setText(const std::string& text);
const std::string& getText() const;
void clear();
void setFocus(bool focused);
bool isFocused() const;
void setPlaceholder(const std::string& placeholder);
const std::string& getPlaceholder() const;

// Signals
Signal<const std::string&> onTextChanged;
Signal<const std::string&> onEnterPressed;
Signal<bool> onFocusChanged;
```

### Slider

Picks a number from a range. See [Slider](widgets/slider.md).

```cpp
std::shared_ptr<SliderWidget> Slider(const SliderConfig& config, bool addToManager = false);

// Settings, chained after SliderConfig(...)
SliderConfig(int x, int y, int width = 200, int height = 20)
    .range(float minValue, float maxValue)
    .initialValue(float value)
    .style(const SliderStyle& s)

// Looks, chained after SliderStyle()
    .trackColor(uint32_t color)
    .fillColor(uint32_t color)
    .thumbColor(uint32_t color)
    .thumbHoverColor(uint32_t color)
    .thumbRadius(int radius)
    .showValue(bool show)
    .textColor(uint32_t color)
    .textScale(int scale)

// Methods
void setValue(float value);
float getValue() const;
void setRange(float minValue, float maxValue);

// Signals
Signal<float> onValueChanged;   // Emitted when value changes
Signal<bool> onDragging;   // Emitted when drag state changes
```

### Dropdown

Picks one item from a list that opens. See [Dropdown](widgets/dropdown.md).

```cpp
std::shared_ptr<DropdownWidget> Dropdown(const DropdownConfig& config, bool addToManager = false);

// Settings, chained after DropdownConfig(...)
DropdownConfig(int x, int y, int width = 200, int height = 35)
    .placeholder(const std::string& text)
    .items(const std::vector<DropdownItem>& items)
    .addItem(const std::string& text, const std::string& value = "")
    .selectedIndex(int index)
    .style(const DropdownStyle& s)

// Looks, chained after DropdownStyle()
    .backgroundColor(uint32_t color)
    .borderColor(uint32_t color)
    .selectedColor(uint32_t color)
    .textColor(uint32_t color)
    .hoverColor(uint32_t color)
    .dropdownBackgroundColor(uint32_t color)
    .borderWidth(int width)
    .padding(int pad)
    .maxVisibleItems(int count)
    .fontSize(int size)
    .useBitmapFont()
    .useTTFFont(const std::string& fontName = "")

// Methods
void setSelectedIndex(int index);
int getSelectedIndex() const;
const DropdownItem* getSelectedItem() const;
void addItem(const std::string& text, const std::string& value = "");
void clearItems();
void setItems(const std::vector<DropdownItem>& items);
const std::vector<DropdownItem>& getItems() const;
void open();
void close();
bool isOpen() const;

// Signals
Signal<int> onSelectionChanged;   // Emitted when selection changes (index)
Signal<const DropdownItem&> onItemSelected;   // Emitted when item is selected
Signal<bool> onOpenStateChanged;   // Emitted when dropdown opens/closes
```

### Radio Button

Picks one of a few options. See [Radio Button](widgets/radio-button.md).

```cpp
std::shared_ptr<RadioButtonWidget> RadioButton(const RadioButtonConfig& config, bool addToManager = false);

// Settings, chained after RadioButtonConfig(...)
RadioButtonConfig(int x, int y, const std::string& text, const std::string& groupName)
    .text(const std::string& t)
    .selected(bool sel)
    .style(const RadioButtonStyle& s)

// Looks, chained after RadioButtonStyle()
    .backgroundColor(uint32_t color)
    .borderColor(uint32_t color)
    .selectedColor(uint32_t color)
    .textColor(uint32_t color)
    .hoverColor(uint32_t color)
    .borderWidth(int width)
    .radius(int r)
    .spacing(int space)
    .fontSize(int size)
    .useBitmapFont()
    .useTTFFont(const std::string& fontName = "")

// Methods
void setSelected(bool selected);
bool isSelected() const;
void setText(const std::string& text);
const std::string& getText() const;
const std::string& getGroupName() const;
void setGroup(std::shared_ptr<RadioButtonGroup> group);

// Signals
Signal<bool> onSelectionChanged;   // Emitted when selection changes
Signal<> onSelected;   // Emitted when this button is selected

// A group, in which only one button can be selected
std::shared_ptr<RadioButtonGroup> RadioGroup();
void addButton(std::shared_ptr<RadioButtonWidget> button);
void selectButton(std::shared_ptr<RadioButtonWidget> button);
std::shared_ptr<RadioButtonWidget> getSelected() const;
const std::vector<std::shared_ptr<RadioButtonWidget>>& getButtons() const;
Signal<std::shared_ptr<RadioButtonWidget>> onSelectionChanged;
```

### Progress Bar

A bar that fills up. See [Progress Bar](widgets/progress-bar.md).

```cpp
std::shared_ptr<ProgressBarWidget> ProgressBar(const ProgressBarConfig& config, bool addToManager = false);

// Settings, chained after ProgressBarConfig(...)
ProgressBarConfig(int x, int y, int width = 300, int height = 25)
    .range(float minValue, float maxValue)
    .value(float value)
    .style(const ProgressBarStyle& s)

// Looks, chained after ProgressBarStyle()
    .backgroundColor(uint32_t color)
    .fillColor(uint32_t color)
    .borderColor(uint32_t color)
    .textColor(uint32_t color)
    .borderWidth(int width)
    .showPercentage(bool show)
    .fontSize(int size)
    .useBitmapFont()
    .useTTFFont(const std::string& fontName = "")

// Methods
void setValue(float value);
float getValue() const;
void setRange(float minValue, float maxValue);
float getPercentage() const;

// Signals
Signal<float> onValueChanged;   // Emitted when value changes
Signal<> onComplete;   // Emitted when reaches 100%
```

### Circular Indicator

A ring that fills up. See [Circular Indicator](widgets/circular-indicator.md).

```cpp
std::shared_ptr<CircularIndicatorWidget> CircularIndicator(const CircularIndicatorConfig& config, bool addToManager = false);

// Settings, chained after CircularIndicatorConfig(...)
CircularIndicatorConfig(int x, int y, int radius = 50)
    .range(float minValue, float maxValue)
    .value(float value)
    .radius(int r)
    .style(const CircularIndicatorStyle& s)

// Looks, chained after CircularIndicatorStyle()
    .backgroundColor(uint32_t color)
    .fillColor(uint32_t color)
    .borderColor(uint32_t color)
    .textColor(uint32_t color)
    .borderWidth(int width)
    .thickness(int thick)
    .showPercentage(bool show)
    .fontSize(int size)
    .clockwise(bool cw)
    .startAngle(float angle)
    .useBitmapFont()
    .useTTFFont(const std::string& fontName = "")

// Methods
void setValue(float value);
float getValue() const;
void setRange(float minValue, float maxValue);
float getPercentage() const;

// Signals
Signal<float> onValueChanged;   // Emitted when value changes
Signal<> onComplete;   // Emitted when reaches 100%
```

### Circle

A filled circle. The position is the top left corner of the square around it. See [Circle](widgets/circle.md).

```cpp
std::shared_ptr<CircleWidget> Circle(int radius, Point position, uint32_t color, bool addToManager = true);

// Methods
void setRadius(int radius);
void setPosition(const Point& position);
void setColor(uint32_t color);
int getRadius() const;
Point getPosition() const;
uint32_t getColor() const;

// Signals
Signal<> onClick;
Signal<bool> onHover;
```

### Line

A straight line between two points. See [Line](widgets/line.md).

```cpp
std::shared_ptr<LineWidget> Line(Point start, Point end, int thickness, uint32_t color, bool addToManager = true);

// Methods
void setStart(Point start);
void setEnd(Point end);
void setThickness(int thickness);
void setColor(uint32_t color);
Point getStart() const;
Point getEnd() const;
int getThickness() const;
uint32_t getColor() const;
```

## Layout

Layouts give their children a position and a size. The short functions make a layout with no size of its own, for use inside another layout. For one with a fixed place, use `std::make_shared` with the constructor and then `addWidget`. See [Layout](layout/overview.md).

```cpp
std::shared_ptr<ExpandedWidget> Expanded(std::shared_ptr<Widget> child, int flex = 1, bool addToManager = false);
std::shared_ptr<CenterWidget> Center(std::shared_ptr<Widget> child, bool addToManager = false);
std::shared_ptr<RowWidget> Row(const std::vector<std::shared_ptr<Widget>>& children, bool addToManager = false,
    MainAxisAlignment mainAlignment = MainAxisAlignment::Start,
    CrossAxisAlignment crossAlignment = CrossAxisAlignment::Center);
std::shared_ptr<ColumnWidget> Column(const std::vector<std::shared_ptr<Widget>>& children, bool addToManager = false,
    MainAxisAlignment mainAlignment = MainAxisAlignment::Start,
    CrossAxisAlignment crossAlignment = CrossAxisAlignment::Center);
std::shared_ptr<PaddingWidget> Padding(std::shared_ptr<Widget> child, int all, bool addToManager = false);
std::shared_ptr<PaddingWidget> Padding(std::shared_ptr<Widget> child, int left, int top, int right, int bottom, bool addToManager = false);
std::shared_ptr<SpacingWidget> SizedBox(int width, int height, bool addToManager = false);

// Layouts with a fixed place
RowWidget(int x, int y, int width, int height,
    MainAxisAlignment mainAlignment = MainAxisAlignment::Start,
    CrossAxisAlignment crossAlignment = CrossAxisAlignment::Center);
ColumnWidget(int x, int y, int width, int height,
    MainAxisAlignment mainAlignment = MainAxisAlignment::Start,
    CrossAxisAlignment crossAlignment = CrossAxisAlignment::Center);
CenterWidget(int x, int y, int width, int height);
PaddingWidget(int x, int y, int width, int height, int left, int top, int right, int bottom);

// All of them
void add(std::shared_ptr<Widget> child);

// Rows and columns
void addAll(const std::vector<std::shared_ptr<Widget>>& children);

// Rows only
void setMainAxisAlignment(MainAxisAlignment alignment);
void setCrossAxisAlignment(CrossAxisAlignment alignment);
```

`MainAxisAlignment` is one of `Start`, `Center`, `End`, `SpaceBetween`, `SpaceAround`, `SpaceEvenly`. `CrossAxisAlignment` is one of `Start`, `Center`, `End`, `Stretch`.

### Containers

A container is a colored rectangle that can hold one child.

```cpp
std::shared_ptr<ContainerWidget> Container(uint32_t color, int x, int y, int width, int height,
    std::shared_ptr<Widget> child = nullptr, bool addToManager = false);
std::shared_ptr<CenteredContainerWidget> CenteredContainer(uint32_t color, int width, int height,
    bool addToManager = false, std::shared_ptr<Widget> child = nullptr);
std::shared_ptr<GradientContainerWidget> GradientContainer(int x, int y, int width, int height, const LinearGradient& gradient,
    bool addToManager = false, std::shared_ptr<Widget> child = nullptr);
```

## Drawing

Call these from the draw callback. See [Drawing Primitives](graphics/primitives.md).

```cpp
void Draw::fill(uint32_t color);
void Draw::rect(int x, int y, int width, int height, uint32_t color);
void Draw::roundedRect(int x, int y, int width, int height, int radius, uint32_t color);
void Draw::roundedRectBorder(int x, int y, int width, int height, int radius, int borderWidth, uint32_t color);
void Draw::circle(int cx, int cy, int radius, uint32_t color);
void Draw::line(int x1, int y1, int x2, int y2, int thickness, uint32_t color);

// Text, in Fern's bitmap font
void DrawText::drawText(const char* text, int x, int y, int scale, uint32_t color);
```

### Canvas

`globalCanvas` points to the canvas that Fern draws on. See [Canvas System](core/canvas-system.md).

```cpp
void clear(uint32_t color);
void setPixel(int x, int y, uint32_t color);
uint32_t getPixel(int x, int y) const;
int getWidth() const;
int getHeight() const;
uint32_t* getBuffer() const;
```

### Fonts

Loads a TrueType font from a file. See [Fonts](graphics/fonts.md).

```cpp
static bool Font::loadTTFFont(const std::string& name, const std::string& fontPath);
static void Font::setDefaultTTFFont(const std::string& name);
static bool Font::hasTTFFont();
static int Font::getTextWidth(const std::string& text, int size, FontType type = FontType::Bitmap);
static int Font::getTextHeight(int size, FontType type = FontType::Bitmap);
```

### Colors

A color is a number in the form `0xAARRGGBB`. The `Colors` namespace has these names. See [Colors](graphics/colors.md).

`Black`, `White`, `Red`, `Green`, `Blue`, `Yellow`, `Cyan`, `Magenta`, `DarkCyan`, `DarkMagenta`, `Teal`, `Gray`, `DarkGray`, `LightGray`, `Charcoal`, `DarkRed`, `Crimson`, `LightRed`, `Coral`, `DarkGreen`, `LightGreen`, `Lime`, `Forest`, `Olive`, `DarkBlue`, `LightBlue`, `SkyBlue`, `Navy`, `Turquoise`, `Orange`, `Gold`, `Amber`, `Purple`, `DarkPurple`, `Violet`, `Pink`, `HotPink`, `Brown`, `Tan`, `SaddleBrown`, `Success`, `Warning`, `Danger`, `Info`, `Primary`, `Secondary`, `Transparent`, `SemiTransparent`.

```cpp
uint32_t Colors::blendColors(uint32_t color1, uint32_t color2, float t);
```

## Input

`Input::getState()` returns the state of the mouse and keyboard. See [Input System](core/input-system.md).

```cpp
int mouseX = 0;                           // Current mouse X position
int mouseY = 0;                           // Current mouse Y position
bool mouseDown = false;                   // True if mouse button is currently pressed
bool mouseClicked = false;                // True if mouse was clicked this frame
KeyCode lastKeyPressed = KeyCode::None;   // Last key that was pressed
KeyCode lastKeyReleased = KeyCode::None;  // Last key that was released
bool keyPressed = false;                  // True if any key was pressed this frame
bool keyReleased = false;                 // True if any key was released this frame
std::string textInput = "";               // Text entered this frame (for text fields)
bool hasTextInput = false;                // True if text was entered this frame

bool isKeyDown(KeyCode key) const;
bool isKeyJustPressed(KeyCode key) const;
bool isKeyJustReleased(KeyCode key) const;
```

`KeyCode` has `A` to `Z`, `Num0` to `Num9`, `Space`, `Enter`, `Backspace`, `Delete`, `Tab`, `Escape`, `ArrowLeft`, `ArrowUp`, `ArrowRight`, `ArrowDown`, `Shift`, `Ctrl` and `Alt`.

### Signals

Widgets use signals to tell your code that something happened, and you can make your own. See [Signals and Slots](input/signals.md).

```cpp
template <typename... Args> class Signal;

ConnectionID connect(std::function<void(Args...)> slot);
void disconnect(ConnectionID id);
void emit(Args... args) const;
```

## Scenes

A scene is one screen of an app. See [Scene Manager](core/scene-manager.md).

```cpp
// Override these in a class that inherits from Scene
virtual void onCreate();
virtual void onEnter();
virtual void onExit();
virtual void onDestroy();
virtual void update(float deltaTime);
virtual void render();

// Move between scenes by name
void pushScene(const std::string& name);
void popScene();
void replaceScene(const std::string& name);

// SceneManager::getInstance()
void registerScene(const std::string& name, std::function<std::unique_ptr<Scene>()> creator);
void pushScene(const std::string& name);
void popScene();
void replaceScene(const std::string& name);
void clearScenes();
void update(float deltaTime);
void render();
Scene* getCurrentScene() const;
bool hasScenes() const;
```
