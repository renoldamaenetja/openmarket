# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: cookies.spec.ts >> visitor can reject optional cookies and choice persists
- Location: tests\e2e\cookies.spec.ts:3:1

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: /reject optional/i })
    - locator resolved to <button type="button" class="cookie-secondary">Reject optional</button>
  - attempting click action
    - waiting for element to be visible, enabled and stable
    - element is visible, enabled and stable
    - scrolling into view if needed

```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - link "Skip to main content" [ref=e2] [cursor=pointer]:
    - /url: "#main-content"
  - generic [ref=e3]:
    - generic [ref=e4]: Shop independent South African businesses · Local-first marketplace
    - generic "Display accessibility settings" [ref=e5]:
      - button "Larger text" [ref=e6] [cursor=pointer]
      - button "High contrast" [ref=e7] [cursor=pointer]
  - banner [ref=e8]:
    - generic [ref=e9]:
      - link "OPENMARKET home" [ref=e11] [cursor=pointer]:
        - /url: ""
        - text: OPENMARKET.
      - navigation "Primary navigation" [ref=e12]:
        - link "Shop" [ref=e13] [cursor=pointer]:
          - /url: products
        - link "LASTCALL" [ref=e14] [cursor=pointer]:
          - /url: lastcall
        - link "Clearance" [ref=e15] [cursor=pointer]:
          - /url: unsold-stock
        - link "Requests" [ref=e16] [cursor=pointer]:
          - /url: requests
        - link "Sell" [ref=e17] [cursor=pointer]:
          - /url: supplier
      - generic [ref=e18]:
        - link "Search products" [ref=e19] [cursor=pointer]:
          - /url: products#search
        - link "Account" [ref=e23] [cursor=pointer]:
          - /url: account
        - link "Shopping cart, 0 items" [ref=e28] [cursor=pointer]:
          - /url: cart
          - generic [ref=e32]: Cart
          - generic [ref=e33]: "0"
  - main [ref=e35]:
    - generic [ref=e37]:
      - generic [ref=e38]:
        - generic [ref=e39]: Local-first South African marketplace
        - heading "Find something wonderful." [level=1] [ref=e40]
        - paragraph [ref=e41]: From skincare and artificial blooms to fashion, home décor and gadgets — discover everyday products from independent businesses, starting in Limpopo.
        - generic [ref=e42]:
          - link "Explore products" [ref=e43] [cursor=pointer]:
            - /url: products
          - link "Become a supplier" [ref=e46] [cursor=pointer]:
            - /url: supplier
        - generic [ref=e47]:
          - generic [ref=e48]: Protected checkout architecture
          - generic [ref=e52]: Area-based delivery quotes
          - generic [ref=e58]: R250 once-off supplier onboarding
      - generic [ref=e65]:
        - generic [ref=e66]: One connection
        - generic [ref=e67]: What you need.
        - generic [ref=e68]: Independent shops brought together cleanly.
    - generic [ref=e69]:
      - generic [ref=e70]:
        - generic [ref=e71]:
          - generic [ref=e72]: Selected for discovery
          - heading "Popular finds" [level=2] [ref=e73]
        - link "View all" [ref=e74] [cursor=pointer]:
          - /url: products
      - generic [ref=e77]:
        - article [ref=e78]:
          - link "Daily Glow Skincare Set, Beauty & skincare, R 325,50, sold by Demo Beauty Store" [ref=e79] [cursor=pointer]:
            - /url: products/p1
            - generic [ref=e80]:
              - img "Daily Glow Skincare Set" [ref=e81]
              - generic [ref=e82]: Popular
              - generic [ref=e83]: Sample
            - generic [ref=e84]:
              - generic [ref=e85]: Beauty & skincare
              - heading "Daily Glow Skincare Set" [level=3] [ref=e86]
              - generic [ref=e87]: Sold by Demo Beauty Store
              - generic [ref=e88]:
                - generic [ref=e89]: R 325,50
                - button "Add Daily Glow Skincare Set to cart" [ref=e90]
        - article [ref=e92]:
          - link "Everlasting Rose Bouquet, Artificial flowers, R 195,30, sold by Bloom & Home" [ref=e93] [cursor=pointer]:
            - /url: products/p2
            - generic [ref=e94]:
              - img "Everlasting Rose Bouquet" [ref=e95]
              - generic [ref=e96]: Decor pick
              - generic [ref=e97]: Sample
            - generic [ref=e98]:
              - generic [ref=e99]: Artificial flowers
              - heading "Everlasting Rose Bouquet" [level=3] [ref=e100]
              - generic [ref=e101]: Sold by Bloom & Home
              - generic [ref=e102]:
                - generic [ref=e103]: R 195,30
                - button "Add Everlasting Rose Bouquet to cart" [ref=e104]
        - article [ref=e106]:
          - link "Everyday Crossbody Bag, Bags & accessories, R 271,25, sold by Urban Finds" [ref=e107] [cursor=pointer]:
            - /url: products/p3
            - generic [ref=e108]:
              - img "Everyday Crossbody Bag" [ref=e109]
              - generic [ref=e110]: Sample
            - generic [ref=e111]:
              - generic [ref=e112]: Bags & accessories
              - heading "Everyday Crossbody Bag" [level=3] [ref=e113]
              - generic [ref=e114]: Sold by Urban Finds
              - generic [ref=e115]:
                - generic [ref=e116]: R 271,25
                - button "Add Everyday Crossbody Bag to cart" [ref=e117]
        - article [ref=e119]:
          - link "Minimal Home Vase, Home décor, R 238,70, sold by House & Haven" [ref=e120] [cursor=pointer]:
            - /url: products/p4
            - generic [ref=e121]:
              - img "Minimal Home Vase" [ref=e122]
              - generic [ref=e123]: Low stock
              - generic [ref=e124]: Sample
              - generic [ref=e125]: Only 2 left
            - generic [ref=e126]:
              - generic [ref=e127]: Home décor
              - heading "Minimal Home Vase" [level=3] [ref=e128]
              - generic [ref=e129]: Sold by House & Haven
              - generic [ref=e130]:
                - generic [ref=e131]: R 238,70
                - button "Add Minimal Home Vase to cart" [ref=e132]
        - article [ref=e134]:
          - link "Botanical Eau de Parfum, Perfumes, R 368,90, sold by Scent Studio Demo" [ref=e135] [cursor=pointer]:
            - /url: products/p5
            - generic [ref=e136]:
              - img "Botanical Eau de Parfum" [ref=e137]
              - generic [ref=e138]: Popular
              - generic [ref=e139]: Sample
            - generic [ref=e140]:
              - generic [ref=e141]: Perfumes
              - heading "Botanical Eau de Parfum" [level=3] [ref=e142]
              - generic [ref=e143]: Sold by Scent Studio Demo
              - generic [ref=e144]:
                - generic [ref=e145]: R 368,90
                - button "Add Botanical Eau de Parfum to cart" [ref=e146]
        - article [ref=e148]:
          - link "Ceramic Styling Brush Set, Hair & beauty tools, R 179,03, sold by Demo Beauty Store" [ref=e149] [cursor=pointer]:
            - /url: products/p6
            - generic [ref=e150]:
              - img "Ceramic Styling Brush Set" [ref=e151]
              - generic [ref=e152]: Sample
            - generic [ref=e153]:
              - generic [ref=e154]: Hair & beauty tools
              - heading "Ceramic Styling Brush Set" [level=3] [ref=e155]
              - generic [ref=e156]: Sold by Demo Beauty Store
              - generic [ref=e157]:
                - generic [ref=e158]: R 179,03
                - button "Add Ceramic Styling Brush Set to cart" [ref=e159]
        - article [ref=e161]:
          - link "Minimalist Wireless Earbuds, Electronics, R 455,70, sold by Tech Point Demo" [ref=e162] [cursor=pointer]:
            - /url: products/p7
            - generic [ref=e163]:
              - img "Minimalist Wireless Earbuds" [ref=e164]
              - generic [ref=e165]: Sample
            - generic [ref=e166]:
              - generic [ref=e167]: Electronics
              - heading "Minimalist Wireless Earbuds" [level=3] [ref=e168]
              - generic [ref=e169]: Sold by Tech Point Demo
              - generic [ref=e170]:
                - generic [ref=e171]: R 455,70
                - button "Add Minimalist Wireless Earbuds to cart" [ref=e172]
        - article [ref=e174]:
          - link "Woven Gift Hamper Basket, Gifts & occasions, R 162,75, sold by Bloom & Home" [ref=e175] [cursor=pointer]:
            - /url: products/p8
            - generic [ref=e176]:
              - img "Woven Gift Hamper Basket" [ref=e177]
              - generic [ref=e178]: Low stock
              - generic [ref=e179]: Sample
              - generic [ref=e180]: Only 2 left
            - generic [ref=e181]:
              - generic [ref=e182]: Gifts & occasions
              - heading "Woven Gift Hamper Basket" [level=3] [ref=e183]
              - generic [ref=e184]: Sold by Bloom & Home
              - generic [ref=e185]:
                - generic [ref=e186]: R 162,75
                - button "Add Woven Gift Hamper Basket to cart" [ref=e187]
      - paragraph [ref=e189]: Showing sample products until approved supplier listings are added to the live catalogue.
    - generic [ref=e190]:
      - generic [ref=e191]:
        - generic [ref=e192]:
          - generic [ref=e193]: Browse the marketplace
          - heading "Shop by department" [level=2] [ref=e194]
        - link "All departments" [ref=e195] [cursor=pointer]:
          - /url: products
      - generic [ref=e198]:
        - link "Beauty & skincare" [ref=e199] [cursor=pointer]:
          - /url: products?category=Beauty%20%26%20skincare
        - link "Artificial flowers" [ref=e205] [cursor=pointer]:
          - /url: products?category=Artificial%20flowers
        - link "Fashion & footwear" [ref=e211] [cursor=pointer]:
          - /url: products?category=Fashion%20%26%20footwear
        - link "Bags & accessories" [ref=e217] [cursor=pointer]:
          - /url: products?category=Bags%20%26%20accessories
        - link "Perfumes" [ref=e223] [cursor=pointer]:
          - /url: products?category=Perfumes
        - link "Home décor" [ref=e229] [cursor=pointer]:
          - /url: products?category=Home%20d%C3%A9cor
        - link "Electronics" [ref=e235] [cursor=pointer]:
          - /url: products?category=Electronics
        - link "Hair & beauty tools" [ref=e241] [cursor=pointer]:
          - /url: products?category=Hair%20%26%20beauty%20tools
      - generic [ref=e247]:
        - link "Gifts & occasions" [ref=e248] [cursor=pointer]:
          - /url: products?category=Gifts%20%26%20occasions
        - link "Toys & games" [ref=e249] [cursor=pointer]:
          - /url: products?category=Toys%20%26%20games
        - link "Stationery" [ref=e250] [cursor=pointer]:
          - /url: products?category=Stationery
        - link "Automotive" [ref=e251] [cursor=pointer]:
          - /url: products?category=Automotive
        - link "Tools & hardware" [ref=e252] [cursor=pointer]:
          - /url: products?category=Tools%20%26%20hardware
        - link "Sports & fitness" [ref=e253] [cursor=pointer]:
          - /url: products?category=Sports%20%26%20fitness
    - generic [ref=e255]:
      - link "Short-notice services LASTCALL Discover open appointment slots published by participating local service providers. Browse appointments" [ref=e256] [cursor=pointer]:
        - /url: lastcall
        - generic [ref=e257]:
          - generic [ref=e262]: Short-notice services
          - heading "LASTCALL" [level=2] [ref=e263]
          - paragraph [ref=e264]: Discover open appointment slots published by participating local service providers.
        - generic [ref=e265]: Browse appointments
      - link "Verified clearance UNSOLD STOCK Explore genuine clearance quantities from approved suppliers — no fake countdowns or inflated prices. Explore clearance" [ref=e268] [cursor=pointer]:
        - /url: unsold-stock
        - generic [ref=e269]:
          - generic [ref=e274]: Verified clearance
          - heading "UNSOLD STOCK" [level=2] [ref=e275]
          - paragraph [ref=e276]: Explore genuine clearance quantities from approved suppliers — no fake countdowns or inflated prices.
        - generic [ref=e277]: Explore clearance
    - generic [ref=e280]:
      - generic [ref=e281]:
        - generic [ref=e282]: Simple shopping
        - heading "What you need. What businesses have. One connection." [level=2] [ref=e283]
      - generic [ref=e284]:
        - generic [ref=e285]:
          - heading "Discover" [level=3] [ref=e290]
          - paragraph [ref=e291]: Browse verified, non-food durable products from independent local shops in one place.
        - generic [ref=e292]:
          - heading "Order with clarity" [level=3] [ref=e297]
          - paragraph [ref=e298]: See the exact product price and check delivery availability and fee for your area before paying.
        - generic [ref=e299]:
          - heading "Fulfilled by supplier" [level=3] [ref=e306]
          - paragraph [ref=e307]: OPENMARKET coordinates fulfilment and supports returns through our official WhatsApp care channel.
    - generic [ref=e309]:
      - generic [ref=e310]:
        - generic [ref=e311]: Can't find what you need?
        - heading "Post a customer request" [level=2] [ref=e312]
        - paragraph [ref=e313]: Tell matching suppliers what you're looking for, your budget and general town. Your street address is never shared publicly.
      - link "Submit a request" [ref=e314] [cursor=pointer]:
        - /url: requests
  - contentinfo [ref=e317]:
    - generic [ref=e318]:
      - generic [ref=e319]:
        - link "OPENMARKET." [ref=e320] [cursor=pointer]:
          - /url: ""
        - paragraph [ref=e321]: What you need. What businesses have. One connection. Starting locally in Limpopo with a nationwide South African vision.
        - generic [ref=e322]: Development build. Live customer payments, supplier payouts and courier bookings are disabled until verified provider integrations are connected.
      - navigation "Marketplace links" [ref=e323]:
        - heading "Explore" [level=2] [ref=e324]
        - link "Shop products" [ref=e325] [cursor=pointer]:
          - /url: products
        - link "LASTCALL slots" [ref=e326] [cursor=pointer]:
          - /url: lastcall
        - link "UNSOLD STOCK" [ref=e327] [cursor=pointer]:
          - /url: unsold-stock
        - link "Customer requests" [ref=e328] [cursor=pointer]:
          - /url: requests
        - link "Sell on OPENMARKET" [ref=e329] [cursor=pointer]:
          - /url: supplier
        - link "My account" [ref=e330] [cursor=pointer]:
          - /url: account
      - generic [ref=e331]:
        - heading "Legal & help" [level=2] [ref=e332]
        - navigation "Legal and help links" [ref=e333]:
          - link "Privacy Policy" [ref=e334] [cursor=pointer]:
            - /url: privacy
          - link "POPIA & your rights" [ref=e335] [cursor=pointer]:
            - /url: popia
          - link "Terms & Conditions" [ref=e336] [cursor=pointer]:
            - /url: terms
          - link "Cookie Policy" [ref=e337] [cursor=pointer]:
            - /url: cookies
          - link "PAIA information" [ref=e338] [cursor=pointer]:
            - /url: paia
          - link "Contact & privacy" [ref=e339] [cursor=pointer]:
            - /url: contact
          - link "Marketplace policies" [ref=e340] [cursor=pointer]:
            - /url: policies
          - link "Returns & refunds" [ref=e341] [cursor=pointer]:
            - /url: returns
          - link "Supplier termination" [ref=e342] [cursor=pointer]:
            - /url: supplier/termination
      - generic [ref=e343]: © 2026 OPENMARKET. All rights reserved.
  - alert [ref=e344]
  - region "Cookie preferences" [ref=e345]:
    - generic [ref=e346]:
      - strong [ref=e347]: We respect your privacy
      - paragraph [ref=e348]:
        - text: OPENMARKET uses essential storage to keep the website secure and working. Optional analytics and marketing cookies are currently off. Read our
        - link "Cookie Policy" [ref=e349] [cursor=pointer]:
          - /url: cookies
        - text: and
        - link "Privacy Policy" [ref=e350] [cursor=pointer]:
          - /url: privacy
        - text: .
    - generic [ref=e351]:
      - button "Reject optional" [ref=e352] [cursor=pointer]
      - button "Cookie settings" [ref=e353] [cursor=pointer]
      - button "Save essential only" [ref=e354] [cursor=pointer]
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | 
  3  | test('visitor can reject optional cookies and choice persists', async ({ page }) => {
  4  |   await page.goto('/');
  5  |   const banner = page.getByRole('region', { name: /cookie preferences/i });
  6  |   await expect(banner).toBeVisible();
> 7  |   await page.getByRole('button', { name: /reject optional/i }).click();
     |                                                                ^ Error: locator.click: Test timeout of 30000ms exceeded.
  8  |   await expect(banner).toHaveCount(0);
  9  |   const stored = await page.evaluate(() => localStorage.getItem('openmarket-cookie-preferences-v1'));
  10 |   expect(stored).toBeTruthy();
  11 |   expect(JSON.parse(stored!).analytics).toBe(false);
  12 |   expect(JSON.parse(stored!).marketing).toBe(false);
  13 |   await page.reload();
  14 |   await expect(page.getByRole('button', { name: /cookie settings/i })).toBeVisible();
  15 | });
  16 | 
  17 | test('visitor can reopen cookie settings', async ({ page }) => {
  18 |   await page.goto('/');
  19 |   await page.getByRole('button', { name: /reject optional/i }).click();
  20 |   await page.getByRole('button', { name: /cookie settings/i }).click();
  21 |   await expect(page.getByText(/analytics cookies/i)).toBeVisible();
  22 | });
  23 | 
```