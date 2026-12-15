# Calendar data attribution

The month-length table in `src/core/calendar-data.ts` is derived from
[Subesh Bhandari’s Nepali-Date](https://github.com/subeshb1/Nepali-Date/blob/fa1aad703a77435b52e5330a69fd33cfbc4e8ee9/src/date-config.ts),
commit `fa1aad703a77435b52e5330a69fd33cfbc4e8ee9`.
The table was transformed from month objects to frozen arrays; no month lengths were changed.

Source SHA-256: `8a22f2494a937195c34eb9b777115ae4c3ddbfdfe6662971e32ee262c7a7c831`.

v0.1.0 used the earlier commit `2183c30ada24a7fe678a24d58a5aa61ce8cdfa85`
(SHA-256 `c540bcde46881bd0dd9c4e2953c0560687f9590b201718014410f6e353b5f9fb`);
the two differ only in BS 2084–2086.

MIT License

Copyright (c) 2020 Subesh Bhandari <subeshb1@gmail.com>

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
