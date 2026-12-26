// The FernKit logos as pixel data, made from public/logo. A dot is a clear pixel.
#pragma once
#include <cstdint>

struct Sprite {
    int width, height;
    const uint32_t* colors;
    const char* const* rows;
};

const uint32_t ConduitColors[] = {
    0xFFB170DB, 0xFFAC6AD8, 0xFF8C48D1, 0xFF9753D5, 0xFFF2B554, 0xFFAE5DBC,
    0xFFA04DC0, 0xFFE69E61, 0xFFC77294, 0xFFF6C666, 0xFF823ECE
};
const char* const ConduitRows[] = {
    "......ababbbbbbbbbbbbba.......",
    "......bbbbbcccdddddbbba.......",
    "e....babccccccddddddddbbb.....",
    "e....bbbccccccddddddcdbbb.....",
    "...abbdccccccffgggdgcdcbbab...",
    "...bbdccccgfffffffffdcdddab...",
    "...bbdccccfhheeeefffdddddbb...",
    "..bbbdccffihheeeeiiigfdcdbbb..",
    "..bdccdgffheeeeeeeehffgdddgb..",
    "..bdccggfiheeeeeeeeiffgdccdb..",
    "bbbdddfieeeeeejeeeeeiiidcddbb.",
    "abddcdfieeejjjjjjeeeeehfgcddb.",
    "badccgfieeejjjjjjjjeeeiggcddb.",
    "bacccgfieeejjjjjjjjeeeifgcddb.",
    "bbcccdfieeejjjjjjjjeeeifgcccb.",
    "bbcccdfieeejjjjjjjjeeeifgcccb.",
    "bbccccfieeeeejjjjeeeeeifgcccbb",
    "bbbcccfieeeeeeeeeeeeiifcccdbbb",
    "bbbcccfieeeeeeeeeeeeiifcccdbba",
    "..bcccfihhheeeeeeeehiifcccdb..",
    "..bbbcccffihheeeeihiggcccbaa..",
    "..bbbcccgffiheeeeiifcccccabb..",
    "...bbccccccffffifggccccccbb...",
    "...bbcccccccdgffccccccccdab...",
    "...bbbccccccccccckcccccbbbb...",
    ".....bbbcccccccckcccccbbb.....",
    ".....bbbddcccccccccdddbbb.....",
    "........bbbccccccccbbbb.......",
    ".........bbbbbbbbbbb..........",
    "..............................",
};
const Sprite Conduit = { 30, 30, ConduitColors, ConduitRows };

const uint32_t FlareColors[] = {
    0xFFFD7700, 0xFFFB6900, 0xFFFC6D00, 0xFFFE9800, 0xFFFE8600, 0xFFFEA700,
    0xFFFEB502, 0xFFFEC70F, 0xFFFED118, 0xFFFFD820
};
const char* const FlareRows[] = {
    ".............aaaab.............",
    ".............aaaab.............",
    ".............aaaab.............",
    ".............aaaab.............",
    ".............aaaab.............",
    ".............aaaaaaa...........",
    ".............aaaaaaa...........",
    ".............aaaaaaa...........",
    "...........aaacddeaa....bb.....",
    "...........aaaaddeaa....aa.....",
    "...........aaacddeae....aa.....",
    ".........aaeadeddeaa....aa.....",
    ".........aaeaddfdeaa....aa.....",
    "..aaa....aafdfdffeae..aaaaaa...",
    "..aaa....aafdfdffeaa..aaaaaa...",
    "..aaa....aaddfdffeaa..aaacca...",
    "..aaaaa..aafdffffeaaaaaaeaaa...",
    "..aaaea..aefdffffeeeaacaeaaa...",
    "..aaaea..aeffgfffdddaeddfdaa...",
    "..aeaee..aegfgfffdddaedffdaa...",
    "aaaeaeeaeaegfhgggfffddfffdaa...",
    "caaaaeeaeaegfggggfffdffffdaa...",
    "caeddddaeaegfgghgffffffffdaaaca",
    "aadddfdaeeegfhghgfffffffffaaaaa",
    "aaeddfdaeaegfgghgfdfffffddaaaaa",
    "caaeefddfddgfgfihgffffffddaaaaa",
    "caaaefddfddgfgfihgfffgggfdaaaaa",
    "caaaeddffffgfhgihgdfggggffeeaaa",
    "aaaeefdffffgfhgihgffggggffeeaaa",
    "caaaeddfghhhghgiigfgggggffeeaaa",
    "caaaeddfghhhgggihgfgggfgffeeaaa",
    "caaaaddfffghgihjihhhggggfdaaaaa",
    "caaaaddfffghghhihhhhggggffaaaaa",
    "..aaeddfffghghhhhhhhggggddaa...",
    "..aaadedffghghhiihhiggffdeaa...",
    "..aaaeedffghghhiihhhggffdeaa...",
    "..aaaeadfffgfhggggggffddeaaa...",
    "..aaaaaedffgfggggggfdfddaaaa...",
    ".....aaaaeeddfddddddeeaaaa.....",
    ".....aacaaedededdeeeaecaaa.....",
    ".........aaaaaaaacaaca.........",
    ".........caacacaacaaca.........",
    ".........aaaaaaaaaaaaa.........",
};
const Sprite Flare = { 31, 43, FlareColors, FlareRows };

const uint32_t GleebColors[] = {
    0xFF885AC4, 0xFF8253BD, 0xFF9466CD, 0xFF7F52B9, 0xFFA475DB, 0xFFAC7CE3,
    0xFFB281E8, 0xFF7549B0, 0xFF9E70D6, 0xFF7E50BA, 0xFF7D4EB9
};
const char* const GleebRows[] = {
    "...............abaaaaaaaa...............",
    "...............acccccccca...............",
    "...........daaaceffffecccaaa............",
    "..........accffgfgfgggggffccaa..........",
    "..........accgggggggggggffecaa..........",
    "........cccfggggggggggggffffcca.........",
    ".......dccffffefccccccceefeeeea.........",
    ".......ceegfffffcccccccfffffffa.........",
    ".......cffffffebh......abeffffcaa.......",
    ".......aeffeeeebh......abeffffcab.......",
    ".....aacgggffaa..........acffffca.......",
    ".....bacggfffcc..........acffffca.......",
    ".....acefggffcc..........acfgffccaa.....",
    ".....acefggffcc..........acffffccaa.....",
    ".....aaifffeecc..........acefefcaaa.....",
    ".....acefggffcc..........acffffccaa.....",
    ".....acegggffcc..........acffffccaa.....",
    ".....acefffffcc..........acfffeccaa.....",
    ".....aceffgfgffah......aaiefffeccaa.....",
    ".....acegggggggah......caefggffccaa.....",
    ".....aceggggggggcaaaaacfggggffeccaa.....",
    ".....aceggggggggecaaaacfggggffeccaa.....",
    ".....accfffffgfgggeeefggggfgeecccaa.....",
    ".....baceeffffffffefffffffeeeccaaaa.....",
    ".....accfgggggggggggggggggfffecccaa.....",
    ".....aacfffffgfggggggggggeeeeecccaa.....",
    ".....baefffeeeeffffgfffceeeecccccba.....",
    ".....baefffffffffggggffeeeeecccccaa.....",
    "...aaciffgffffffgggggfeefecccccccccah...",
    "...abceffffeeffffggggfeeeecccccccccah...",
    "..aeefgggfeeefefffeeeeeeecccccccccccca..",
    "..bccffffeccieeefeeeeeeeecccccccccaaaa..",
    "abcgggggeiccceeggffeccccccccccccccccccaa",
    "bjcceeicccabjfffffcccccaacccccabbcccccba",
    "bbcceiccccabbfffffcccccaacccccabbcccccab",
    "..acccaaaa.hbeieeeaaaaaabcccccah.aaaaa..",
    "..haccbhhh.hbcccccabhhhbjaaccaah.hhhhh..",
    "...aaah....hkaccccbb...bjaacccah........",
    ".............aacac.......aaaaa..........",
    ".............aaaaa.......aaaaa..........",
};
const Sprite Gleeb = { 40, 40, GleebColors, GleebRows };
