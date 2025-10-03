// src/components/PreviousBillInvoice.js
import React, { forwardRef, useEffect } from "react";
import "./../assets/css/BillingReceipt.css";

const PreviousBillInvoice = forwardRef(
    ({ storeName, storeAddress, gstin, phone, billNo, customerName, items, discount, subtotal, netAmount, gstIncluded }, ref) => {
        const safeItems = Array.isArray(items) ? items : [];
        const extraDiscount = discount || 0;

        useEffect(() => {
            console.log("---- PreviousBillInvoice Props ----");
            console.log("Store:", storeName, storeAddress, gstin, phone);
            console.log("BillNo:", billNo, "Customer:", customerName);
            console.log("faeItems:", safeItems);
            console.log("Subtotal:", subtotal);
            console.log("Discount:", extraDiscount);
            console.log("Net Amount:", netAmount);
            console.log("GST Included:", gstIncluded);
            console.log("-------------------------------");
        }, [safeItems, extraDiscount, subtotal, netAmount, gstIncluded]);

        // GST calculation if needed
        let cgst = 0, sgst = 0;
        if (gstIncluded) {
            const gstRate = 0.09; // 9% each
            const gstAmount = netAmount * gstRate * 2;
            cgst = gstAmount / 2;
            sgst = gstAmount / 2;
        }

        return (
            <div className="receipt-section" ref={ref}>
                <div className="receipt-container">
                    <div className="receipt-header">
                        <span className="header-top-label" style={{marginBottom:'5px'}}>உ</span>
                        <p className="header-top-label" style={{ marginBottom: '10px', fontSize: '9px' }}>சிவமயம்</p>

                        <h2 className="receipt-store-name">{storeName}</h2>
                        <p>{storeAddress}</p>
                        <p>  Phone: {phone}</p>
                        <p style={{ textAlign: 'center', margin: "6px 0" }} className="cash-bill"><b>Cash Bill</b></p>
                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                            <p>Bill No: <b>{billNo}</b></p>
                            <p style={{ marginRight: '20px' }}>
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
                                    <td>{Number(item.total || 0).toFixed(2)}</td>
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
                        <span>₹ {Number(subtotal || 0).toFixed(2)}</span>
                    </div>

                    <div className="receipt-total">
                        <span>Discount:</span>
                        <span>- ₹ {Number(discount || 0).toFixed(2)}</span>
                    </div>

                    {gstIncluded ? (
                        <>
                            {cgst > 0 && (
                                <div className="receipt-total">
                                    <span>CGST (9%):</span>
                                    <span>₹ {cgst.toFixed(2)}</span>
                                </div>
                            )}
                            {sgst > 0 && (
                                <div className="receipt-total">
                                    <span>SGST (9%):</span>
                                    <span>₹ {sgst.toFixed(2)}</span>
                                </div>
                            )}
                        </>
                    ) : null}


                    <div className="receipt-total">
                        <span><b>Total:</b></span>
                        <span><b>₹ {Math.round(Number(netAmount || 0).toFixed(2))}</b></span>
                    </div>

                    <div className="receipt-divider dotted" />

                    <div className="receipt-footer">
                        {Number(discount || 0) > 0 && (
                            <p>
                                You saved <span style={{ fontWeight: "bold" }}>
                                    ₹{Math.floor(Number(discount || 0).toFixed(2))}
                                </span> today 🎉
                            </p>
                        )}
                        <p>Thank you for shopping!</p>
                        <p>Visit Again 🙏 </p>
                    </div>
                </div>
            </div>
        );
    }
);

export default PreviousBillInvoice;
