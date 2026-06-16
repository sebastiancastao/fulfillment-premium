"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ChefHat,
  Clock3,
  History,
  LayoutDashboard,
  MapPin,
  Minus,
  PackageCheck,
  Phone,
  Plus,
  ShoppingCart,
  Store,
  Trash2,
  Truck,
  Utensils,
} from "lucide-react";
import {
  ACTIVE_DELIVERIES,
  BASE_TICKETS,
  COURIERS,
  HISTORY,
  PRODUCTS,
  SLOTS,
  STAGE_DESC,
  STAGE_LABELS,
  STAGE_OFFSETS,
  type CartLine,
  type KitchenTicket,
  type Order,
  type Product,
  type Screen,
  type ThemeName,
} from "./data";

const SHIPPING = 18000;

type PersistedState = {
  cart?: CartLine[];
  theme?: ThemeName;
  order?: Order;
  progress?: number;
  slot?: string;
};

function formatCop(value: number) {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

function initialOf(name: string) {
  return name.trim().charAt(0).toUpperCase();
}

function stageIndex(progress: number) {
  if (progress >= 1) return 4;
  if (progress >= 0.6) return 3;
  if (progress >= 0.45) return 2;
  if (progress >= 0.15) return 1;
  return 0;
}

function formatClock(ms: number) {
  return new Date(ms).toLocaleTimeString("es-ES", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function clamp(value: number, min = 0, max = 1) {
  return Math.max(min, Math.min(max, value));
}

function routePoint(t: number) {
  const points = [
    [64, 330],
    [125, 270],
    [180, 210],
    [265, 160],
    [332, 70],
  ];
  const scaled = clamp(t) * (points.length - 1);
  const index = Math.min(points.length - 2, Math.floor(scaled));
  const local = scaled - index;
  const [x1, y1] = points[index];
  const [x2, y2] = points[index + 1];

  return [x1 + (x2 - x1) * local, y1 + (y2 - y1) * local];
}

export default function NoirApp() {
  const [screen, setScreen] = useState<Screen>("mercado");
  const [theme, setTheme] = useState<ThemeName>("obsidian");
  const [category, setCategory] = useState("Todo");
  const [cart, setCart] = useState<CartLine[]>([]);
  const [selectedId, setSelectedId] = useState("p1");
  const [qty, setQty] = useState(1);
  const [order, setOrder] = useState<Order | null>(null);
  const [progress, setProgress] = useState(0);
  const [slot, setSlot] = useState("19:00 - 20:00");
  const [tickets, setTickets] = useState<KitchenTicket[]>(() => BASE_TICKETS.map((ticket) => ({ ...ticket })));
  const [toast, setToast] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const gridAnchor = useRef<HTMLDivElement | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const productsById = useMemo(() => new Map(PRODUCTS.map((product) => [product.id, product])), []);
  const categories = useMemo(() => ["Todo", ...Array.from(new Set(PRODUCTS.map((product) => product.cat)))], []);
  const selected = productsById.get(selectedId) ?? PRODUCTS[0];
  const filteredProducts = category === "Todo" ? PRODUCTS : PRODUCTS.filter((product) => product.cat === category);
  const cartItems = cart.flatMap((line) => {
    const product = productsById.get(line.id);
    return product ? [{ product, qty: line.qty }] : [];
  });
  const subtotal = cartItems.reduce((total, item) => total + item.product.price * item.qty, 0);
  const cartCount = cart.reduce((total, item) => total + item.qty, 0);
  const activeStageIndex = stageIndex(progress);
  const placedAt = order?.placedAt ?? Date.now();
  const etaMin = Math.max(0, Math.round((1 - progress) * 40));
  const etaText = progress >= 1 ? "Entregado" : etaMin <= 1 ? "Casi listo" : `${etaMin} min`;
  const etaClock = formatClock(placedAt + 40 * 60000);
  const routeProgress = clamp((progress - 0.6) / 0.35);
  const [routeX, routeY] = routePoint(routeProgress);
  const isOps = screen === "cocina" || screen === "repartos";

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("noir_state") || "{}") as PersistedState;

      if (Array.isArray(saved.cart)) setCart(saved.cart);
      if (saved.theme === "obsidian" || saved.theme === "esmeralda") setTheme(saved.theme);
      if (saved.order && Array.isArray(saved.order.items)) setOrder(saved.order);
      if (typeof saved.progress === "number") setProgress(clamp(saved.progress));
      if (typeof saved.slot === "string" && SLOTS.includes(saved.slot)) setSlot(saved.slot);
    } catch {
      localStorage.removeItem("noir_state");
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;

    localStorage.setItem(
      "noir_state",
      JSON.stringify({
        cart,
        theme,
        order,
        progress,
        slot,
      }),
    );
  }, [cart, hydrated, order, progress, slot, theme]);

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((current) => (order && current < 1 ? Math.min(1, current + 0.012) : current));
    }, 1000);

    return () => clearInterval(timer);
  }, [order]);

  useEffect(() => {
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  function notify(message: string) {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }

  function go(next: Screen) {
    setScreen(next);
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function scrollGrid() {
    gridAnchor.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function openProduct(productId: string) {
    setSelectedId(productId);
    setQty(1);
    go("producto");
  }

  function addToCart(productId: string, amount = 1) {
    setCart((current) => {
      const existing = current.find((item) => item.id === productId);
      if (existing) {
        return current.map((item) => (item.id === productId ? { ...item, qty: item.qty + amount } : item));
      }

      return [...current, { id: productId, qty: amount }];
    });

    notify(`${productsById.get(productId)?.name ?? "Producto"} · añadido al carrito`);
  }

  function changeQty(productId: string, delta: number) {
    setCart((current) =>
      current
        .map((item) => (item.id === productId ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0),
    );
  }

  function removeItem(productId: string) {
    setCart((current) => current.filter((item) => item.id !== productId));
  }

  function placeOrder() {
    if (!cart.length) return;

    const newOrder: Order = {
      id: `NR-${2310 + Math.floor(Math.random() * 60)}`,
      items: cart.map((item) => ({ ...item })),
      total: subtotal + SHIPPING,
      placedAt: Date.now(),
      slot,
    };

    setOrder(newOrder);
    setProgress(0);
    setCart([]);
    go("seguimiento");
    notify("Pedido confirmado · preparando tu mesa");
  }

  function reorder(label: string) {
    notify(`${label} · selección guardada para repetir`);
  }

  function advanceTicket(ticketId: string) {
    setTickets((current) =>
      current.map((ticket) => (ticket.id === ticketId ? { ...ticket, col: Math.min(3, ticket.col + 1) } : ticket)),
    );
  }

  const stages = STAGE_LABELS.map((label, index) => ({
    label,
    desc: STAGE_DESC[index],
    time: formatClock(placedAt + STAGE_OFFSETS[index] * 60000),
    done: index < activeStageIndex,
    current: index === activeStageIndex,
  }));

  const orders = [
    ...(order
      ? [
          {
            id: order.id,
            day: "Hoy",
            month: "",
            status: STAGE_LABELS[activeStageIndex],
            summary: order.items
              .map((item) => productsById.get(item.id)?.name)
              .filter(Boolean)
              .join(" · "),
            count: order.items.reduce((total, item) => total + item.qty, 0),
            total: order.total,
            active: true,
          },
        ]
      : []),
    ...HISTORY.map((historyOrder) => ({ ...historyOrder, active: false })),
  ];

  const kitchenColumns = ["Recibidos", "En fogones", "Emplatado", "Listo para reparto"].map((title, col) => {
    let allTickets = tickets.map((ticket) => ({ ...ticket, tag: "En cola", mine: false }));

    if (order && progress < 1 && activeStageIndex >= 1) {
      const myCol = activeStageIndex === 1 ? 1 : activeStageIndex === 2 ? 2 : 3;
      const myDish = order.items
        .map((item) => productsById.get(item.id)?.name)
        .filter(Boolean)
        .slice(0, 2)
        .join(" · ");

      allTickets = [
        {
          id: "mine",
          code: order.id,
          dish: myDish,
          customer: "Tu pedido",
          mins: "en curso",
          col: myCol,
          tag: "Tuyo",
          mine: true,
        },
        ...allTickets,
      ];
    }

    const columnTickets = allTickets.filter((ticket) => ticket.col === col);
    return { title, tickets: columnTickets };
  });

  const ticketTotal = kitchenColumns.reduce((total, column) => total + column.tickets.length, 0);

  return (
    <div className="noir-shell" data-theme={theme}>
      {isOps ? (
        <OpsHeader screen={screen} go={go} />
      ) : (
        <CustomerHeader
          cartCount={cartCount}
          go={go}
          screen={screen}
          setTheme={setTheme}
          theme={theme}
        />
      )}

      <main className="screen-shell" key={screen}>
        {screen === "mercado" && (
          <>
            <section className="market-hero">
              <img alt="Caviar de Esturión del Pacífico" className="market-hero__image" src="/assets/raw-01.png" />
              <div className="market-hero__shade" />
              <div className="market-hero__content">
                <div className="eyebrow">
                  <span />
                  Entrega en frío · el mismo día
                </div>
                <h1>
                  La despensa de quienes saben <em>comer bien.</em>
                </h1>
                <p>
                  Caviar del Pacífico, café de subasta, mar del Pacífico y cacao fino de aroma seleccionados para llegar
                  con cadena de frío a tu mesa en Bogotá.
                </p>
                <div className="hero-actions">
                  <button className="button button--primary" onClick={scrollGrid} type="button">
                    <Store size={17} />
                    Explorar mercado
                  </button>
                  <button className="button button--ghost" onClick={() => go("cocina")} type="button">
                    <ChefHat size={17} />
                    Cocina en vivo
                  </button>
                </div>
                <div className="hero-metrics" aria-label="Metricas de servicio">
                  <Metric label="Productores" value="120+" />
                  <Metric label="Ventana" value="2 h" />
                  <Metric label="Valoracion" value="4.98" />
                </div>
              </div>
            </section>

            <section className="market-section" ref={gridAnchor}>
              <div className="section-heading">
                <div>
                  <p className="section-kicker">El mercado</p>
                  <h2>Productos seleccionados</h2>
                </div>
                <div className="category-bar" aria-label="Categorias">
                  {categories.map((cat) => (
                    <button
                      className={`pill ${category === cat ? "is-active" : ""}`}
                      key={cat}
                      onClick={() => setCategory(cat)}
                      type="button"
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="product-grid">
                {filteredProducts.map((product) => (
                  <ProductCard addToCart={addToCart} key={product.id} openProduct={openProduct} product={product} />
                ))}
              </div>
            </section>
          </>
        )}

        {screen === "producto" && (
          <section className="detail-section">
            <button className="link-button" onClick={() => go("mercado")} type="button">
              <ArrowLeft size={16} />
              Volver al mercado
            </button>

            <div className="product-detail">
              <div className="detail-media">
                <img alt={selected.name} src={selected.img} />
                <span>{selected.cat}</span>
              </div>

              <div className="detail-copy">
                <h1>{selected.name}</h1>
                <p className="muted">{selected.origin}</p>
                <div className="price-row">
                  <strong>{formatCop(selected.price)}</strong>
                  <span>{selected.unit}</span>
                </div>
                <p>{selected.desc}</p>
                <div className="pairing-box">
                  <span>Maridaje</span>
                  <p>{selected.pairing}</p>
                </div>
                <div className="spec-grid">
                  <Spec label="Origen" value={selected.region} />
                  <Spec label="Formato" value={selected.format} />
                  <Spec label="Conservación" value={selected.keep} />
                </div>
                <div className="purchase-row">
                  <Stepper dec={() => setQty((current) => Math.max(1, current - 1))} inc={() => setQty((current) => current + 1)} value={qty} />
                  <button className="button button--primary button--stretch" onClick={() => addToCart(selected.id, qty)} type="button">
                    <ShoppingCart size={17} />
                    Añadir · {formatCop(selected.price * qty)}
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        {screen === "carrito" && (
          <section className="cart-section">
            <h1>Tu pedido</h1>
            {cartItems.length ? (
              <div className="cart-layout">
                <div className="cart-list">
                  {cartItems.map(({ product, qty: itemQty }) => (
                    <div className="cart-line" key={product.id}>
                      <div className="cart-line__thumb">
                        <img alt={product.name} src={product.img} />
                      </div>
                      <div className="cart-line__copy">
                        <span>{product.cat}</span>
                        <strong>{product.name}</strong>
                        <small>
                          {formatCop(product.price)} {product.unit}
                        </small>
                      </div>
                      <Stepper
                        dec={() => changeQty(product.id, -1)}
                        inc={() => changeQty(product.id, 1)}
                        value={itemQty}
                      />
                      <strong className="line-total">{formatCop(product.price * itemQty)}</strong>
                      <button className="icon-button" onClick={() => removeItem(product.id)} type="button" aria-label={`Quitar ${product.name}`}>
                        <Trash2 size={18} />
                      </button>
                    </div>
                  ))}

                  <button className="link-button" onClick={() => go("mercado")} type="button">
                    <ArrowLeft size={16} />
                    Seguir explorando
                  </button>
                </div>

                <aside className="checkout-panel">
                  <p className="section-kicker">Resumen</p>
                  <SummaryRow label="Subtotal" value={formatCop(subtotal)} />
                  <SummaryRow label="Entrega en frío" value={formatCop(SHIPPING)} />
                  <SummaryRow label="Estuche de regalo" value="Incluido" accent />
                  <div className="summary-total">
                    <span>Total</span>
                    <strong>{formatCop(subtotal + SHIPPING)}</strong>
                  </div>

                  <p className="checkout-label">Franja de entrega · hoy</p>
                  <div className="slot-grid">
                    {SLOTS.map((value) => (
                      <button
                        className={`slot ${slot === value ? "is-active" : ""}`}
                        key={value}
                        onClick={() => setSlot(value)}
                        type="button"
                      >
                        {value}
                      </button>
                    ))}
                  </div>

                  <div className="address-box">
                    <MapPin size={17} />
                    <div>
                      <strong>Carrera 11 # 93-45, El Chico</strong>
                      <span>Bogotá · Portería hasta las 22:00</span>
                    </div>
                  </div>

                  <button className="button button--primary button--full" onClick={placeOrder} type="button">
                    <PackageCheck size={17} />
                    Confirmar pedido
                  </button>
                  <p className="secure-note">Pago seguro · Cancela hasta la preparación</p>
                </aside>
              </div>
            ) : (
              <div className="empty-state">
                <h2>Tu carrito está vacío</h2>
                <p>Aún no has elegido nada de nuestra despensa.</p>
                <button className="button button--primary" onClick={() => go("mercado")} type="button">
                  <Store size={17} />
                  Explorar el mercado
                </button>
              </div>
            )}
          </section>
        )}

        {screen === "seguimiento" && (
          <section className="tracking-section">
            {order ? (
              <>
                <div className="tracking-head">
                  <div>
                    <p className="section-kicker">Pedido {order.id}</p>
                    <h1>{STAGE_LABELS[activeStageIndex]}</h1>
                  </div>
                  <div className="eta-box">
                    <span>Llega aprox.</span>
                    <strong>{etaText}</strong>
                    <small>A las {etaClock}</small>
                  </div>
                </div>

                <div className="tracking-layout">
                  <div>
                    <div className="stage-list">
                      {stages.map((stage, index) => (
                        <div className="stage-item" key={stage.label}>
                          <div className="stage-rail">
                            <span className={`stage-dot ${stage.done ? "is-done" : ""} ${stage.current ? "is-current" : ""}`}>
                              {stage.done ? "✓" : ""}
                            </span>
                            {index < stages.length - 1 && <span className={`stage-line ${stage.done ? "is-done" : ""}`} />}
                          </div>
                          <div className="stage-copy">
                            <strong className={stage.done || stage.current ? "" : "is-muted"}>{stage.label}</strong>
                            <p>{stage.desc}</p>
                            <small>{stage.time}</small>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="courier-card">
                      <span className="avatar">M</span>
                      <div>
                        <strong>Mateo Restrepo</strong>
                        <p>Furgón refrigerado · 4.98</p>
                      </div>
                      <button className="icon-button icon-button--ring" type="button" aria-label="Llamar repartidor">
                        <Phone size={17} />
                      </button>
                    </div>
                  </div>

                  <DeliveryMap routeProgress={routeProgress} routeX={routeX} routeY={routeY} />
                </div>

                <div className="tracking-actions">
                  <button className="button button--ghost" onClick={() => go("pedidos")} type="button">
                    <History size={17} />
                    Ver mis pedidos
                  </button>
                  <button className="button button--ghost" onClick={() => go("cocina")} type="button">
                    <ChefHat size={17} />
                    Ver cocina
                  </button>
                </div>
              </>
            ) : (
              <div className="empty-state">
                <h2>No hay pedido activo</h2>
                <p>Cuando confirmes un pedido, el seguimiento aparecerá aquí.</p>
                <button className="button button--primary" onClick={() => go("mercado")} type="button">
                  <Store size={17} />
                  Ir al mercado
                </button>
              </div>
            )}
          </section>
        )}

        {screen === "pedidos" && (
          <section className="orders-section">
            <h1>Mis pedidos</h1>
            <div className="orders-list">
              {orders.map((item) => (
                <div className="order-card" key={item.id}>
                  <div className="order-date">
                    <strong>{item.day}</strong>
                    <span>{item.month}</span>
                  </div>
                  <div className="order-copy">
                    <p>
                      <span>{item.id}</span>
                      <small className={item.active ? "status status--active" : "status"}>{item.status}</small>
                    </p>
                    <strong>{item.summary}</strong>
                    <small>{item.count} productos</small>
                  </div>
                  <strong className="order-total">{formatCop(item.total)}</strong>
                  <button
                    className="button button--ghost"
                    onClick={() => (item.active ? go("seguimiento") : reorder(item.id))}
                    type="button"
                  >
                    {item.active ? <Truck size={17} /> : <ShoppingCart size={17} />}
                    {item.active ? "Seguir" : "Repetir"}
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {screen === "cocina" && (
          <section className="ops-section">
            <div className="ops-heading">
              <div>
                <h1>Cola de preparación</h1>
                <p>Flujo de estaciones, tiempos recientes y pedidos destacados.</p>
              </div>
              <div className="ops-metrics">
                <Metric label="En curso" value={ticketTotal.toString()} />
                <Metric label="Chefs activos" value="7" />
              </div>
            </div>

            <div className="kitchen-board">
              {kitchenColumns.map((column) => (
                <div className="kitchen-column" key={column.title}>
                  <div className="column-head">
                    <span>{column.title}</span>
                    <strong>{column.tickets.length}</strong>
                  </div>
                  <div className="ticket-stack">
                    {column.tickets.map((ticket) => (
                      <button
                        className={`ticket-card ${ticket.mine ? "is-mine" : ""}`}
                        disabled={ticket.mine}
                        key={ticket.id}
                        onClick={() => advanceTicket(ticket.id)}
                        type="button"
                      >
                        <span>
                          <strong>{ticket.code}</strong>
                          <small>{ticket.mins}</small>
                        </span>
                        <p>{ticket.dish}</p>
                        <span className="ticket-foot">
                          <small>{ticket.customer}</small>
                          <em>{ticket.tag}</em>
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {screen === "repartos" && (
          <section className="ops-section">
            <h1>Gestión de repartos</h1>
            <div className="delivery-layout">
              <div>
                <p className="section-kicker">Flota</p>
                <div className="courier-list">
                  {COURIERS.map((courier) => (
                    <div className="fleet-card" key={courier.name}>
                      <span className="avatar">{courier.initial}</span>
                      <div>
                        <strong>{courier.name}</strong>
                        <p>
                          {courier.vehicle} · {courier.zone}
                        </p>
                      </div>
                      <div className="fleet-status">
                        <span className={courier.status === "En ruta" ? "status status--active" : "status"}>
                          {courier.status}
                        </span>
                        <small>{courier.detail}</small>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="delivery-panel">
                <MiniMap />
                <div className="active-deliveries">
                  <p className="section-kicker">Entregas activas</p>
                  {ACTIVE_DELIVERIES.map((delivery) => (
                    <div className="delivery-row" key={delivery.code}>
                      <div>
                        <span>
                          {delivery.code} · {delivery.courier}
                        </span>
                        <strong>{delivery.eta}</strong>
                      </div>
                      <div className="progress-bar">
                        <span style={{ width: `${delivery.pct}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      {toast && (
        <button className="toast" onClick={() => setToast(null)} type="button">
          <span />
          {toast}
        </button>
      )}
    </div>
  );
}

function CustomerHeader({
  cartCount,
  go,
  screen,
  setTheme,
  theme,
}: {
  cartCount: number;
  go: (screen: Screen) => void;
  screen: Screen;
  setTheme: (theme: ThemeName) => void;
  theme: ThemeName;
}) {
  return (
    <header className="site-header">
      <div className="header-inner">
        <button className="brand" onClick={() => go("mercado")} type="button">
          <strong>
            N<span>O</span>IR
          </strong>
          <small>Provisiones selectas</small>
        </button>

        <nav className="main-nav" aria-label="Navegación principal">
          <button className={`nav-button ${screen === "mercado" ? "is-active" : ""}`} onClick={() => go("mercado")} type="button">
            Mercado
          </button>
          <button className={`nav-button ${screen === "pedidos" ? "is-active" : ""}`} onClick={() => go("pedidos")} type="button">
            Mis pedidos
          </button>
        </nav>

        <div className="header-actions">
          <div className="theme-switch" aria-label="Tema visual">
            <button className={theme === "obsidian" ? "is-active" : ""} onClick={() => setTheme("obsidian")} type="button">
              Obsidiana
            </button>
            <button className={theme === "esmeralda" ? "is-active" : ""} onClick={() => setTheme("esmeralda")} type="button">
              Esmeralda
            </button>
          </div>

          <button className="cart-button" onClick={() => go("carrito")} type="button">
            <ShoppingCart size={16} />
            Carrito
            {cartCount > 0 && <span>{cartCount}</span>}
          </button>

          <button className="ops-link" onClick={() => go("cocina")} type="button">
            Operaciones
          </button>
        </div>
      </div>
    </header>
  );
}

function OpsHeader({ go, screen }: { go: (screen: Screen) => void; screen: Screen }) {
  return (
    <header className="site-header">
      <div className="header-inner header-inner--ops">
        <div className="ops-brand">
          <strong>
            N<span>O</span>IR
          </strong>
          <i />
          <small>Consola de operaciones</small>
        </div>

        <nav className="main-nav" aria-label="Navegación operacional">
          <button className={`nav-button ${screen === "cocina" ? "is-active" : ""}`} onClick={() => go("cocina")} type="button">
            Cocina
          </button>
          <button className={`nav-button ${screen === "repartos" ? "is-active" : ""}`} onClick={() => go("repartos")} type="button">
            Repartos
          </button>
        </nav>

        <button className="cart-button" onClick={() => go("mercado")} type="button">
          <ArrowLeft size={16} />
          Volver a tienda
        </button>
      </div>
    </header>
  );
}

function ProductCard({
  addToCart,
  openProduct,
  product,
}: {
  addToCart: (productId: string, amount?: number) => void;
  openProduct: (productId: string) => void;
  product: Product;
}) {
  return (
    <article className="product-card" onClick={() => openProduct(product.id)}>
      <img alt={product.name} src={product.img} />
      <div className="product-card__shade" />
      <div className="product-card__top">
        <span>{product.cat}</span>
        <small>{product.origin}</small>
      </div>
      <div className="product-card__bottom">
        <h3>{product.name}</h3>
        <div>
          <p>
            <strong>{formatCop(product.price)}</strong>
            <span>{product.unit}</span>
          </p>
          <button
            className="add-button"
            onClick={(event) => {
              event.stopPropagation();
              addToCart(product.id, 1);
            }}
            type="button"
          >
            <Plus size={15} />
            Añadir
          </button>
        </div>
      </div>
    </article>
  );
}

function Stepper({ dec, inc, value }: { dec: () => void; inc: () => void; value: number }) {
  return (
    <div className="stepper">
      <button onClick={dec} type="button" aria-label="Reducir cantidad">
        <Minus size={15} />
      </button>
      <span>{value}</span>
      <button onClick={inc} type="button" aria-label="Aumentar cantidad">
        <Plus size={15} />
      </button>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="metric">
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  );
}

function Spec({ label, value }: { label: string; value: string }) {
  return (
    <div className="spec">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function SummaryRow({ accent, label, value }: { accent?: boolean; label: string; value: string }) {
  return (
    <div className="summary-row">
      <span>{label}</span>
      <strong className={accent ? "is-accent" : ""}>{value}</strong>
    </div>
  );
}

function DeliveryMap({ routeProgress, routeX, routeY }: { routeProgress: number; routeX: number; routeY: number }) {
  return (
    <div className="delivery-map">
      <svg viewBox="0 0 400 400" aria-label="Ruta de reparto">
        <g stroke="var(--hair)" strokeWidth="1" fill="none">
          <path d="M0 90 H400 M0 200 H400 M0 310 H400 M70 0 V400 M180 0 V400 M300 0 V400" />
        </g>
        <g stroke="rgba(255,255,255,.05)" strokeWidth="6" fill="none" strokeLinecap="round">
          <path d="M70 0 V400 M0 200 H400" />
        </g>
        <path
          d="M64 330 C 120 300, 120 230, 180 210 S 280 170, 300 96 L 332 70"
          fill="none"
          stroke="var(--hair)"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M64 330 C 120 300, 120 230, 180 210 S 280 170, 300 96 L 332 70"
          fill="none"
          pathLength="1"
          stroke="var(--gold)"
          strokeDasharray={`${routeProgress} 1`}
          strokeLinecap="round"
          strokeWidth="3"
        />
        <rect x="54" y="320" width="20" height="20" rx="2" fill="var(--bg)" stroke="var(--gold)" strokeWidth="1.5" />
        <circle className="pulse" cx="332" cy="70" r="13" fill="none" stroke="var(--gold)" strokeWidth="1.5" />
        <circle cx="332" cy="70" r="5" fill="var(--gold)" />
        <circle cx={routeX} cy={routeY} r="8" fill="var(--gold2)" stroke="var(--bg)" strokeWidth="3" />
      </svg>
      <span className="map-origin">Cocina NOIR</span>
      <span className="map-destination">Tu mesa</span>
    </div>
  );
}

function MiniMap() {
  return (
    <div className="mini-map">
      <svg viewBox="0 0 400 300" aria-label="Mapa operacional de repartos">
        <g stroke="var(--hair)" strokeWidth="1" fill="none">
          <path d="M0 70 H400 M0 150 H400 M0 230 H400 M90 0 V300 M200 0 V300 M310 0 V300" />
        </g>
        <circle cx="200" cy="150" r="6" fill="none" stroke="var(--gold)" strokeWidth="1.5" />
        <circle cx="200" cy="150" r="2.5" fill="var(--gold)" />
        <circle cx="110" cy="90" r="5" fill="var(--gold2)" />
        <circle cx="300" cy="120" r="5" fill="var(--gold2)" />
        <circle cx="150" cy="220" r="5" fill="var(--gold2)" />
        <circle cx="280" cy="230" r="5" fill="var(--muted)" />
        <path d="M200 150 L110 90 M200 150 L300 120 M200 150 L150 220" stroke="var(--line)" strokeWidth="1.5" strokeDasharray="3 4" fill="none" />
      </svg>
      <span>Bogotá · zona norte</span>
    </div>
  );
}
