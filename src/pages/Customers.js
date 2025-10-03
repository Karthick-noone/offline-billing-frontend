import React, { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, FileText, Search, X } from "lucide-react";
import "./../assets/css/Customers.css";
import { ApiUrl } from "../utils/api/ApiUrl";

export default function Customers() {
  const [searchValue, setSearchValue] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 10;
  const [showBillsPopup, setShowBillsPopup] = useState(false);

  const [customers, setCustomers] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerBills, setCustomerBills] = useState([]);
  const clearSearch = () => setSearchValue("");

  // Fetch all customers with aggregated info
  useEffect(() => {
    fetch(`${ApiUrl}/api/customers/fetch-customers`)
      .then((res) => res.json())
      .then((data) => setCustomers(data))
      .catch((err) => console.error("Error fetching customers:", err));
  }, []);

  // Frontend
  const fetchCustomerBills = (mobile) => {
    console.log("Fetching bills for customer mobile:", mobile);
    fetch(`${ApiUrl}/api/customers/fetch-customers/${mobile}/bills`)
      .then((res) => res.json())
      .then((data) => {
        console.log("Fetched bills:", data);
        setSelectedCustomer(mobile);
        setCustomerBills(data);
        setShowBillsPopup(true); // Show popup

      })
      .catch((err) => console.error("Error fetching bills:", err));
  };

  // Filter customers dynamically by name, mobile, or email
  const filteredCustomers = customers
    .filter((c) => c.name && c.mobile) // include only customers with both name and mobile
    .filter(
      (c) =>
        c.name.toLowerCase().includes(searchValue.toLowerCase()) ||
        c.mobile.includes(searchValue) ||
        (c.email && c.email.toLowerCase().includes(searchValue.toLowerCase()))
    );

  const totalRecords = filteredCustomers.length;
  const totalPages = Math.ceil(totalRecords / recordsPerPage);

  const startIndex = (currentPage - 1) * recordsPerPage;
  const paginatedCustomers = filteredCustomers.slice(
    startIndex,
    startIndex + recordsPerPage
  );

  const handlePrev = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  const handleNext = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };

  return (
    <div className="customers-page">
      <div className="customers-header">
        <span>Customer ({totalRecords})</span>
        <div className="customers-search">
          <Search size={16} className="search-icon" />

          <input
            type="text"
            placeholder="Search customers by name or mobile..."
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
          />
          {searchValue && <X size={16} onClick={clearSearch} className="clear-icon" />}

        </div>
      </div>

      <div className="table-container">
        <table className="customers-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Name</th>
              <th>Mobile</th>
              <th>Total Purchase</th>
              <th>Bills</th>
              <th>Last Purchase</th>
              <th>View Bills</th>
            </tr>
          </thead>
          <tbody>
            {paginatedCustomers.length > 0 ? (
              paginatedCustomers
                .filter((c) => c.name && c.mobile) // only include customers with name AND mobile
                .map((c, index) => (
                  <tr key={c.id ?? index}>
                    <td>{startIndex + index + 1}</td>
                    <td>{c.name}</td>
                    <td>{c.mobile}</td>
                    <td>₹{c.totalPurchase}</td>
                    <td>{c.bills}</td>
                    <td>
                      {c.lastPurchase
                        ? new Date(c.lastPurchase).toLocaleDateString("en-GB", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })
                        : "-"}
                    </td>
                    <td>
                      <FileText
                        className="view-bill"
                        onClick={() => fetchCustomerBills(c.mobile)}
                      />
                    </td>
                  </tr>
                ))
            ) : (
              <tr>
                <td colSpan="7" style={{ textAlign: "center" }}>
                  No customers found
                </td>
              </tr>
            )}

          </tbody>

        </table>
      </div>

      <div className="pagination">
        <button onClick={handlePrev} disabled={currentPage === 1}>
          <ChevronLeft size={20} />
        </button>
        <span>
          Page {currentPage} of {totalPages}
        </span>
        <button onClick={handleNext} disabled={currentPage === totalPages}>
          <ChevronRight size={20} />
        </button>
        {/* <span className="total-count">Total: {totalRecords}</span> */}
      </div>

      {showBillsPopup && (
        <div className="popup-backdrop" onClick={() => setShowBillsPopup(false)}>
          <div
            className="popup-card"
            onClick={(e) => e.stopPropagation()} // prevent closing when clicking inside
          >

            <div className="popup-header">
              <h3>{customerBills[0]?.customer_name || "Customer"} Bills - {customerBills[0]?.customer_mobile || "-"}</h3>
              <button onClick={() => setShowBillsPopup(false)}>×</button>
            </div>


            {customerBills.length > 0 ? (
              <table className="customers-table">
                <thead>
                  <tr>
                    <th>Bill No</th>
                    <th>Date</th>
                    <th>Total Amount</th>
                    <th>Disc.</th>
                    <th>Net Amount</th>
                    <th>Payment Mode</th>
                  </tr>
                </thead>
                <tbody>
                  {customerBills.map((b) => (
                    <tr key={b.id}>
                      <td>{b.id}</td>
                      <td>
                        {new Date(b.created_at).toLocaleDateString("en-GB", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>
                      <td>₹{b.subtotal}</td>
                      <td>₹{b.total_discount}</td>
                      <td>₹{b.net_amount}</td>
                      <td>{b.payment_mode}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p>No bills found for this customer</p>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
