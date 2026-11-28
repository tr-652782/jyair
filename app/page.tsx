"use client";

import { useState } from "react";

const products = [
  { name: "Fruit Soda", price: 35, stock: 24, emoji: "🥤" },
  { name: "Graham Balls", price: 20, stock: 18, emoji: "🍘" },
  { name: "Mini Donuts", price: 30, stock: 12, emoji: "🍩" },
];

export default function POSPage() {
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [loggedIn, setLoggedIn] = useState(false);
  const [cart, setCart] = useState<Record<string, number>>({});

  const total = products.reduce(
    (sum, product) => sum + product.price * (cart[product.name] || 0),
    0,
  );

  function login() {
    if (name.trim() && password === "1234") setLoggedIn(true);
  }

  if (!loggedIn) {
    return (
      <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "#f6f0ff", fontFamily: "Arial" }}>
        <section style={{ width: 340, padding: 32, borderRadius: 20, background: "white", boxShadow: "0 12px 40px #6d4aff20" }}>
          <h1 style={{ color: "#6c4cff", marginTop: 0 }}>Snack POS</h1>
          <label>Cashier name<input value={name} onChange={(event) => setName(event.target.value)} style={{ width: "100%", margin: "8px 0 16px", padding: 12, borderRadius: 8, border: "1px solid #ddd" }} /></label>
          <label>Password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} style={{ width: "100%", marginTop: 8, padding: 12, borderRadius: 8, border: "1px solid #ddd" }} /></label>
          <button onClick={login} style={{ width: "100%", marginTop: 20, padding: 13, border: 0, borderRadius: 8, background: "#6c4cff", color: "white", cursor: "pointer" }}>Open Register</button>
        </section>
      </main>
    );
  }

  return (
    <main style={{ minHeight: "100vh", background: "#f7f7fb", fontFamily: "Arial", display: "grid", gridTemplateColumns: "1fr 330px" }}>
      <section style={{ padding: 24 }}>
        <h1 style={{ color: "#6c4cff" }}>Menu</h1>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16 }}>
          {products.map((product) => (
            <button key={product.name} onClick={() => setCart({ ...cart, [product.name]: (cart[product.name] || 0) + 1 })} style={{ border: 0, borderRadius: 16, padding: 20, background: "white", textAlign: "left", boxShadow: "0 4px 18px #00000010", cursor: "pointer" }}>
              <div style={{ fontSize: 48 }}>{product.emoji}</div>
              <strong>{product.name}</strong>
              <div>₱{product.price}</div>
              <small>{product.stock} in stock</small>
            </button>
          ))}
        </div>
      </section>
      <aside style={{ background: "white", padding: 24, borderLeft: "1px solid #eee" }}>
        <h2>Current Sale</h2>
        {products.filter((product) => cart[product.name]).map((product) => (
          <div key={product.name} style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
            <span>{cart[product.name]} × {product.name}</span>
            <strong>₱{cart[product.name] * product.price}</strong>
          </div>
        ))}
        <hr />
        <h2>Total: ₱{total}</h2>
        <button onClick={() => setCart({})} style={{ width: "100%", padding: 13, border: 0, borderRadius: 8, background: "#6c4cff", color: "white", cursor: "pointer" }}>Complete Sale</button>
      </aside>
    </main>
  );
}
