# Basic Examples

## Overview

This guide provides fundamental examples to help you get started with the Fern UI Framework. These examples demonstrate core concepts and basic usage patterns that form the foundation of any Fern application.

## Table of Contents

1. [Hello World](#hello-world)
2. [Basic Shapes](#basic-shapes)
3. [Simple UI Elements](#simple-ui-elements)
4. [Color and Styling](#color-and-styling)
5. [Text Rendering](#text-rendering)
6. [Mouse Interaction](#mouse-interaction)
7. [Keyboard Input](#keyboard-input)
8. [Animation Basics](#animation-basics)
9. [Layout Fundamentals](#layout-fundamentals)
10. [Complete Basic App](#complete-basic-app)

## Hello World

The simplest possible Fern application:

```cpp
#include <fern/fern.hpp>

int main() {
    // Initialize Fern with 800x600 window
    Fern::initialize(800, 600);
    
    // Set up rendering callback
    Fern::setDrawCallback([]() {
        // Clear screen to dark gray
        Fern::Draw::fill(0xFF2a2a2a);
        
        // Draw "Hello, World!" text
        Fern::DrawText::drawText("Hello, World!", 50, 50, 2, Fern::Colors::White);
    });
    
    // Start the main loop
    Fern::startRenderLoop();
    
    return 0;
}
```

### What This Does

1. **Initialize**: Creates a 800x600 pixel window
2. **Set Callback**: Defines what to draw each frame
3. **Clear Screen**: Fills the entire canvas with dark gray
4. **Draw Text**: Renders white text at position (50, 50)
5. **Start Loop**: Begins the main rendering loop

## Basic Shapes

Drawing fundamental shapes:

```cpp
#include <fern/fern.hpp>

int main() {
    Fern::initialize(800, 600);
    
    Fern::setDrawCallback([]() {
        // Clear to black
        Fern::Draw::fill(0xFF000000);
        
        // Draw a rectangle
        Fern::Draw::rect(50, 50, 200, 100, Fern::Colors::Red);
        
        // Draw a filled circle
        Fern::Draw::circle(400, 100, 50, Fern::Colors::Blue);
        
        // Draw a line
        Fern::Draw::line(100, 200, 300, 250, 3, Fern::Colors::Green);
        
        // Draw a pixel
        Fern::globalCanvas->setPixel(500, 300, Fern::Colors::Yellow);
    });
    
    Fern::startRenderLoop();
    return 0;
}
```

### Shape Functions

- `Draw::rect(x, y, width, height, color)`: Rectangle
- `Draw::circle(centerX, centerY, radius, color)`: Filled circle
- `Draw::line(x1, y1, x2, y2, thickness, color)`: Line with thickness
- `globalCanvas->setPixel(x, y, color)`: Single pixel

## Simple UI Elements

Creating basic interactive elements:

```cpp
#include <fern/fern.hpp>

class SimpleUI {
private:
    bool buttonPressed = false;
    
public:
    void draw() {
        // Clear screen
        Fern::Draw::fill(0xFF1a1a1a);
        
        // Draw title
        Fern::DrawText::drawText("Simple UI Demo", 10, 10, 2, Fern::Colors::White);
        
        // Draw button
        uint32_t buttonColor = buttonPressed ? Fern::Colors::DarkGray : Fern::Colors::Blue;
        Fern::Draw::rect(50, 50, 150, 40, buttonColor);
        Fern::DrawText::drawText("Click Me", 70, 65, 1, Fern::Colors::White);
        
        // Draw status
        std::string status = buttonPressed ? "Button Pressed!" : "Button Released";
        Fern::DrawText::drawText(status.c_str(), 50, 120, 1, Fern::Colors::Cyan);
    }
    
    void handleClick(int x, int y) {
        // Check if click is inside button (50, 50, 150, 40)
        if (x >= 50 && x <= 200 && y >= 50 && y <= 90) {
            buttonPressed = !buttonPressed;
        }
    }
};

int main() {
    Fern::initialize(800, 600);
    
    SimpleUI ui;
    
    // Read input, then draw, once per frame
    Fern::setDrawCallback([&ui]() {
        const auto& input = Fern::Input::getState();
        if (input.mouseClicked) {
            ui.handleClick(input.mouseX, input.mouseY);
        }
        
        ui.draw();
    });
    
    Fern::startRenderLoop();
    return 0;
}
```

## Color and Styling

Working with colors and visual styles:

```cpp
#include <fern/fern.hpp>

int main() {
    Fern::initialize(800, 600);
    
    Fern::setDrawCallback([]() {
        // Clear with custom color
        Fern::Draw::fill(0xFF0f0f0f);
        
        // Using predefined colors
        Fern::Draw::rect(50, 50, 100, 100, Fern::Colors::Red);
        Fern::Draw::rect(170, 50, 100, 100, Fern::Colors::Green);
        Fern::Draw::rect(290, 50, 100, 100, Fern::Colors::Blue);
        
        // Using custom colors (ARGB format)
        Fern::Draw::rect(50, 170, 100, 100, 0xFFFF6B6B);  // Light red
        Fern::Draw::rect(170, 170, 100, 100, 0xFF4ECDC4); // Teal
        Fern::Draw::rect(290, 170, 100, 100, 0xFF45B7D1); // Light blue
        
        // Color labels
        Fern::DrawText::drawText("Primary Colors", 50, 30, 1, Fern::Colors::White);
        Fern::DrawText::drawText("Custom Colors", 50, 150, 1, Fern::Colors::White);
    });
    
    Fern::startRenderLoop();
    return 0;
}
```

### Color Format

Colors in Fern use 32-bit ARGB format:
- `0xAARRGGBB` where AA=Alpha, RR=Red, GG=Green, BB=Blue
- Use `0xFF` for alpha. The drawing functions write each color straight to the pixel buffer and do not blend, so lower alpha values will not mix with what is underneath.

## Text Rendering

Various text rendering techniques:

```cpp
#include <fern/fern.hpp>

int main() {
    Fern::initialize(800, 600);
    
    Fern::setDrawCallback([]() {
        Fern::Draw::fill(0xFF1a1a1a);
        
        // Basic text
        Fern::DrawText::drawText("Basic Text", 10, 10, 2, Fern::Colors::White);
        
        // Colored text
        Fern::DrawText::drawText("Red Text", 10, 40, 1, Fern::Colors::Red);
        Fern::DrawText::drawText("Blue Text", 10, 70, 1, Fern::Colors::Blue);
        Fern::DrawText::drawText("Green Text", 10, 100, 1, Fern::Colors::Green);
        
        // Text with background
        Fern::Draw::rect(10, 130, 200, 25, Fern::Colors::DarkGray);
        Fern::DrawText::drawText("Text with Background", 15, 140, 1, Fern::Colors::Yellow);
        
        // Multi-line text simulation
        std::vector<std::string> lines = {
            "Line 1: This is the first line",
            "Line 2: This is the second line",
            "Line 3: This is the third line"
        };
        
        int y = 180;
        for (const auto& line : lines) {
            Fern::DrawText::drawText(line.c_str(), 10, y, 1, Fern::Colors::Cyan);
            y += 25;
        }
        
        // Formatted text
        int score = 12345;
        std::string scoreText = "Score: " + std::to_string(score);
        Fern::DrawText::drawText(scoreText.c_str(), 10, 280, 1, Fern::Colors::White);
        
        // Right-aligned text simulation
        std::string rightText = "Right Aligned";
        // Note: In real implementation, you'd calculate text width
        int rightX = 800 - 150; // Approximate alignment
        Fern::DrawText::drawText(rightText.c_str(), rightX, 310, 1, Fern::Colors::White);
    });
    
    Fern::startRenderLoop();
    return 0;
}
```

## Mouse Interaction

Handling mouse input and creating interactive elements:

```cpp
#include <fern/fern.hpp>

class MouseDemo {
private:
    int mouseX = 0;
    int mouseY = 0;
    bool mouseDown = false;
    std::vector<Fern::Point> clickPoints;
    
public:
    void draw() {
        Fern::Draw::fill(0xFF1a1a1a);
        
        // Draw title
        Fern::DrawText::drawText("Mouse Interaction Demo", 10, 10, 2, Fern::Colors::White);
        
        // Draw mouse position
        std::string posText = "Mouse: " + std::to_string(mouseX) + ", " + std::to_string(mouseY);
        Fern::DrawText::drawText(posText.c_str(), 10, 40, 1, Fern::Colors::Cyan);
        
        // Draw mouse state
        std::string stateText = "Button: " + std::string(mouseDown ? "Pressed" : "Released");
        Fern::DrawText::drawText(stateText.c_str(), 10, 70, 1, Fern::Colors::Yellow);
        
        // Draw crosshair at mouse position
        if (mouseX > 0 && mouseY > 0) {
            Fern::Draw::line(mouseX - 10, mouseY, mouseX + 10, mouseY, 1, Fern::Colors::Red);
            Fern::Draw::line(mouseX, mouseY - 10, mouseX, mouseY + 10, 1, Fern::Colors::Red);
        }
        
        // Draw click trail
        for (const auto& point : clickPoints) {
            Fern::Draw::circle(point.x, point.y, 5, Fern::Colors::Green);
        }
        
        // Draw instructions
        Fern::DrawText::drawText("Move mouse to see crosshair", 10, 550, 1, Fern::Colors::Gray);
        Fern::DrawText::drawText("Click to leave green dots", 10, 575, 1, Fern::Colors::Gray);
    }
    
    void updateMouse(int x, int y, bool down) {
        mouseX = x;
        mouseY = y;
        mouseDown = down;
    }
    
    void handleClick() {
        clickPoints.push_back({mouseX, mouseY});
        
        // Limit trail length
        if (clickPoints.size() > 50) {
            clickPoints.erase(clickPoints.begin());
        }
    }
};

int main() {
    Fern::initialize(800, 600);
    
    MouseDemo demo;
    
    // Read input, then draw, once per frame
    Fern::setDrawCallback([&demo]() {
        const auto& input = Fern::Input::getState();
        demo.updateMouse(input.mouseX, input.mouseY, input.mouseDown);
        if (input.mouseClicked) {
            demo.handleClick();
        }
        
        demo.draw();
    });
    
    Fern::startRenderLoop();
    return 0;
}
```

## Keyboard Input

Handling keyboard input for interactive applications:

```cpp
#include <fern/fern.hpp>

class KeyboardDemo {
private:
    std::string inputText = "";
    std::vector<std::string> pressedKeys;
    bool showCursor = true;
    
public:
    void draw() {
        Fern::Draw::fill(0xFF1a1a1a);
        
        // Draw title
        Fern::DrawText::drawText("Keyboard Input Demo", 10, 10, 2, Fern::Colors::White);
        
        // Draw input field
        Fern::Draw::rect(10, 50, 500, 30, Fern::Colors::DarkGray);
        Fern::DrawText::drawText(("Type here: " + inputText).c_str(), 15, 60, 1, Fern::Colors::White);
        
        // Draw cursor
        if (showCursor) {
            int cursorX = 15 + (inputText.length() * 8) + 80; // Approximate text width
            Fern::Draw::line(cursorX, 55, cursorX, 75, 1, Fern::Colors::White);
        }
        
        // Draw pressed keys
        Fern::DrawText::drawText("Pressed keys:", 10, 100, 1, Fern::Colors::Cyan);
        int y = 130;
        for (const auto& key : pressedKeys) {
            Fern::DrawText::drawText(("- " + key).c_str(), 10, y, 1, Fern::Colors::Yellow);
            y += 20;
        }
        
        // Draw instructions
        Fern::DrawText::drawText("Type to add text", 10, 400, 1, Fern::Colors::Gray);
        Fern::DrawText::drawText("Backspace to delete", 10, 420, 1, Fern::Colors::Gray);
        Fern::DrawText::drawText("Escape to clear", 10, 440, 1, Fern::Colors::Gray);
    }
    
    void handleKeyPress(Fern::KeyCode key) {
        std::string keyName = keyCodeToString(key);
        
        // Update pressed keys list
        pressedKeys.clear();
        pressedKeys.push_back(keyName);
        
        // Handle special keys
        if (key == Fern::KeyCode::Backspace) {
            if (!inputText.empty()) {
                inputText.pop_back();
            }
        } else if (key == Fern::KeyCode::Escape) {
            inputText.clear();
        }
        // Add more key handling as needed
    }
    
    void handleTextInput(const std::string& text) {
        inputText += text;
    }
    
    void toggleCursor() {
        showCursor = !showCursor;
    }
    
private:
    std::string keyCodeToString(Fern::KeyCode key) {
        switch (key) {
            case Fern::KeyCode::Space: return "Space";
            case Fern::KeyCode::Enter: return "Enter";
            case Fern::KeyCode::Backspace: return "Backspace";
            case Fern::KeyCode::Escape: return "Escape";
            case Fern::KeyCode::A: return "A";
            case Fern::KeyCode::B: return "B";
            // Add more cases as needed
            default: return "Unknown";
        }
    }
};

int main() {
    Fern::initialize(800, 600);
    
    KeyboardDemo demo;
    
    // Cursor blinking timer (simplified)
    int frameCount = 0;
    
    // Read input, then draw, once per frame
    Fern::setDrawCallback([&demo, &frameCount]() {
        const auto& input = Fern::Input::getState();
        if (input.keyPressed) {
            demo.handleKeyPress(input.lastKeyPressed);
        }
        if (input.hasTextInput) {
            demo.handleTextInput(input.textInput);
        }
        
        demo.draw();
        
        // Blink cursor every 30 frames
        if (frameCount % 30 == 0) {
            demo.toggleCursor();
        }
        frameCount++;
    });
    
    Fern::startRenderLoop();
    return 0;
}
```

## Animation Basics

Simple animation techniques:

```cpp
#include <fern/fern.hpp>
#include <chrono>
#include <cmath>

class AnimationDemo {
private:
    float time = 0.0f;
    int bounceY = 100;
    int bounceDirection = 1;
    float rotationAngle = 0.0f;
    
public:
    void update(float deltaTime) {
        time += deltaTime;
        
        // Bouncing animation
        bounceY += bounceDirection * 2;
        if (bounceY <= 50 || bounceY >= 200) {
            bounceDirection *= -1;
        }
        
        // Rotation animation
        rotationAngle += deltaTime * 90.0f; // 90 degrees per second
        if (rotationAngle >= 360.0f) {
            rotationAngle -= 360.0f;
        }
    }
    
    void draw() {
        Fern::Draw::fill(0xFF1a1a1a);
        
        // Draw title
        Fern::DrawText::drawText("Animation Demo", 10, 10, 2, Fern::Colors::White);
        
        // Bouncing ball
        Fern::Draw::circle(100, bounceY, 20, Fern::Colors::Red);
        Fern::DrawText::drawText("Bouncing Ball", 50, 250, 1, Fern::Colors::White);
        
        // Sine wave animation
        int centerX = 300;
        int centerY = 150;
        int waveX = centerX + static_cast<int>(std::sin(time * 2.0f) * 100);
        Fern::Draw::circle(waveX, centerY, 15, Fern::Colors::Blue);
        Fern::DrawText::drawText("Sine Wave", 250, 250, 1, Fern::Colors::White);
        
        // Pulsing effect
        int pulseRadius = 20 + static_cast<int>(std::sin(time * 4.0f) * 10);
        Fern::Draw::circle(500, 150, pulseRadius, Fern::Colors::Green);
        Fern::DrawText::drawText("Pulsing Circle", 450, 250, 1, Fern::Colors::White);
        
        // Color animation
        uint8_t colorComponent = static_cast<uint8_t>(128 + std::sin(time * 3.0f) * 127);
        uint32_t animatedColor = (0xFF << 24) | (colorComponent << 16) | (0x80 << 8) | 0x80;
        Fern::Draw::rect(50, 300, 100, 100, animatedColor);
        Fern::DrawText::drawText("Color Animation", 50, 420, 1, Fern::Colors::White);
        
        // Moving rectangle
        int moveX = 200 + static_cast<int>(std::sin(time * 1.5f) * 150);
        Fern::Draw::rect(moveX, 300, 50, 50, Fern::Colors::Yellow);
        Fern::DrawText::drawText("Moving Rectangle", 250, 420, 1, Fern::Colors::White);
    }
};

int main() {
    Fern::initialize(800, 600);
    
    AnimationDemo demo;
    auto lastTime = std::chrono::steady_clock::now();
    
    Fern::setDrawCallback([&demo, &lastTime]() {
        // Calculate delta time
        auto currentTime = std::chrono::steady_clock::now();
        float deltaTime = std::chrono::duration<float>(currentTime - lastTime).count();
        lastTime = currentTime;
        
        // Update and draw
        demo.update(deltaTime);
        demo.draw();
    });
    
    Fern::startRenderLoop();
    return 0;
}
```

## Layout Fundamentals

Basic layout concepts:

```cpp
#include <fern/fern.hpp>

class LayoutDemo {
public:
    void draw() {
        Fern::Draw::fill(0xFF1a1a1a);
        
        // Draw title
        Fern::DrawText::drawText("Layout Demo", 10, 10, 2, Fern::Colors::White);
        
        // Grid layout
        drawGrid();
        
        // Centered elements
        drawCenteredElements();
        
        // Aligned elements
        drawAlignedElements();
    }
    
private:
    void drawGrid() {
        Fern::DrawText::drawText("Grid Layout:", 10, 50, 1, Fern::Colors::Cyan);
        
        int startX = 10;
        int startY = 70;
        int cellSize = 50;
        int spacing = 10;
        
        for (int row = 0; row < 3; row++) {
            for (int col = 0; col < 4; col++) {
                int x = startX + col * (cellSize + spacing);
                int y = startY + row * (cellSize + spacing);
                
                uint32_t color = (row + col) % 2 == 0 ? Fern::Colors::Blue : Fern::Colors::Green;
                Fern::Draw::rect(x, y, cellSize, cellSize, color);
            }
        }
    }
    
    void drawCenteredElements() {
        Fern::DrawText::drawText("Centered Elements:", 10, 250, 1, Fern::Colors::Cyan);
        
        int centerX = 400;
        int centerY = 350;
        
        // Large centered rectangle
        Fern::Draw::rect(centerX - 100, centerY - 50, 200, 100, Fern::Colors::Red);
        
        // Small centered circle
        Fern::Draw::circle(centerX, centerY, 20, Fern::Colors::Yellow);
        
        // Centered text (approximate)
        Fern::DrawText::drawText("Centered", centerX - 40, centerY - 5, 1, Fern::Colors::Black);
    }
    
    void drawAlignedElements() {
        Fern::DrawText::drawText("Aligned Elements:", 10, 450, 1, Fern::Colors::Cyan);
        
        int baseY = 480;
        
        // Left aligned
        Fern::Draw::rect(10, baseY, 80, 30, Fern::Colors::Blue);
        Fern::DrawText::drawText("Left", 15, baseY + 10, 1, Fern::Colors::White);
        
        // Center aligned
        Fern::Draw::rect(360, baseY, 80, 30, Fern::Colors::Green);
        Fern::DrawText::drawText("Center", 370, baseY + 10, 1, Fern::Colors::White);
        
        // Right aligned
        Fern::Draw::rect(710, baseY, 80, 30, Fern::Colors::Red);
        Fern::DrawText::drawText("Right", 720, baseY + 10, 1, Fern::Colors::White);
    }
};

int main() {
    Fern::initialize(800, 600);
    
    LayoutDemo demo;
    
    Fern::setDrawCallback([&demo]() {
        demo.draw();
    });
    
    Fern::startRenderLoop();
    return 0;
}
```

## Complete Basic App

A comprehensive example combining multiple concepts:

```cpp
#include <fern/fern.hpp>
#include <chrono>
#include <cmath>
#include <cstdlib>
#include <vector>
#include <string>

class BasicApp {
private:
    struct Button {
        int x, y, width, height;
        std::string text;
        uint32_t color;
        bool pressed;
        
        Button(int x, int y, int w, int h, const std::string& t, uint32_t c) 
            : x(x), y(y), width(w), height(h), text(t), color(c), pressed(false) {}
        
        bool contains(int mx, int my) const {
            return mx >= x && mx <= x + width && my >= y && my <= y + height;
        }
    };
    
    std::vector<Button> buttons;
    std::string status = "Ready";
    int counter = 0;
    bool showAnimation = false;
    float animationTime = 0.0f;
    
public:
    BasicApp() {
        // Initialize buttons
        buttons.emplace_back(50, 100, 100, 40, "Counter++", Fern::Colors::Blue);
        buttons.emplace_back(170, 100, 100, 40, "Reset", Fern::Colors::Red);
        buttons.emplace_back(290, 100, 100, 40, "Animate", Fern::Colors::Green);
        buttons.emplace_back(410, 100, 100, 40, "Clear", Fern::Colors::Yellow);
    }
    
    void update(float deltaTime) {
        if (showAnimation) {
            animationTime += deltaTime;
        }
    }
    
    void draw() {
        // Clear screen
        Fern::Draw::fill(0xFF1a1a1a);
        
        // Draw title
        Fern::DrawText::drawText("Basic Fern Application", 10, 10, 2, Fern::Colors::White);
        
        // Draw counter
        std::string counterText = "Counter: " + std::to_string(counter);
        Fern::DrawText::drawText(counterText.c_str(), 10, 40, 1, Fern::Colors::Cyan);
        
        // Draw status
        Fern::DrawText::drawText(("Status: " + status).c_str(), 10, 70, 1, Fern::Colors::Yellow);
        
        // Draw buttons
        for (const auto& button : buttons) {
            uint32_t color = button.pressed ? Fern::Colors::DarkGray : button.color;
            Fern::Draw::rect(button.x, button.y, button.width, button.height, color);
            Fern::DrawText::drawText(button.text.c_str(), button.x + 10, button.y + 15, 1, Fern::Colors::White);
        }
        
        // Draw animation if enabled
        if (showAnimation) {
            drawAnimation();
        }
        
        // Draw help text
        Fern::DrawText::drawText("Click buttons to interact", 10, 500, 1, Fern::Colors::Gray);
        Fern::DrawText::drawText("Press ESC to exit", 10, 520, 1, Fern::Colors::Gray);
    }
    
    void handleClick(int x, int y) {
        for (auto& button : buttons) {
            if (button.contains(x, y)) {
                button.pressed = true;
                handleButtonClick(button.text);
                
                // Reset button state after a short delay (simplified)
                // In a real app, you'd use a timer
                button.pressed = false;
                break;
            }
        }
    }
    
    void handleButtonClick(const std::string& buttonText) {
        if (buttonText == "Counter++") {
            counter++;
            status = "Counter incremented";
        } else if (buttonText == "Reset") {
            counter = 0;
            status = "Counter reset";
        } else if (buttonText == "Animate") {
            showAnimation = !showAnimation;
            animationTime = 0.0f;
            status = showAnimation ? "Animation started" : "Animation stopped";
        } else if (buttonText == "Clear") {
            counter = 0;
            showAnimation = false;
            animationTime = 0.0f;
            status = "Everything cleared";
        }
    }
    
private:
    void drawAnimation() {
        int centerX = 400;
        int centerY = 300;
        
        // Spinning circles
        for (int i = 0; i < 6; i++) {
            float angle = animationTime * 2.0f + i * 1.047f; // 60 degrees apart
            int x = centerX + static_cast<int>(std::cos(angle) * 100);
            int y = centerY + static_cast<int>(std::sin(angle) * 100);
            
            uint32_t color = (i % 3 == 0) ? Fern::Colors::Red : 
                           (i % 3 == 1) ? Fern::Colors::Green : Fern::Colors::Blue;
            
            Fern::Draw::circle(x, y, 15, color);
        }
        
        // Center circle
        Fern::Draw::circle(centerX, centerY, 20, Fern::Colors::White);
        
        // Animation label
        Fern::DrawText::drawText("Animation Running", centerX - 70, centerY + 50, 1, Fern::Colors::White);
    }
};

int main() {
    Fern::initialize(800, 600);
    
    BasicApp app;
    auto lastTime = std::chrono::steady_clock::now();
    
    // Read input, update and draw, once per frame
    Fern::setDrawCallback([&app, &lastTime]() {
        const auto& input = Fern::Input::getState();
        if (input.mouseClicked) {
            app.handleClick(input.mouseX, input.mouseY);
        }
        if (input.isKeyJustPressed(Fern::KeyCode::Escape)) {
            // Exit application
            std::exit(0);
        }
        
        // Calculate delta time
        auto currentTime = std::chrono::steady_clock::now();
        float deltaTime = std::chrono::duration<float>(currentTime - lastTime).count();
        lastTime = currentTime;
        
        // Update and draw
        app.update(deltaTime);
        app.draw();
    });
    
    Fern::startRenderLoop();
    return 0;
}
```

## Key Concepts Learned

### 1. **Initialization**
- `Fern::initialize(width, height)` sets up the framework
- `Fern::startRenderLoop()` begins the main application loop

### 2. **Rendering**
- `Fern::setDrawCallback()` defines what to draw each frame
- `Fern::Draw::fill()` clears the screen
- Drawing functions for shapes, text, and graphics

### 3. **Input Handling**
- `Fern::Input::getState()` returns the mouse position, clicks, key presses and typed text for the current frame
- Read it inside the draw callback, before drawing

### 4. **Animation**
- Time-based animations using delta time
- Mathematical functions for smooth motion
- Frame-based state updates

### 5. **Interactive Elements**
- Button creation and click detection
- State management for UI elements
- Visual feedback for user interactions

## Next Steps

After mastering these basics, you can:

1. **Explore Advanced Widgets**: Learn about text inputs, sliders, and complex UI elements
2. **Study Layout Systems**: Understand how to create responsive layouts
3. **Dive into Graphics**: Learn about advanced drawing techniques and effects
4. **Master Event Systems**: Understand signals, slots, and complex event handling
5. **Build Complete Applications**: Create full-featured applications with multiple screens and complex interactions

## Related Documentation

- [Interactive Examples](interactive.md)
- [Widget Documentation](../core/widget-system.md)
- [Layout System](../layout/overview.md)
- [Input Handling](../input/input-handling.md)
- [Graphics & Styling](../graphics/primitives.md)

---

*These basic examples provide the foundation for all Fern applications. Practice with these concepts before moving on to more advanced topics.*
