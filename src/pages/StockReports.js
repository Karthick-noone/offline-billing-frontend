import React, { useState } from "react";
import "./../assets/css/ReportsCommon.css";
import { Download } from "lucide-react";

const StockReports = () => {
  const [searchValue, setSearchValue] = useState("");

  const stock = [
    { id: 1, product: "Rice Bag", category: "Grocery", qty: 250, reorderLevel: 50 },
    { id: 2, product: "Milk", category: "Dairy", qty: 30, reorderLevel: 20 },
  ];

  const filtered = stock.filter(
    (s) =>
      s.product.toLowerCase().includes(searchValue.toLowerCase()) ||
      s.category.toLowerCase().includes(searchValue.toLowerCase())
  );

  return (
    <div className="reports-page">
               <div className="report-topbar">

        <h1>Stock Reports</h1>
        <button className="export-btn" >
          <Download className="icon" />
          Export CSV
        </button>
      </div>
      <div className="stats-cards">
        <div className="card">
          <h3>Total Products</h3>
          <p>{stock.length}</p>
        </div>
        <div className="card">
          <h3>Total Quantity</h3>
          <p>{stock.reduce((sum, s) => sum + s.qty, 0)}</p>
        </div>
        <div className="card">
          <h3>Low Stock Items</h3>
          <p>{stock.filter((s) => s.qty <= s.reorderLevel).length}</p>
        </div>
      </div>

      <div className="reports-header">
        {/* <span>Stock Reports</span> */}
        <input
          type="text"
          placeholder="Search products..."
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
        />
      </div>

      <table className="reports-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Product</th>
            <th>Category</th>
            <th>Available Qty</th>
            <th>Reorder Level</th>
          </tr>
        </thead>
        <tbody>
          {filtered.length > 0 ? (
            filtered.map((s, i) => (
              <tr key={s.id}>
                <td>{i + 1}</td>
                <td>{s.product}</td>
                <td>{s.category}</td>
                <td>{s.qty}</td>
                <td>{s.reorderLevel}</td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="5" style={{ textAlign: "center" }}>
                No records found
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default StockReports;
