/* =====================================================================
   Swiggy MCP client for Campus Window
   ---------------------------------------------------------------------
   Every Swiggy action in the prototype goes through SwiggyMCP.call(),
   using the real tool names from Swiggy Builders Club:
     Food server      https://mcp.swiggy.com/food
     Instamart server https://mcp.swiggy.com/im
   Docs: https://mcp.swiggy.com/builders/docs/

   MODE
   - "demo" (default on GitHub Pages): replies are simulated from the
     prototype's sample data, so nothing is ordered or paid for.
   - "live": sends JSON-RPC `tools/call` requests to mcp.swiggy.com.
     This needs Builders Club access and an OAuth 2.1 (PKCE) token for
     the signed-in user, and should run on the Campus Window backend,
     never in a public static page. It is written but not switched on.

   Builders Club rules this design follows
   - A food cart holds one restaurant, so each restaurant is its own cart.
   - Orders are capped at Rs 1000, so every student's order is a separate
     Swiggy order, delivered to the hostel pickup-point address in the
     same slot. Campus Window groups them into a batch on its side.
   ===================================================================== */
const SwiggyMCP = (() => {
  const SERVERS = { food: 'https://mcp.swiggy.com/food', im: 'https://mcp.swiggy.com/im' };
  const CART_CAP = 1000;
  let mode = 'demo';
  let token = null;            // OAuth access token (live mode, backend only)
  let rpcId = 0;
  const log = [];              // every call, newest first, for the MCP panel
  const listeners = [];

  /* ---- live transport: JSON-RPC 2.0 over HTTPS (not used in demo) ---- */
  async function live(server, tool, args) {
    const res = await fetch(SERVERS[server], {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json, text/event-stream', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ jsonrpc: '2.0', id: ++rpcId, method: 'tools/call', params: { name: tool, arguments: args } })
    });
    const json = await res.json();
    if (json.error) throw new Error(json.error.message);
    return json.result;
  }

  /* ---- demo transport: answers built from the prototype's sample data ---- */
  const ADDRESSES = {
    boys:  { id: 'addr_skcet_boys_gate_b',  addressLine: "SKCET Boys' Hostel, Gate B pickup counter", addressCategory: 'Other' },
    girls: { id: 'addr_skcet_girls_office', addressLine: "SKCET Girls' Hostel, Warden office pickup counter", addressCategory: 'Other' }
  };
  const carts = { food: null, im: [] };
  const orderId = p => `${p}${Date.now().toString().slice(-6)}${Math.floor(Math.random() * 90 + 10)}`;
  const TRACK = ['Order placed', 'Food being prepared', 'Rider at pickup point', 'Delivered to pickup counter'];

  function demo(server, tool, a) {
    if (server === 'food') switch (tool) {
      case 'get_addresses':
        return { addresses: Object.values(ADDRESSES), resolution: { defaultAddressId: ADDRESSES[a._hostel || 'boys'].id } };
      case 'search_restaurants':
        return { restaurants: R.map(r => ({ id: r.id, name: r.name, cuisines: r.cuisine, rating: r.rating, availabilityStatus: 'OPEN' })) };
      case 'get_restaurant_menu': {
        const r = R.find(x => x.id === a.restaurantId);
        return { page: 1, hasMore: false, categories: [{ title: 'Recommended', items: r.items.map(i => ({ id: i.id, name: i.n, price: i.p, isVeg: i.v })) }] };
      }
      case 'search_menu': {
        const items = Object.values(ALL).filter(i => !i.ess && (!a.vegOnly || i.v) && (!a.maxPrice || i.p < a.maxPrice));
        return { items: items.map(i => ({ id: i.id, name: i.n, price: i.p, isVeg: i.v, restaurantName: i.rest })) };
      }
      case 'flush_food_cart': carts.food = null; return { flushed: true };
      case 'update_food_cart':
        carts.food = { restaurantId: a.restaurantId, restaurantName: a.restaurantName, items: a.cartItems };
        return { restaurantName: a.restaurantName, itemCount: a.cartItems.reduce((s, c) => s + c.quantity, 0) };
      case 'get_food_cart': {
        const total = carts.food ? carts.food.items.reduce((s, c) => s + ALL[c.menu_item_id].p * c.quantity, 0) : 0;
        return { restaurantName: a.restaurantName, pricing: { item_total: total, to_pay: total } };
      }
      case 'place_food_order': return { orderId: orderId('SWG'), status: 'PLACED' };
      case 'track_food_order': return { orders: [{ orderId: a.orderId, orderStatus: TRACK[Math.min(a._stage || 0, 3)], etaText: a._stage >= 2 ? 'Arrived' : '25 mins' }] };
    }
    if (server === 'im') switch (tool) {
      case 'search_products': {
        const q = (a.query || '').toLowerCase();
        return { products: E.filter(e => !q || q.split(' ').some(w => e.n.toLowerCase().includes(w))).map(e => ({ id: e.id, name: e.n, price: e.p, inStock: true })) };
      }
      case 'update_cart': carts.im = a.items; return { itemCount: a.items.reduce((s, c) => s + c.quantity, 0) };
      case 'get_cart': {
        const total = carts.im.reduce((s, c) => s + ALL[c.productId].p * c.quantity, 0);
        return { bill: { item_total: total, to_pay: total } };
      }
      case 'checkout': return { orderId: orderId('IM'), status: 'CONFIRMED' };
      case 'track_order': return { status: TRACK[Math.min(a._stage || 0, 3)] };
    }
    throw new Error(`Unknown tool ${server}/${tool}`);
  }

  /* ---- the one entry point every feature uses ---- */
  function call(server, tool, args = {}, note = '') {
    const shown = Object.fromEntries(Object.entries(args).filter(([k]) => !k.startsWith('_')));
    const entry = { time: new Date(), server, tool, args: shown, note, ok: true, result: null };
    try {
      if (mode === 'live') throw new Error('Live calls run on the Campus Window backend, not in this page');
      entry.result = { success: true, data: demo(server, tool, args) };
    } catch (e) { entry.ok = false; entry.result = { success: false, error: e.message }; }
    log.unshift(entry);
    listeners.forEach(fn => fn(entry));
    return entry.result;
  }

  return {
    call, log, CART_CAP, SERVERS,
    address: h => ADDRESSES[h],
    get mode() { return mode; },
    onCall: fn => listeners.push(fn),
    useLive: t => { mode = 'live'; token = t; },   // backend only
    _live: live
  };
})();

/* ---- Campus Window flows built on the MCP tools ---- */
const CampusMCP = {
  loaded: {},
  // Find restaurants that deliver to a hostel's pickup point
  loadHostel(h) {
    if (this.loaded[h]) return;
    this.loaded[h] = true;
    const addr = SwiggyMCP.call('food', 'get_addresses', { _hostel: h }, 'Pickup-point address for this hostel');
    const addressId = addr.data.resolution.defaultAddressId;
    SwiggyMCP.call('food', 'search_restaurants', { addressId, query: 'dinner' }, 'Restaurants open for this slot');
  },
  openMenu(h, restaurantId) {
    SwiggyMCP.call('food', 'get_restaurant_menu', { addressId: SwiggyMCP.address(h).id, restaurantId }, 'Menu for the slot');
  },
  searchMenu(h, opts, note) {
    return SwiggyMCP.call('food', 'search_menu', { addressId: SwiggyMCP.address(h).id, ...opts }, note).data.items;
  },
  searchEssentials(h, query) {
    return SwiggyMCP.call('im', 'search_products', { addressId: SwiggyMCP.address(h).id, query }, 'Hostel essentials from Instamart').data.products;
  },
  // At checkout: build one Swiggy cart per restaurant and check the cap
  prepareCarts(h, cart) {
    const addressId = SwiggyMCP.address(h).id, groups = {}, ess = [];
    Object.entries(cart).forEach(([id, q]) => {
      const i = ALL[id];
      if (i.ess) ess.push({ productId: id, quantity: q });
      else (groups[i.rest] = groups[i.rest] || []).push({ menu_item_id: id, quantity: q });
    });
    const carts = [];
    Object.entries(groups).forEach(([name, items], n) => {
      const r = R.find(x => x.name === name);
      if (n > 0) SwiggyMCP.call('food', 'flush_food_cart', { addressId }, 'One restaurant per cart');
      SwiggyMCP.call('food', 'update_food_cart', { addressId, restaurantId: r.id, restaurantName: name, cartItems: items }, 'Your items from ' + name);
      const total = SwiggyMCP.call('food', 'get_food_cart', { addressId, restaurantName: name }, `Check total is under ₹${SwiggyMCP.CART_CAP}`).data.pricing.to_pay;
      carts.push({ server: 'food', restaurantId: r.id, restaurantName: name, items, total, ok: total <= SwiggyMCP.CART_CAP });
    });
    if (ess.length) {
      SwiggyMCP.call('im', 'update_cart', { addressId, items: ess }, 'Essentials in the same slot');
      const total = SwiggyMCP.call('im', 'get_cart', { addressId }, 'Instamart bill').data.bill.to_pay;
      carts.push({ server: 'im', restaurantName: 'Instamart', items: ess, total, ok: true });
    }
    return carts;
  },
  // At the batch cutoff: place each held cart as its own Swiggy order
  placeAtCutoff(h, carts) {
    const addressId = SwiggyMCP.address(h).id;
    return carts.map(c => {
      if (c.server === 'food') {
        SwiggyMCP.call('food', 'update_food_cart', { addressId, restaurantId: c.restaurantId, restaurantName: c.restaurantName, cartItems: c.items }, 'Restore held cart at cutoff');
        return { ...c, orderId: SwiggyMCP.call('food', 'place_food_order', { addressId, paymentMethod: 'Cash' }, 'Batch locked: order sent to ' + c.restaurantName).data.orderId };
      }
      SwiggyMCP.call('im', 'update_cart', { addressId, items: c.items }, 'Restore essentials cart');
      return { ...c, orderId: SwiggyMCP.call('im', 'checkout', { addressId }, 'Essentials order placed').data.orderId };
    });
  },
  track(h, orders, stage) {
    orders.forEach(o => o.server === 'food'
      ? SwiggyMCP.call('food', 'track_food_order', { orderId: o.orderId, _stage: stage }, 'Live status for the tracker')
      : SwiggyMCP.call('im', 'track_order', { orderId: o.orderId, addressId: SwiggyMCP.address(h).id, _stage: stage }, 'Essentials status'));
  }
};
