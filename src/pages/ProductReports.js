import React, { useState } from "react";
import "./../assets/css/ReportsCommon.css";
import { Download } from "lucide-react";
const ProductsReports = () => {
  const [searchValue, setSearchValue] = useState("");

  const products = [
    { id: 1, name: "Shampoo", category: "Personal Care", salePrice: 120, purchasePrice: 90, tax: 18 },
    { id: 2, name: "Notebook", category: "Stationery", salePrice: 60, purchasePrice: 40, tax: 5 },
  ];

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(searchValue.toLowerCase()) ||
      p.category.toLowerCase().includes(searchValue.toLowerCase())
  );

  return (
    <div className="reports-page">

               <div className="report-topbar">

        <h1>Product Reports</h1>
        <button className="export-btn" >
          <Download className="icon" />
          Export CSV
        </button>
      </div>
      <div className="stats-cards">
        <div className="card">
          <h3>Total Products</h3>
          <p>{products.length}</p>
        </div>
        <div className="card">
          <h3>Total Sale Value</h3>
          <p>₹{products.reduce((sum, p) => sum + p.salePrice, 0)}</p>
        </div>
        <div className="card">
          <h3>Average Tax</h3>
          <p>{(products.reduce((sum, p) => sum + p.tax, 0) / products.length).toFixed(1)}%</p>
        </div>
      </div>

      <div className="reports-header">
        {/* <span>Products Reports</span> */}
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
            <th>Name</th>
            <th>Category</th>
            <th>Sale Price</th>
            <th>Purchase Price</th>
            <th>Tax</th>
          </tr>
        </thead>
        <tbody>
          {filtered.length > 0 ? (
            filtered.map((p, i) => (
              <tr key={p.id}>
                <td>{i + 1}</td>
                <td>{p.name}</td>
                <td>{p.category}</td>
                <td>₹{p.salePrice}</td>
                <td>₹{p.purchasePrice}</td>
                <td>{p.tax}%</td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="6" style={{ textAlign: "center" }}>
                No records found
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default ProductsReports;
