import React, { useState } from "react";
import "./../assets/css/ReportsCommon.css";
import { Download } from "lucide-react";

const PurchaseReports = () => {
  const [searchValue, setSearchValue] = useState("");

  const purchases = [
    { id: 1, supplier: "ABC Traders", items: 120, total: 54000, date: "2025-09-01" },
    { id: 2, supplier: "XYZ Wholesalers", items: 80, total: 32000, date: "2025-09-05" },
  ];

  const filtered = purchases.filter(
    (p) =>
      p.supplier.toLowerCase().includes(searchValue.toLowerCase()) ||
      p.date.includes(searchValue)
  );

  return (
    <div className="reports-page">
        <div className="report-topbar">

        <h1>Purchase Reports</h1>
        <button className="export-btn" >
          <Download className="icon" />
          Export CSV
        </button>
      </div>
      <div className="stats-cards">
        <div className="card">
          <h3>Total Purchases</h3>
          <p>{purchases.length}</p>
        </div>
        <div className="card">
          <h3>Total Items</h3>
          <p>{purchases.reduce((sum, p) => sum + p.items, 0)}</p>
        </div>
        <div className="card">
          <h3>Total Amount</h3>
          <p>₹{purchases.reduce((sum, p) => sum + p.total, 0)}</p>
        </div>
      </div>

      <div className="reports-header">
        {/* <span>Purchase Reports</span> */}
        <input
          type="text"
          placeholder="Search by supplier/date..."
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
        />
      </div>

      <table className="reports-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Supplier</th>
            <th>Items</th>
            <th>Total Amount</th>
            <th>Date</th>
          </tr>
        </thead>
        <tbody>
          {filtered.length > 0 ? (
            filtered.map((p, i) => (
              <tr key={p.id}>
                <td>{i + 1}</td>
                <td>{p.supplier}</td>
                <td>{p.items}</td>
                <td>₹{p.total}</td>
                <td>{p.date}</td>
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

export default PurchaseReports;
