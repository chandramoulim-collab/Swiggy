# Campus Window — concept prototype

A clickable prototype for warden-approved hostel food delivery slots, built for the Food for Thought 2.0 case challenge.

**Team Athena** · Sri Krishna College of Engineering and Technology
Chandra Mouli M (Team lead) · Adithya V · Harshitha U · Nisha S

| | Link |
| --- | --- |
| Live prototype | https://chandramoulim-collab.github.io/Swiggy/ |
| Video walkthrough | https://drive.google.com/file/d/1kVLOD0bPLtmGzFrjU2sEhC3TjwKbzOKM/view?usp=sharing |
| Survey responses (18 hostel students, anonymised) | [docs/survey-responses.csv](docs/survey-responses.csv) |
| Research summary | [docs/research.md](docs/research.md) |

- **Student app:** open slot banner, restaurants and hostel essentials, batch cart with a shared delivery fee, OTP pickup, and Slot Buddy suggestions.
- **Warden console:** PIN sign-in (demo PIN `1234`), slot on/off per hostel, exam-week veg-only rule, and live batches.
- **Pickup counter:** checks the OTP and roll number for each hostel and marks the order collected.
- **Swiggy MCP layer:** every Swiggy action goes through Swiggy's Food and Instamart MCP tools. Open the **Swiggy MCP** button to see each call.

All data is sample data. Nothing is ordered or paid for.

## Files

```
index.html
css/style.css
js/swiggy-mcp.js   Swiggy MCP client and Campus Window flows
js/script.js       app state, screens and events
images/   food illustrations, favicon
docs/design-system.md
docs/research.md   survey results and simulated demand scenario
docs/survey-responses.csv   the 18 real responses, names and rooms removed
```

## Swiggy MCP integration

Campus Window uses Swiggy's MCP servers ([docs](https://mcp.swiggy.com/builders/docs/)) for everything Swiggy does: restaurants, menus, carts, orders and tracking. Campus Window adds the slot, batch and pickup layer on top.

| Campus Window step | MCP server | Tools |
| --- | --- | --- |
| Show restaurants for the hostel's pickup point | Food | `get_addresses`, `search_restaurants` |
| Open a restaurant | Food | `get_restaurant_menu` |
| Slot Buddy suggestions | Food, Instamart | `search_menu`, `search_products` |
| Checkout: one cart per restaurant, check the limit | Food, Instamart | `update_food_cart`, `get_food_cart`, `flush_food_cart`, `update_cart`, `get_cart` |
| Batch cutoff: send the orders | Food, Instamart | `place_food_order`, `checkout` |
| Order tracker | Food, Instamart | `track_food_order`, `track_order` |

Design choices that follow Builders Club rules:

- A food cart holds one restaurant, so each restaurant in a student's cart becomes its own Swiggy order.
- Orders are capped at ₹1000, so every student's order is placed separately, delivered to the hostel pickup-point address in the same slot. Campus Window groups them into a batch and handles the OTP pickup.

**Demo mode** (this site): replies are simulated from sample data using the real tool names, so nothing is ordered. **Live mode** (`SwiggyMCP.useLive(token)` in `js/swiggy-mcp.js`) sends JSON-RPC `tools/call` requests to `mcp.swiggy.com`. It needs Builders Club access and each student's OAuth sign-in, and it should run on the Campus Window backend, not in a public page.

## Run it

Open `index.html` in a browser, or publish it with GitHub Pages (Settings → Pages → Deploy from branch → main / root).
