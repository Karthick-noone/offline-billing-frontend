import React, { useState, useEffect, useRef, useMemo } from "react";
import { ChevronLeft, ChevronRight, Printer, Search, X, FileText, Eye } from "lucide-react";
import "./../assets/css/Bills.css";
import { ApiUrl } from "../utils/api/ApiUrl";
import Flatpickr from "react-flatpickr";
import "flatpickr/dist/themes/material_blue.css"; // theme
import monthSelectPlugin from "flatpickr/dist/plugins/monthSelect/index.js";
import "flatpickr/dist/plugins/monthSelect/style.css";
import { ShoppingCart, DollarSign } from "lucide-react"; // import icons
import InvoiceReceipt from "./InvoiceReceipt"

export default function Bills({ showReceiptToggle }) {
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
    const [fromDate, setFromDate] = useState(null);
    const [toDate, setToDate] = useState(null);
    const [showReceipt, setShowReceipt] = useState(false);
    const [selectedBill, setSelectedBill] = useState(null);


    const closeReceipt = () => {
        setShowReceipt(!showReceipt)
    }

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
        console.log("=== Fetching bill details from API ===");
        console.log("API URL:", `${ApiUrl}/api/bill-list/fetch-bill-details`);

        fetch(`${ApiUrl}/api/bill-list/fetch-bill-details`)
            .then((res) => {
                console.log("Response status:", res.status);
                if (!res.ok) {
                    console.error(" Fetch failed with status:", res.status, res.statusText);
                }
                return res.json();
            })
            .then((data) => {
                console.log(" Bills fetched successfully. Raw data:", data);

                if (Array.isArray(data)) {
                    console.log("Total bills fetched:", data.length);
                    data.forEach((bill, index) => {
                        console.log(`--- Bill #${index + 1} ---`, bill);
                    });
                } else {
                    console.warn(" Expected an array of bills, but got:", typeof data, data);
                }

                setBills(data);
            })
            .catch((err) => {
                console.error(" Error fetching bills:", err);
            });
    }, []);


    //     const printBill = (bill) => {
    //         if (!receiptRef.current || !bill) return;

    //         // Build receipt content dynamically inside receiptRef
    //         const safeItems = Array.isArray(bill.items) ? bill.items : [];

    //         let subtotal = 0;
    //         let totalItemDiscount = 0;

    //         safeItems.forEach(item => {
    //             const effectiveQty = (item.unit === "g" || item.unit === "ml") ? 1 : Number(item.qty || 1);
    //             subtotal += Number(item.rate || 0) * effectiveQty;
    //             totalItemDiscount += Number(item.discount || 0);
    //         });

    //         const extraDiscount = Number(bill.extraDiscount || 0);
    //         const netAmount = subtotal - totalItemDiscount - extraDiscount;

    //         const content = `
    // <div class="receipt-container">
    //     <div class="receipt-header">
    //         <h2 class="receipt-store-name">${storeName}</h2>
    //         <p>${storeAddress}</p>
    //         <p>GST No: ${gstin}  Phone: ${phone}</p>
    //     </div>

    //     <div style="text-align:center; margin:6px 0;">
    //         <span class="cash-bill">Cash Bill</span>
    //     </div>

    //     <div style="display:flex; justify-content:space-between; align-items:center;">
    //         <span>Bill No: <b>${bill.id}</b></span>
    //         <span>${new Date().toLocaleDateString("en-GB")}, ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
    //     </div>

    //     <p>Customer: <b>${bill.customerName || "-"}</b></p>

    //     <div class="receipt-divider"></div>

    //     <table class="receipt-table">
    //         <thead>
    //             <tr>
    //                 <th>#</th>
    //                 <th>Item</th>
    //                 <th>Qty</th>
    //                 <th>Rate</th>
    //                 <th>Disc.</th>
    //                 <th>Amt</th>
    //             </tr>
    //         </thead>
    //         <tbody>
    //             ${safeItems.map((item, idx) => {
    //             const effectiveQty = (item.unit === "g" || item.unit === "ml") ? 1 : Number(item.qty || 1);
    //             const rate = Number(item.rate || 0);
    //             const discount = Number(item.discount || 0);
    //             const amount = rate * effectiveQty - discount;
    //             return `
    //                 <tr>
    //                     <td>${idx + 1}</td>
    //                     <td>${item.name}</td>
    //                     <td>${item.qty} ${item.unit}</td>
    //                     <td>${rate.toFixed(2)}</td>
    //                     <td>${discount.toFixed(2)}</td>
    //                     <td>${amount.toFixed(2)}</td>
    //                 </tr>`;
    //         }).join('')}
    //         </tbody>
    //     </table>

    //     <div class="receipt-divider"></div>

    //     <div class="receipt-total"><span>Subtotal:</span><span>₹ ${subtotal.toFixed(2)}</span></div>
    //     <div class="receipt-total"><span>Discount:</span><span>- ₹ ${totalItemDiscount.toFixed(2)}</span></div>
    //     ${extraDiscount > 0 ? `<div class="receipt-total"><span>Extra Discount:</span><span>- ₹ ${extraDiscount.toFixed(2)}</span></div>` : ''}
    //     <div class="receipt-total"><span><b>Total:</b></span><span><b>₹ ${Math.round(netAmount)}</b></span></div>
    // </div>
    // `;

    //         // Set receipt content
    //         receiptRef.current.innerHTML = content;

    //         // Print
    //         const printContent = receiptRef.current.innerHTML;
    //         if (window.ipcRenderer) {
    //             window.ipcRenderer.send('print-bill', printContent);
    //         } else {
    //             const printWindow = window.open("", "", "width=300,height=600");
    //             printWindow.document.write(`
    // <html>
    // <head>
    //     <title>Receipt</title>
    //     <style>
    //         @page { size: auto; margin: 0; }
    //         html, body { margin: 0; padding: 0; font-family: "Calibri", sans-serif; font-size: 12px; line-height: 1.2; }
    //         .receipt-container { width: 100%; max-width: 100%; }
    //         .receipt-header { text-align: center; margin-bottom: 6px; }
    //         .receipt-store-name { font-size: 18px; font-weight: bold; }
    //         .receipt-divider { border-top: 1px solid #000; margin: 4px 0; }
    //         .receipt-divider.dotted { border-top: 1px dotted #000; }
    //         .receipt-table { width: 100%; border-collapse: collapse; }
    //         .receipt-table th, .receipt-table td { text-align: left; padding: 1px 0; font-size: 12px; }
    //         .receipt-table th { border-bottom: 1px solid #000; }
    //         .receipt-total { display: flex; justify-content: space-between; font-weight: bold; margin: 2px 0; width: 100%; padding: 0 50px; box-sizing: border-box; }
    //         .receipt-footer { text-align: center; margin-top: 6px; font-size: 11px; }
    //     </style>
    // </head>
    // <body>
    //     ${printContent}
    // </body>
    // </html>
    //         `);
    //             printWindow.document.close();
    //             printWindow.print();
    //             printWindow.close();
    //         }
    //     };



    const filteredBills = useMemo(() => {
        return bills
            .filter((b) => {
                const billDate = new Date(b.created_at);

                // Search filter
                const searchMatch =
                    !searchValue ||
                    (b.customer_name && b.customer_name.toLowerCase().includes(searchValue.toLowerCase())) ||
                    (b.customer_mobile && b.customer_mobile.includes(searchValue)) ||
                    (b.id && b.id.toString().includes(searchValue));

                // Date range filter
                let dateMatch = true;
                if (fromDate && toDate) {
                    const from = new Date(fromDate);
                    from.setHours(0, 0, 0, 0);

                    const to = new Date(toDate);
                    to.setHours(23, 59, 59, 999);

                    dateMatch = billDate >= from && billDate <= to;
                } else if (fromDate) {
                    const from = new Date(fromDate);
                    from.setHours(0, 0, 0, 0);
                    const to = new Date(fromDate);
                    to.setHours(23, 59, 59, 999);

                    dateMatch = billDate >= from && billDate <= to;
                } else {
                    const today = new Date();
                    dateMatch = billDate.toDateString() === today.toDateString();
                }

                return searchMatch && dateMatch;
            })
            .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    }, [bills, searchValue, fromDate, toDate]);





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
        return date.getFullYear() === yesterday.getFullYear() &&
            date.getMonth() === yesterday.getMonth() &&
            date.getDate() === yesterday.getDate();
    };


    const headerText = searchValue
        ? `Search results for "${searchValue}"`
        : fromDate && toDate
            ? fromDate.getTime() === toDate.getTime()
                ? isYesterday(fromDate)
                    ? "Yesterday"
                    : `Bills for ${fromDate.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}`
                : `${fromDate.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })} - ${toDate.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}`
            : filterMonth
                ? `${filterMonth.toLocaleString("default", { month: "long", year: "numeric" })} – bills`
                : filterYear
                    ? `${filterYear.getFullYear()} – bills`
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
                    <h3>₹{Math.round(totalSales).toLocaleString()}</h3>
                </div>

                <div className="bills-filters-row">


                    {/* From Date */}
                    {/* From Date */}
                    <Flatpickr
                        value={fromDate}
                        onChange={([date]) => {
                            setFromDate(date);
                            // Adjust toDate if it is before fromDate
                            if (toDate && date > toDate) setToDate(date);
                        }}
                        options={{
                            dateFormat: "d M Y",
                            maxDate: new Date(), // cannot select future dates
                        }}
                        className="filter-input"
                        placeholder="From Date"
                    />

                    {/* To Date */}
                    <Flatpickr
                        value={toDate}
                        onChange={([date]) => setToDate(date)}
                        options={{
                            dateFormat: "d M Y",
                            minDate: fromDate || null, // cannot select before fromDate
                            maxDate: new Date(),
                        }}
                        className="filter-input"
                        placeholder="To Date"
                    />


                    {/* Month filter */}
                    {/* <Flatpickr
                        value={filterMonth}
                        onChange={([date]) => setFilterMonth(date)}
                        options={{
                            dateFormat: "M Y",
                            plugins: [new monthSelectPlugin({ shorthand: true, dateFormat: "M Y" })],
                        }}
                        className="filter-input"
                        placeholder="Month"
                    /> */}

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
                            placeholder="Search by Name or Mobile"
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
                            {/* <th>Discount</th> */}
                            <th>Net Amount</th>
                            <th>Payment Mode</th>
                            <th>Date</th>
                            <th>View Bill</th>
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
                                    <td>
                                        ₹{b.items
                                            ? b.items.reduce((sum, item) => {
                                                const qty = Number(item.qty || 1);
                                                const rate = Number(item.rate || 0);
                                                return sum + rate;
                                            }, 0).toFixed(2)
                                            : 0}
                                    </td>
                                    {/* <td>₹{Number(b.total_discount || 0) + Number(b.extra_discount || 0)}</td> */}
                                    <td>₹{Math.round(b.net_amount ?? 0)}</td>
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
                                        <Eye
                                            className="print-icon"
                                            onClick={() => {
                                                console.log("Bill details sent to InvoiceReceipt:", b); //  Log bill details
                                                setSelectedBill(b);   // Save bill details
                                                setShowReceipt(true); // Open sidebar
                                            }}
                                        />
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

                {/* {showReceiptToggle && (

                    <div className="receipt-toggle" onClick={() => setShowReceipt(!showReceipt)}>
                        <FileText size={28} />
                    </div>
                )} */}

                {/* Sidebar Receipt */}
                <div className={`receipt-sidebar ${showReceipt ? "open" : ""}`}>
                    <div className="receipt-sidebar-header">
                        <h3>Receipt</h3>
                        <button className="close-btn" onClick={() => setShowReceipt(false)}>✕</button>
                    </div>

                    {selectedBill && (() => {
                        // Use the stored values directly for invoice items
                        const invoiceItems = selectedBill.items.map((item) => ({
                            id: item.id,
                            code: item.code || "",
                            name: item.name,
                            qty: Number(item.qty || 1),
                            unit: item.unit || "",
                            rate: Number(item.rate || 0),
                            discount: Number(item.discount || 0),   // use stored discount
                            amount: Number(item.amount || item.total || 0), // use stored amount
                        }));

                        const invoiceData = {
                            storeName,
                            storeAddress,
                            gstin,
                            phone,
                            billNo: selectedBill.id,
                            customerName: selectedBill.customer_name || selectedBill.customerName || "-",
                            items: invoiceItems,
                            discount: Number(selectedBill.extra_discount || selectedBill.extraDiscount || 0),
                            subtotal: Number(selectedBill.subtotal || 0),
                            total_discount: Number(selectedBill.total_discount || selectedBill.totalDiscount || 0),
                            net_amount: Number(selectedBill.net_amount || selectedBill.netAmount || 0),
                            gstIncluded: selectedBill.gst_included === 1 || selectedBill.gstIncluded === 1,
                            paymentMode: selectedBill.payment_mode 

                        };

                        console.log("Sending data to InvoiceReceipt:", invoiceData);

                        return (
                            <InvoiceReceipt
                                ref={receiptRef}
                                {...invoiceData}
                            />
                        );
                    })()}




                    {/* Print button inside sidebar */}
                    {/* <div className="print-bill-btn-container">
                        <button
                            className="print-bill-btn"
                            onClick={() => printBill({
                                ...selectedBill,
                                items: selectedBill.items.map((item) => ({
                                    ...item,
                                    amount: Number(item.total || item.net_amount || 0),
                                    rate: Number(item.rate || 0),
                                    discount: Number(item.discount || 0),
                                })),
                            })}
                        >
                            <Printer className="print-bill-icon" />
                            <span>Print</span>
                        </button>
                    </div> */}
                </div>



                {/* Dark overlay when sidebar open */}
                {showReceipt && <div className="overlay" onClick={() => setShowReceipt(false)} />}
            </div>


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
