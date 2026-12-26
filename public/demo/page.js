// Shared by the pages that run Fern programs on the site. Load it before the program.
function fernPage(options) {
    var canvas = document.getElementById('canvas');
    var size = document.getElementById('canvas-container');
    var still = matchMedia('(prefers-reduced-motion: reduce)').matches;

    // One Fern pixel covers this many page pixels.
    function scale() { return options.scale ? options.scale(innerWidth) : 1; }

    function fit() {
        var s = scale(), w = Math.ceil(innerWidth / s), h = Math.ceil(innerHeight / s);
        // Fern takes its new size from this element when the window is resized.
        size.style.width = w + 'px';
        size.style.height = h + 'px';
        canvas.style.width = w * s + 'px';
        canvas.style.height = h * s + 'px';
        return [String(w), String(h)];
    }

    function send(type, x, y) {
        canvas.dispatchEvent(new MouseEvent(type, { clientX: x, clientY: y }));
    }

    // Fern listens for the mouse only, so pass touches on as mouse events.
    var touching = false;
    canvas.style.touchAction = 'pan-y';
    canvas.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'mouse') { send('mousemove', e.clientX, e.clientY); return; }
        e.preventDefault();
        touching = true;
        send('mousemove', e.clientX, e.clientY);
        send('mousedown', e.clientX, e.clientY);
    });
    canvas.addEventListener('pointermove', function (e) {
        if (touching) send('mousemove', e.clientX, e.clientY);
    });
    ['pointerup', 'pointercancel'].forEach(function (type) {
        addEventListener(type, function (e) {
            if (e.pointerType === 'mouse') { if (e.target !== canvas) send('mouseup', e.clientX, e.clientY); return; }
            if (!touching) return;
            touching = false;
            send('mouseup', e.clientX, e.clientY);
            setTimeout(function () { send('mousemove', -1, -1); }, 60);
        });
    });
    canvas.addEventListener('mouseleave', function () { send('mousemove', -1, -1); });

    // Fern cancels the Tab key on its canvas, which would trap keyboard users.
    canvas.addEventListener('keydown', function (e) {
        if (e.key === 'Tab') e.stopImmediatePropagation();
    });

    // Stop drawing while the canvas is off the screen.
    var visible = true, waiting = [], nextFrame = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = function (callback) {
        if (visible) return nextFrame(callback);
        waiting.push(callback);
        return 0;
    };
    new IntersectionObserver(function (entries) {
        visible = entries[entries.length - 1].isIntersecting;
        if (visible) waiting.splice(0).forEach(function (callback) { nextFrame(callback); });
    }).observe(canvas);

    var page = {
        canvas: canvas,
        // Clicks what Fern drew at a point given in Fern's own pixels.
        click: function (x, y) {
            var box = canvas.getBoundingClientRect(), s = box.width / canvas.width;
            x = box.left + x * s;
            y = box.top + y * s;
            clearTimeout(page.leave);
            send('mousemove', x, y);
            send('mousedown', x, y);
            send('mouseup', x, y);
            page.leave = setTimeout(function () { send('mousemove', -1, -1); }, 120);
        },
        // Lets a real slider, from 0 to 100, stand in for the one that Fern drew.
        // track() gives the start of the drawn track, its middle and its length.
        range: function (input, track) {
            // Holds the mouse button for a moment, because Fern ignores a quick click on the thumb.
            input.oninput = function () {
                var place = track(), box = canvas.getBoundingClientRect(), s = box.width / canvas.width;
                var x = box.left + (place[0] + input.value / 100 * place[2]) * s, y = box.top + place[1] * s;
                clearTimeout(page.leave);
                clearTimeout(page.release);
                send('mousemove', x, y);
                send('mouseup', x, y);
                send('mousedown', x, y);
                page.release = setTimeout(function () {
                    send('mouseup', x, y);
                    page.leave = setTimeout(function () { send('mousemove', -1, -1); }, 60);
                }, 60);
                input.focus();
            };
            // Keep the real slider in step when the drawn one is dragged.
            var dragging = false;
            function at(e) {
                var box = canvas.getBoundingClientRect(), s = box.width / canvas.width;
                return [(e.clientX - box.left) / s, (e.clientY - box.top) / s];
            }
            canvas.addEventListener('pointerdown', function (e) {
                var place = track(), point = at(e);
                dragging = Math.abs(point[1] - place[1]) < 12 && point[0] > place[0] - 8 && point[0] < place[0] + place[2] + 8;
            });
            addEventListener('pointerup', function (e) {
                if (dragging) input.value = (at(e)[0] - track()[0]) / track()[2] * 100;
                dragging = false;
            });
        },
        // Lets a real text field stand in for the one that Fern drew. spot() gives its place.
        type: function (field, spot) {
            var sent = field.value, keys = [], busy = false;

            // Fern takes the focus when it is clicked, so take it back once.
            field.onfocus = function () {
                if (busy) return;
                busy = true;
                page.click.apply(page, spot());
                field.focus();
                busy = false;
            };
            // Pass the typing on to Fern, one key in each frame.
            field.oninput = function () {
                var same = 0;
                while (same < sent.length && sent[same] === field.value[same]) same++;
                for (var i = same; i < sent.length; i++) keys.push(8);
                for (var j = same; j < field.value.length; j++) keys.push(field.value.charCodeAt(j));
                if (keys.length) requestAnimationFrame(next);
                sent = field.value;
            };
            function next() {
                var key = keys.shift(), fern = canvas.fernRenderer;
                if (key === 8) { Module._webRendererKeyEvent(fern, 8, 1); Module._webRendererKeyEvent(fern, 8, 0); }
                else if (key) Module._webRendererTextInput(fern, key);
                if (keys.length) setTimeout(function () { requestAnimationFrame(next); }, 20);
            }
        }
    };

    var args = options.scale ? fit() : [];
    if (still) args.push('still');
    if (options.scale) {
        addEventListener('resize', fit, true);
    } else {
        addEventListener('resize', function (e) { e.stopImmediatePropagation(); }, true);
    }
    window.Module = { canvas: canvas, arguments: args, postRun: [function () { canvas.tabIndex = -1; }] };
    return page;
}
