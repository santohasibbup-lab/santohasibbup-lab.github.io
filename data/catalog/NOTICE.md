# Official Circular Catalog Sources & Attribution

## 1. Bangladesh Bank Official Circular Catalog (2000-2025)
- **Source:** `NayemHasanLoLMan/Download-and-Read-Scripts` (`bb_circulars.json`)
- **License:** MIT License
- **Copyright:** Copyright (c) 2025 Hasan Mahmood
- **Contents:** 4,489 official Bangladesh Bank circular metadata entries (titles, dates, direct `bb.org.bd` English & Bangla PDF links).
- **Note:** Raw PDFs from `bb.org.bd` are not scraped or mirrored automatically because `bb.org.bd` enforces a WAF gate on automated requests. Users can click through directly to the official `bb.org.bd` PDF links or attach local PDFs byte-for-byte with `npm.cmd run attach:pdf`.

```text
MIT License

Copyright (c) 2025 Hasan Mahmood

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
```

## 2. Live Official BFIU Portal (2002-2026)
- **Source:** Bangladesh Financial Intelligence Unit (`https://www.bfiu.org.bd/`)
- **Pages:** `/index.php/legislation/circular` and `/index.php/legislation/circularLetter`
- **Access:** Publicly open (`robots.txt`: `Disallow:` empty, HTTP 200 direct PDF access).
- **Vaulting:** Compact official PDFs (up to 1.5 MB each, 20 MB vault budget) are stored byte-for-byte with SHA-256 verification. Larger official PDFs link directly to `bfiu.org.bd`.
