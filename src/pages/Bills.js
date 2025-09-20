import React, { useState, useEffect, useRef, useMemo } from "react";
import { ChevronLeft, ChevronRight, Printer, Search, X } from "lucide-react";
import "./../assets/css/Bills.css";
import { ApiUrl } from "../utils/api/ApiUrl";
import Flatpickr from "react-flatpickr";
import "flatpickr/dist/themes/material_blue.css"; // theme
import monthSelectPlugin from "flatpickr/dist/plugins/monthSelect/index.js";
import "flatpickr/dist/plugins/monthSelect/style.css";
import { ShoppingCart, DollarSign } from "lucide-react"; // import icons
import InvoiceReceipt from "./InvoiceReceipt"

export default function Bills() {
    const [bills, setBills] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [searchValue, setSearchValue] = useState("");
    const [filterDate, setFilterDate] = useState(null);
    const [filterMonth, setFilterMonth] = useState(null);
    const [filterYear, setFilterYear] = useState(null);
    const recordsPerPage = 10;
    const [storeName, setStoreName] = useState("");
    const [storeAddress, setStoreAddress] = useState("");
    const [gstin, setGstin] = useState("");
    const [phone, setPhone] = useState("");
    const receiptRef = useRef();


    useEffect(() => {
        fetch(`${ApiUrl}/api/store/fetch-store-details`)
            .then((res) => res.json())

            .then((data) => {
                console.log("Fetched store details:", data);

                if (data.length > 0) {
                    const store = data[0]; // assuming single store
                    setStoreName(store.store_name);
                    setStoreAddress(store.store_address);
                    setGstin(store.gstin);
                    setPhone(store.phone);
                }
            })
            .catch((err) => console.error(err));
    }, []);
    // Fetch bills
    useEffect(() => {
        //   console.log("=== Fetching bill details from API ===");

        fetch(`${ApiUrl}/api/bill-list/fetch-bill-details`)
            .then((res) => {
                //   console.log("Response status:", res.status);
                return res.json();
            })
            .then((data) => {
                //   console.log("Bills fetched successfully:", data);
                setBills(data);
            })
            .catch((err) => {
                console.error("Error fetching bills:", err);
            });
    }, []);

const printBill = (bill) => {
    const billDate = new Date();

    const totalProducts = bill.items.reduce((sum, item) => sum + Number(item.qty), 0);
    const subtotal = bill.items.reduce((sum, item) => sum + Number(item.qty) * Number(item.rate), 0);
    const totalDiscount = bill.items.reduce((sum, item) => sum + Number(item.discount || 0), 0);
    const discount = bill.extra_discount || 0;

    const taxable = subtotal - totalDiscount - discount;

    let cgst = 0, sgst = 0;
    if (bill.gst_included === 1 || bill.gstIncluded === 1) {   // ✅ bill-level GST flag
        const gstRate = 0.09; // 9% each
        const gstAmount = Math.round(taxable * gstRate * 2 * 100) / 100;
        cgst = (gstAmount / 2).toFixed(2);
        sgst = (gstAmount / 2).toFixed(2);
    }

    //  Total = taxable only, don’t add GST again
    const total = taxable.toFixed(2);
    const discountValue = bill.discount || 0;

    const content = `
        <div class="receipt-container">
            <div class="receipt-header">
                <h2 class="sreceipt-store-name">${storeName}</h2>
                <p>${storeAddress}</p>
                <p>GST No: ${gstin}  Phone: ${phone}</p>
            </div>

            <div style="text-align: center; margin: 6px 0;">
                <span class="cash-bill" style="text-decoration: underline; font-weight: bold;">Cash Bill</span>
            </div>

            <div style="display: flex; justify-content: space-between; margin: 0 0; align-items: center;">
                <span><b>Bill No:</b> ${bill.id}</span>
                <span>${billDate.toLocaleDateString("en-GB")}, ${billDate.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
            </div>

            <p style="margin: 2px 0;"><b>Customer:</b> ${bill.customer_name || "-"}</p>

            <div class="receipt-divider"></div>

            <table class="receipt-table">
                <thead>
                    <tr>
                        <th>#</th>
                        <th>Item</th>
                        <th>Qty</th>
                        <th>Rate</th>
                        <th>Disc.</th>
                        <th>Total</th>
                    </tr>
                </thead>
                <tbody>
                    ${bill.items.map((item, idx) => `
                        <tr>
                            <td>${idx + 1}</td>
                            <td>${item.name}</td>
                            <td>${item.qty}${item.unit}</td>
                            <td>${item.rate}</td>
                            <td>${item.discount}</td>
                            <td>${(item.qty * item.rate - (item.discount || 0)).toFixed(2)}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>

            <div class="receipt-divider"></div>

            <!-- Summary -->
            <div class="receipt-total" style="display: flex; justify-content: space-around;">
                <p>Items: ${bill.items.length}</p>
                <p>Qty: ${totalProducts}</p>
            </div>
            <div class="receipt-total">
                <span>Subtotal:</span>
                <span>₹ ${subtotal.toFixed(2)}</span>
            </div>
            <div class="receipt-total">
                <span>Discount:</span>
                <span>- ₹ ${totalDiscount.toFixed(2)}</span>
            </div>
            ${discount > 0 ? `
                <div class="receipt-total">
                    <span>Extra Discount:</span>
                    <span>- ₹ ${discount.toFixed(2)}</span>
                </div>
            ` : ''}

            ${(bill.gst_included === 1 || bill.gstIncluded === 1) ? `
                <div class="receipt-total">
                    <span>CGST (9%):</span>
                    <span>₹ ${cgst}</span>
                </div>
                <div class="receipt-total">
                    <span>SGST (9%):</span>
                    <span>₹ ${sgst}</span>
                </div>
            ` : ''}

            <div class="receipt-total">
                <span><b>Total:</b></span>
                <span><b>₹ ${total}</b></span>
            </div>

            <div class="receipt-divider dotted"></div>

            <div class="receipt-footer">
                ${(discountValue + totalDiscount) > 0 ? `<p>You saved <b>₹${(discountValue + totalDiscount).toFixed(2)}</b> today 🎉</p>` : ''}
                <p>Thank you for shopping!</p>
                <p>Visit Again 🙏</p>
            </div>
        </div>
    `;


        const printWindow = window.open("", "", "width=300,height=600");
        printWindow.document.write(`
        <html>
        <head>
            <title>Receipt</title>
            <link rel="stylesheet" href="./../assets/css/BillingReceipt.css" />
            <style>
                body { font-family: "Poppins", "Segoe UI", "Roboto", sans-serif; font-size: 12px; }
                .receipt-section { flex: 1; max-height: 100%; overflow-y: auto; padding-right: 8px; box-sizing: border-box; }
                .receipt-container { flex: 2; max-width: 320px; background: #fff; padding: 10px; border: 1px dashed #000; margin: 0 auto; font-family: "Courier New", monospace; font-size: 13px; line-height: 1.4; color: #000; overflow: hidden; }
                .receipt-header { text-align: center; margin-bottom: 10px; }
                .sreceipt-store-name { margin: 0; font-size: 20px; }
               
                .receipt-header p { margin: 0; font-size: 13px; text-align: center; }
                .receipt-divider { border-top: 1px solid #000; margin: 6px 0; }
                .receipt-divider.dotted { border-top: 1px dotted #000; }
                .receipt-table { width: 100%; border-collapse: collapse; }
                .receipt-table th, .receipt-table td { text-align: left; padding: 2px 0; font-size: 12px; max-width: 50px; white-space: normal; word-wrap: break-word; overflow-wrap: anywhere; }
                .receipt-table th { border-bottom: 1px solid #000; }
                .receipt-total { display: flex; justify-content: space-between; font-weight: bold; margin: 4px 0; }
                .receipt-footer { text-align: center; margin-top: 10px; font-size: 12px; }
            </style>
        </head>
        <body>
            ${content}
        </body>
        </html>
    `);
        printWindow.document.close();
        printWindow.print();
        printWindow.close();
    };

const filteredBills = useMemo(() => {
  return bills.filter((b) => {
    const billDate = new Date(b.created_at);

    // Search filter (include ID)
    const searchMatch =
      !searchValue ||
      (b.customer_name &&
        b.customer_name.toLowerCase().includes(searchValue.toLowerCase())) ||
      (b.customer_mobile && b.customer_mobile.includes(searchValue)) ||
      (b.id && b.id.toString().includes(searchValue)); // added ID filter

let dateMatch = true;
if (!searchValue) { // only apply date filter when not searching
  if (filterDate) {
    dateMatch = billDate.toDateString() === filterDate.toDateString();
  } else if (filterMonth) {
    dateMatch =
      billDate.getMonth() === filterMonth.getMonth() &&
      billDate.getFullYear() === filterMonth.getFullYear();
  } else if (filterYear) {
    dateMatch = billDate.getFullYear() === filterYear.getFullYear();
  } else {
    dateMatch = billDate.toDateString() === new Date().toDateString();
  }
}


    return searchMatch && dateMatch;
  });
}, [bills, searchValue, filterDate, filterMonth, filterYear]);


// Pagination
const totalRecords = filteredBills.length;
const totalPages = Math.max(1, Math.ceil(totalRecords / recordsPerPage));
const startIndex = (currentPage - 1) * recordsPerPage;
const paginatedBills = filteredBills.slice(startIndex, startIndex + recordsPerPage);


    const handlePrev = () => currentPage > 1 && setCurrentPage(currentPage - 1);
    const handleNext = () => currentPage < totalPages && setCurrentPage(currentPage + 1);
    const clearSearch = () => setSearchValue("");


    // Compute report values
    const totalSaleItems = filteredBills.reduce((sum, b) => sum + Number(b.total_items || 0), 0);
    const totalSales = filteredBills.reduce((sum, b) => sum + Number(b.net_amount || 0), 0);

    // Helper to check if two dates are the same day
    const isSameDay = (d1, d2) =>
        d1.getFullYear() === d2.getFullYear() &&
        d1.getMonth() === d2.getMonth() &&
        d1.getDate() === d2.getDate();

    // Helper to check if a date is yesterday
    const isYesterday = (date) => {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        return isSameDay(date, yesterday);
    };

    // Header text
    const headerText = searchValue
        ? `Search results for "${searchValue}"`
        : filterDate
            ? isSameDay(filterDate, new Date())
                ? "Today "
                : isYesterday(filterDate)
                    ? "Yesterday "
                    : filterDate.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
            : filterMonth
                ? filterMonth.toLocaleString("default", { month: "long", year: "numeric" }) + " – bills"
                : filterYear
                    ? filterYear.getFullYear() + " – bills"
                    : "Today";

    return (
        <div className="bills-page">


            <div className="sale-report-cards">
                <div className="sale-report-card card-items">
                    <div className="filter-card-icon">
                        <ShoppingCart size={24} />
                    </div>
                    <span>Total Sale Items</span>
                    <h3>{totalSaleItems}</h3>
                </div>
                <div className="sale-report-card card-sales">
                    <div className="rupee-card-icon">
                        ₹
                    </div>
                    <span>Total Sales</span>
                    <h3>₹{totalSales.toLocaleString()}</h3>
                </div>

                <div className="bills-filters-row">


                    <Flatpickr
                        value={filterDate}
                        onChange={([date]) => setFilterDate(date)}
                        options={{ dateFormat: "d M Y" }}
                        className="filter-input"
                        placeholder="Date"
                    />

                    {/* Month filter */}
                    <Flatpickr
                        value={filterMonth}
                        onChange={([date]) => setFilterMonth(date)}
                        options={{
                            dateFormat: "M Y",
                            plugins: [new monthSelectPlugin({ shorthand: true, dateFormat: "M Y" })],
                        }}
                        className="filter-input"
                        placeholder="Month"
                    />

                    {/* <Flatpickr
                        value={filterYear}
                        onChange={([date]) => setFilterYear(date)}
                        options={{
                            dateFormat: "Y",
                            plugins: [new monthSelectPlugin({ shorthand: true, dateFormat: "Y", theme: "light" })],
                        }}
                        className="filter-input"
                        placeholder="Year"
                    /> */}


                    <div className="bills-search">
                        <Search size={16} className="search-icon" />
                        <input
                            type="text"
                            placeholder="Search by Name or Mobile..."
                            value={searchValue}
                            onChange={(e) => setSearchValue(e.target.value)}
                        />
                        {searchValue && <X size={16} onClick={clearSearch} className="clear-icon" />}
                    </div>
                </div>
            </div>


            <span className="bills-title">{headerText} ({totalRecords} - {totalRecords > 1 ? "Bills" : "Bill"})</span>


            <div className="table-container">
                <table className="bills-table">
                    <thead>
                        <tr>
                            <th>Bill No</th>
                            <th>Customer Name</th>
                            <th>Mobile</th>
                            <th>Items</th>
                            <th>Total Amount</th>
                            <th>Discount</th>
                            <th>Net Amount</th>
                            <th>Payment Mode</th>
                            <th>Date</th>
                            <th>Print</th>
                        </tr>
                    </thead>
                    <tbody>
                        {paginatedBills.length > 0 ? (
                            paginatedBills.map((b) => (
                                <tr key={b.id}>
                                    <td>{b.id}</td>
                                    <td>{b.customer_name || "-"}</td>
                                    <td>{b.customer_mobile || "-"}</td>
                                    <td>{b.total_items}</td>
                                    <td>₹{b.subtotal ?? 0}</td>
                                    <td>₹{Number(b.total_discount || 0) + Number(b.extra_discount || 0)}</td>
                                    <td>₹{b.net_amount ?? 0}</td>
                                    <td>{b.payment_mode || "-"}</td>
                                    <td>
                                        {new Date(b.created_at).toLocaleString("en-GB", {
                                            day: "2-digit",
                                            month: "short",
                                            year: "numeric",
                                            hour: "2-digit",
                                            minute: "2-digit",
                                            hour12: true,
                                        })}
                                    </td>
                                    <td>
                                        <Printer className="print-icon" onClick={() => printBill(b)} />

                                    </td>

                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="10" style={{ textAlign: "center" }}>
                                    No bills found
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>


            </div>

            {paginatedBills.length > 0 && (
                <div style={{ display: "none" }}>
                    {paginatedBills.map((b) => (
                        <InvoiceReceipt
                            key={b.id}
                            ref={receiptRef}  // only the last one will be referenced
                            storeName={storeName}
                            storeAddress={storeAddress}
                            gstin={gstin}
                            phone={phone}
                            billNo={b.id}
                            customerName={b.customer_name}
                            items={b.items || []} // ensure items array exists
                            discount={b.extra_discount || 0}
                        />
                    ))}
                </div>
            )}

            {totalPages > 1 && (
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
                </div>
            )}
        </div>
    );
}
