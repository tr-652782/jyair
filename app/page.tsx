"use client";

import { useEffect, useState } from "react";

const initialProducts = [
  { id: "fruit-soda", name: "Fruit Soda", price: 35, stock: 24, emoji: "🥤" },
  { id: "graham-balls", name: "Graham Balls", price: 20, stock: 18, emoji: "🍘" },
  { id: "mini-donuts", name: "Mini Donuts", price: 30, stock: 12, emoji: "🍩" },
];

const productNamesStorageKey = "snack-pos-product-names";

export default function POSPage() {
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [loggedIn, setLoggedIn] = useState(false);
  const [products, setProducts] = useState(initialProducts);
  const [draftNames, setDraftNames] = useState<Record<string, string>>(
    Object.fromEntries(initialProducts.map((product) => [product.id, product.name])),
  );
  const [cart, setCart] = useState<Record<string, number>>({});
  const [adminMessage, setAdminMessage] = useState("");

  useEffect(() => {
    try {
      const savedNames = localStorage.getItem(productNamesStorageKey);
      if (!savedNames) return;

      const parsedNames: unknown = JSON.parse(savedNames);
      if (!parsedNames || typeof parsedNames !== "object") return;

      setProducts((currentProducts) =>
        currentProducts.map((product) => {
          const savedName = (parsedNames as Record<string, unknown>)[product.id];
          return typeof savedName === "string" && savedName.trim()
            ? { ...product, name: savedName }
            : product;
        }),
      );
      setDraftNames((currentNames) => {
        const nextNames = { ...currentNames };
        for (const product of initialProducts) {
          const savedName = (parsedNames as Record<string, unknown>)[product.id];
          if (typeof savedName === "string" && savedName.trim()) {
            nextNames[product.id] = savedName;
          }
        }
        return nextNames;
      });
    } catch {
      // Ignore invalid or unavailable browser storage and use the default names.
    }
  }, []);

  const total = products.reduce(
    (sum, product) => sum + product.price * (cart[product.id] || 0),
    0,
  );

  function login() {
    if (name.trim() && password === "1234") setLoggedIn(true);
  }

  function saveProductNames() {
    const nextNames = products.map((product) => ({
      ...product,
      name: (draftNames[product.id] || "").trim(),
    }));
    const names = nextNames.map((product) => product.name.toLocaleLowerCase());

    if (nextNames.some((product) => !product.name)) {
      setAdminMessage("Product names cannot be empty.");
      return;
    }
    if (new Set(names).size !== names.length) {
      setAdminMessage("Each product must have a unique name.");
      return;
    }

    setProducts(nextNames);
    try {
      localStorage.setItem(
        productNamesStorageKey,
        JSON.stringify(Object.fromEntries(nextNames.map((product) => [product.id, product.name]))),
      );
      setAdminMessage("Product names saved.");
    } catch {
      setAdminMessage("Names changed for this session, but could not be saved in this browser.");
    }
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
            <button key={product.id} onClick={() => setCart({ ...cart, [product.id]: (cart[product.id] || 0) + 1 })} style={{ border: 0, borderRadius: 16, padding: 20, background: "white", textAlign: "left", boxShadow: "0 4px 18px #00000010", cursor: "pointer" }}>
              <div style={{ fontSize: 48 }}>{product.emoji}</div>
              <strong>{product.name}</strong>
              <div>₱{product.price}</div>
              <small>{product.stock} in stock</small>
            </button>
          ))}
        </div>

        <section style={{ marginTop: 32, padding: 20, borderRadius: 16, background: "white", boxShadow: "0 4px 18px #00000010" }}>
          <h2 style={{ marginTop: 0, color: "#6c4cff" }}>Admin: Edit product names</h2>
          <p>Update how products appear in the menu and current sale.</p>
          <div style={{ display: "grid", gap: 12 }}>
            {products.map((product) => (
              <label key={product.id}>
                {product.emoji} {product.name}
                <input
                  aria-label={`New name for ${product.name}`}
                  value={draftNames[product.id] ?? ""}
                  onChange={(event) => {
                    setDraftNames({ ...draftNames, [product.id]: event.target.value });
                    setAdminMessage("");
                  }}
                  style={{ display: "block", width: "100%", marginTop: 6, padding: 10, borderRadius: 8, border: "1px solid #ddd" }}
                />
              </label>
            ))}
          </div>
          <button onClick={saveProductNames} style={{ marginTop: 16, padding: "12px 18px", border: 0, borderRadius: 8, background: "#6c4cff", color: "white", cursor: "pointer" }}>
            Save product names
          </button>
          {adminMessage && <p role="status" style={{ marginBottom: 0 }}>{adminMessage}</p>}
        </section>
      </section>
      <aside style={{ background: "white", padding: 24, borderLeft: "1px solid #eee" }}>
        <h2>Current Sale</h2>
        {products.filter((product) => cart[product.id]).map((product) => (
          <div key={product.id} style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
            <span>{cart[product.id]} × {product.name}</span>
            <strong>₱{cart[product.id] * product.price}</strong>
          </div>
        ))}
        <hr />
        <h2>Total: ₱{total}</h2>
        <button onClick={() => setCart({})} style={{ width: "100%", padding: 13, border: 0, borderRadius: 8, background: "#6c4cff", color: "white", cursor: "pointer" }}>Complete Sale</button>
      </aside>
    </main>
  );
}
