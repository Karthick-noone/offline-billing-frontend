// src/components/InvoiceReceipt.js
import React, { forwardRef, useEffect } from "react";
import "./../assets/css/BillingReceipt.css";
import { PrinterIcon } from "lucide-react";
const InvoiceReceipt = forwardRef(
    ({ storeName, storeAddress, gstin, phone, billNo, customerName, items, discount, subtotal, total_discount, net_amount, gstIncluded }, ref) => {
        const safeItems = Array.isArray(items) ? items : [];
        const extraDiscount = discount || 0;
        const totalItemDiscount = total_discount || 0;

        // totalAmount is sum of item rates * qty
        const totalAmount = safeItems.reduce((sum, item) => {
            const qty = Number(item.qty || 1);
            const rate = Number(item.rate || 0);
            return sum + rate;
        }, 0);


        const grandTotal = safeItems.reduce((sum, item) => {
            const qty = Number(item.qty || 1);
            const rate = Number(item.rate || 0);
            const itemDiscount = Number(item.discount || 0);
            return sum + (rate - itemDiscount);
        }, 0) - extraDiscount;



        // GST calculation if needed
        let cgst = 0, sgst = 0;
        if (gstIncluded) {
            const gstRate = 0.09; // 9% each
            const gstAmount = grandTotal * gstRate * 2;
            cgst = gstAmount / 2;
            sgst = gstAmount / 2;
        }

        useEffect(() => {
            console.log("---- InvoiceReceipt Props ----");
            console.log("Store:", storeName, storeAddress, gstin, phone);
            console.log("BillNo:", billNo, "Customer:", customerName);
            console.log("safe Items:", safeItems);
            console.log("Extra Discount:", extraDiscount);
            console.log("Grand Total:", grandTotal.toFixed(2));
            console.log("CGST:", cgst.toFixed(2), "SGST:", sgst.toFixed(2));
            console.log("-------------------------------");
        }, [safeItems, extraDiscount, grandTotal, cgst, sgst]);

        const handlePrint = () => {
            if (!ref.current) return;

            const content = ref.current.innerHTML;

            // // For Electron silent print
            // if (window.ipcRenderer) {
            //     window.ipcRenderer.send('print-bill', content);
            //     return;
            // }

            // Fallback for browser print
            const printWindow = window.open("", "", "width=300,height=600");
            printWindow.document.write(`
                <html>
                    <head>
                        <title>Receipt</title>
                        <link rel="stylesheet" href="./../assets/css/BillingReceipt.css" />
                          <style>
 @page {
    size: auto;      /* let printer handle paper width */
    margin: 0;       /* remove default print margins */
  }

  html, body {
    margin: 0;
    padding: 0;
    font-family: "Calibri", sans-serif;
    font-size: 12px;
    line-height: 1.2;
    width: 100%;
    background: #fff;
  }

  .header-top-label {
  text-decoration: underline;
  text-underline-offset: 2px; /* space between text and underline */
  font-weight: bold;
  font-size: 9px; /* optional, adjust as needed */
  margin-bottom: 5px;

}
  .receipt-section {
    width: 100%;
    margin: 0;
    padding: 0;
  }

  .receipt-container {
    width: 100%;
    max-width: 100%;
    background: #fff;
    margin: 0;
    padding: 0; /* removed padding */
    font-family: "Calibri", sans-serif;
    font-size: 12px;
    line-height: 1.2;
    border: none;
    overflow: hidden;
  }

  .receipt-header {
    text-align: center;
    margin: 0 0 6px 0;
    padding: 0;
  }

  .receipt-store-name {
    margin: 0;
    font-size: 18px;
    font-weight: bold;
  }

  .receipt-header p {
    margin: 0;
    font-size: 12px;
    text-align: center;
  }

  .receipt-divider {
    border-top: 1px solid #000;
    margin: 4px 0;
  }

  .receipt-divider.dotted {
    border-top: 1px dotted #000;
  }

  .receipt-table {
    width: 100%;
    border-collapse: collapse;
  }

  .receipt-table th,
  .receipt-table td {
    text-align: left;
    padding: 1px 0;
    font-size: 12px;
    max-width: 50px;
    white-space: normal;
    word-wrap: break-word;
    overflow-wrap: anywhere;
  }

  .receipt-table th {
    border-bottom: 1px solid #000;
  }

.receipt-total {
  display: flex;
  justify-content: space-between;
  font-weight: bold;
  margin: 2px 0;
  width: 100%;        /* Ensure it fits inside receipt */
  box-sizing: border-box; /* Include padding/borders */
  padding: 0 50px;     /* optional slight padding */
}
.cash-bill {
  text-decoration: underline;
  text-underline-offset: 4px; /* space between text and underline */
  font-weight: bold;
  font-size: 14px; /* optional, adjust as needed */
}

  .receipt-footer {
    text-align: center;
    margin-top: 6px;
    font-size: 11px;
  }
    .no-print { display: none; }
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

        return (
            <div className="receipt-section" ref={ref}>
                <div className="receipt-container">
                    <div className="receipt-header">
                        <span className="header-top-label" style={{marginBottom:'5px'}}>உ</span>
                        <p className="header-top-label" style={{ marginBottom: '10px', fontSize: '9px' }}>சிவமயம்</p>

                        <h2 className="receipt-store-name">{storeName}</h2>
                        <p>{storeAddress}</p>
                        <p> Phone: {phone}</p>
                        <p style={{ textAlign: 'center', margin: "6px 0" }} className="cash-bill"><b>Cash Bill</b></p>
                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                            <p>Bill No: <b>{billNo}</b></p>
                             <p style={{marginRight:'20px'}}>
                                {new Date().toLocaleDateString("en-GB")},{" "}
                                {new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                            </p>
                        </div>
                        
                        <p style={{ textAlign: "left" }}>Customer: <b>{customerName}</b></p>
                    </div>

                    <div className="receipt-divider" />

                    <table className="receipt-table">
                        <thead>
                            <tr>
                                <th>#</th>
                                <th>Item</th>
                                <th>Qty</th>
                                <th>Rate</th>
                                <th>Disc.</th>
                                <th>Amt</th>
                            </tr>
                        </thead>
                        <tbody>
                            {safeItems.map((item, idx) => (
                                <tr key={idx}>
                                    <td>{idx + 1}</td>
                                    <td>{item.name}</td>
                                    <td>{item.qty} {item.unit}</td>
                                    <td>{Number(item.unit === 'g' || item.unit === 'ml' ? item.rate : item.rate / item.qty || 0).toFixed(2)}</td>
                                    <td>{Number(item.discount || 0).toFixed(2)}</td>
                                    <td>{Number(item.rate - item.discount || 0).toFixed(2)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    <div className="receipt-divider" />

                    <div className="receipt-total" style={{ display: "flex", justifyContent: "space-around" }}>
                        <p>Items: {safeItems.length}</p>
                    </div>

                    <div className="receipt-total">
                        <span>Subtotal:</span>
                        <span>₹ {totalAmount.toFixed(2)}</span>
                    </div>

                    <div className="receipt-total">
                        <span>Discount:</span>
                        <span>- ₹ {totalItemDiscount.toFixed(2)}</span>
                    </div>

                    {extraDiscount > 0 && (
                        <div className="receipt-total">
                            <span>Extra Discount:</span>
                            <span>- ₹ {extraDiscount.toFixed(2)}</span>
                        </div>
                    )}

                    {gstIncluded && (
                        <>
                            <div className="receipt-total">
                                <span>CGST (9%):</span>
                                <span>₹ {cgst.toFixed(2)}</span>
                            </div>
                            <div className="receipt-total">
                                <span>SGST (9%):</span>
                                <span>₹ {sgst.toFixed(2)}</span>
                            </div>
                        </>
                    )}

                    <div className="receipt-total">
                        <span><b>Total:</b></span>
                        <span><b>₹ {Math.round(grandTotal.toFixed(2))}</b></span>
                    </div>

                    <div className="receipt-divider dotted" />

                    <div className="receipt-footer">
                        {(extraDiscount + totalItemDiscount) > 0 && (
                            <p>
                                You saved <span style={{ fontWeight: "bold" }}>
                                    ₹{(extraDiscount + totalItemDiscount).toFixed(2)}
                                </span> today 🎉
                            </p>
                        )}
                        <p>Thank you for shopping!</p>
                        <p>Visit Again 🙏</p>
                    </div>
                </div>
                <div className="no-print print-bill-btn-container" style={{ textAlign: "center", marginTop: 20 }}>
                    <button className="print-bill-btn" onClick={handlePrint} >
                        <PrinterIcon className="print-bill-icon" />
                        <span>Print Receipt</span>
                    </button>
                </div>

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
        );
    }
);

export default InvoiceReceipt;
