"use client";

import { useState } from "react";

const products = [
  { name: "Fruit Soda", price: 35, stock: 24, emoji: "🥤" },
  { name: "Graham Balls", price: 20, stock: 18, emoji: "🍘" },
  { name: "Mini Donuts", price: 30, stock: 12, emoji: "🍩" },
];

const MANAGER_CODE = "3626";

type Sale = {
  id: number;
  cashier: string;
  items: string[];
  total: number;
  createdAt: string;
  voided: boolean;
};

const buttonStyle = {
  border: 0,
  borderRadius: 10,
  padding: "12px 16px",
  background: "#6c4cff",
  color: "white",
  cursor: "pointer",
};

export default function POSPage() {
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [loggedIn, setLoggedIn] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [cart, setCart] = useState<Record<string, number>>({});
  const [sales, setSales] = useState<Sale[]>([]);
  const [message, setMessage] = useState("");

  const total = products.reduce(
    (sum, product) => sum + product.price * (cart[product.name] || 0),
    0,
  );

  function login() {
    if (!name.trim()) {
      setLoginError("Enter the cashier name.");
      return;
    }
    if (password !== "1234") {
      setLoginError("Incorrect cashier password.");
      return;
    }
    setLoginError("");
    setLoggedIn(true);
  }

  function completeSale() {
    if (!total) return;

    const items = products
      .filter((product) => cart[product.name])
      .map((product) => `${cart[product.name]} × ${product.name}`);

    setSales((current) => [
      {
        id: Date.now(),
        cashier: name.trim(),
        items,
        total,
        createdAt: new Date().toLocaleString(),
        voided: false,
      },
      ...current,
    ]);
    setCart({});
    setMessage("Sale completed.");
  }

  function voidSale(saleId: number) {
    const code = window.prompt("Manager code required to void this sale:");
    if (code === null) return;
    if (code !== MANAGER_CODE) {
      setMessage("Incorrect manager code. Sale was not changed.");
      return;
    }

    setSales((current) =>
      current.map((sale) =>
        sale.id === saleId ? { ...sale, voided: true } : sale,
      ),
    );
    setMessage("Sale voided by manager. The record remains in history.");
  }

  if (!loggedIn) {
    return (
      <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "#f6f0ff", fontFamily: "Arial, sans-serif", padding: 20 }}>
        <section style={{ width: "min(100%, 380px)", padding: 32, borderRadius: 20, background: "white", boxShadow: "0 12px 40px #6d4aff20" }}>
          <h1 style={{ color: "#6c4cff", marginTop: 0 }}>Snack POS</h1>
          <label style={{ display: "block", marginBottom: 16 }}>
            Cashier name
            <input value={name} onChange={(event) => setName(event.target.value)} onKeyDown={(event) => event.key === "Enter" && login()} style={{ display: "block", width: "100%", marginTop: 8, padding: 12, borderRadius: 8, border: "1px solid #ddd" }} />
          </label>
          <label style={{ display: "block" }}>
            Cashier password
            <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} onKeyDown={(event) => event.key === "Enter" && login()} style={{ display: "block", width: "100%", marginTop: 8, padding: 12, borderRadius: 8, border: "1px solid #ddd" }} />
          </label>
          {loginError && <p role="alert" style={{ color: "#b42318" }}>{loginError}</p>}
          <button onClick={login} style={{ ...buttonStyle, width: "100%", marginTop: 20 }}>Open Register</button>
          <p style={{ color: "#666", fontSize: 13 }}>Demo cashier password: 1234</p>
        </section>
      </main>
    );
  }

  return (
    <main style={{ minHeight: "100vh", background: "#f7f7fb", fontFamily: "Arial, sans-serif", padding: 24 }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
        <h1 style={{ color: "#6c4cff" }}>Snack POS</h1>
        <span>Cashier: {name.trim()}</span>
      </header>

      {message && <p role="status" style={{ padding: 12, background: "#eee9ff", borderRadius: 8 }}>{message}</p>}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 24, alignItems: "start" }}>
        <section>
          <h2>Menu</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 16 }}>
            {products.map((product) => (
              <button key={product.name} onClick={() => { setMessage(""); setCart((current) => ({ ...current, [product.name]: (current[product.name] || 0) + 1 })); }} style={{ border: 0, borderRadius: 16, padding: 20, background: "white", textAlign: "left", cursor: "pointer", boxShadow: "0 4px 16px #2221" }}>
                <div style={{ fontSize: 40 }}>{product.emoji}</div>
                <strong>{product.name}</strong>
                <div>₱{product.price}</div>
                <small>{product.stock} in stock</small>
              </button>
            ))}
          </div>
        </section>

        <aside style={{ background: "white", padding: 24, borderRadius: 16, boxShadow: "0 4px 16px #2221" }}>
          <h2>Current Sale</h2>
          {products.filter((product) => cart[product.name]).map((product) => (
            <div key={product.name} style={{ display: "flex", justifyContent: "space-between", gap: 12, marginBottom: 12 }}>
              <span>{cart[product.name]} × {product.name}</span>
              <strong>₱{cart[product.name] * product.price}</strong>
            </div>
          ))}
          {!total && <p style={{ color: "#666" }}>Tap a menu item to add it to the sale.</p>}
          <hr />
          <h2>Total: ₱{total}</h2>
          <button onClick={completeSale} disabled={!total} style={{ ...buttonStyle, width: "100%", opacity: total ? 1 : 0.5, cursor: total ? "pointer" : "not-allowed" }}>Complete Sale</button>
          <p style={{ color: "#666", fontSize: 13 }}>Cashiers cannot remove or void completed sales. Ask a manager to void a sale.</p>
        </aside>
      </div>

      <section style={{ marginTop: 32, padding: 24, background: "white", borderRadius: 16, boxShadow: "0 4px 16px #2221" }}>
        <h2>Sales history</h2>
        {sales.length === 0 ? <p style={{ color: "#666" }}>Completed sales will appear here.</p> : (
          <div style={{ display: "grid", gap: 12 }}>
            {sales.map((sale) => (
              <article key={sale.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16, padding: 16, border: "1px solid #e8e5ef", borderRadius: 12, opacity: sale.voided ? 0.65 : 1 }}>
                <div>
                  <strong>{sale.voided ? "VOIDED" : "Sale"} · ₱{sale.total}</strong>
                  <div>{sale.items.join(", ")}</div>
                  <small>{sale.createdAt} · Cashier: {sale.cashier}</small>
                </div>
                {!sale.voided && <button onClick={() => voidSale(sale.id)} style={{ ...buttonStyle, background: "#b42318" }}>Manager void</button>}
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
