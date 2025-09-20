// src/components/InvoiceReceipt.js
import React, { forwardRef } from "react";
import "./../assets/css/BillingReceipt.css";

const InvoiceReceipt = forwardRef(
   ({ storeName, storeAddress, gstin, phone, billNo, customerName, items, discount, gstIncluded }, ref) => {
    const safeItems = Array.isArray(items) ? items : [];
    const discountValue = discount || 0;

    const subtotal = safeItems.reduce((sum, i) => sum + (i.qty || 0) * (i.rate || 0), 0);
    const totalDiscount = safeItems.reduce((sum, i) => sum + ((i.discount || 0) * (i.qty || 0)), 0);
    const totalProducts = safeItems.reduce((sum, i) => sum + i.qty, 0);

    const taxable = subtotal - totalDiscount - discountValue; // final amount (includes GST if applicable)

    let gstAmount = 0;
    let cgst = 0;
    let sgst = 0;

    if (gstIncluded) {
        const gstRate = 0.09;
        gstAmount = Math.round(taxable * gstRate * 2 * 100) / 100; //  total GST portion
        cgst = (gstAmount / 2);
        sgst = (gstAmount / 2);
    }

    const total = taxable; // GST stays within this amount, not added again



        return (
            <div className="receipt-section" ref={ref}>
                <div className="receipt-container">
                    <div className="receipt-header">
                        {/* <div className="store-logo-section"> */}
                        <h2 className="receipt-store-name">{storeName}</h2>
                        {/* </div> */}

                        <p>{storeAddress}</p>
                        <p>GST No: {gstin}  Phone: {phone}</p>
                        <p style={{ textDecoration: "underline", }} className="cash-bill"><b>Cash Bill</b></p>

                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                            <p><b>Bill No:</b> {billNo}</p>
                            <p>
                                {new Date().toLocaleDateString("en-GB")},{" "}
                                {new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                            </p>
                        </div>
                        <p style={{ textAlign: "left" }}><b>Customer:</b> {customerName}</p>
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
                            {items.map((item, idx) => {
                                const itemTotal = item.qty * item.rate;
                                const itemDiscount = (item.discount || 0) * item.qty;
                                const netAmount = itemTotal - itemDiscount;

                                return (
                                    <tr key={idx}>
                                        <td>{idx + 1}</td>
                                        <td>{item.name}</td>
                                        <td>{item.qty}{item.unit}</td>
                                        <td>{item.rate}</td>
                                        <td>{itemDiscount}</td>
                                        <td>{netAmount}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>

                    <div className="receipt-divider" />
                    <div className="receipt-total" style={{ display: "flex", justifyContent: "space-around" }}>
                        <p>Items: {items.length}</p>
                        <p>
                            Qty: <span>{totalProducts}</span>
                        </p>
                    </div>
                    <div className="receipt-total">
                        <span>Subtotal:</span>
                        <span>₹ {subtotal}</span>
                    </div>
                    <div className="receipt-total">
                        <span>Discount:</span>
                        <span>- ₹ {totalDiscount}</span>
                    </div>
                    {discount > 0 && (
                        <div className="receipt-total">
                            <span>Extra Discount:</span>
                            <span>- ₹ {discount}</span>
                        </div>
                    )}

                    {gstIncluded && (
                        <>
                            <div className="receipt-total">
                                <span>CGST (9%):</span>
                                <span>₹ {cgst}</span>
                            </div>
                            <div className="receipt-total">
                                <span>SGST (9%):</span>
                                <span>₹ {sgst}</span>
                            </div>
                        </>
                    )}

                    <div className="receipt-total">
                        <span><b>Total:</b></span>
                        <span><b>₹ {total}</b></span>
                    </div>

                    <div className="receipt-divider dotted" />

                    <div className="receipt-footer">
                        {(discountValue + totalDiscount) > 0 && (
                            <p>
                                You saved <span style={{ fontWeight: 'bold' }}>₹{discountValue + totalDiscount}</span> today 🎉
                            </p>
                        )}
                        <p>Thank you for shopping!</p>
                        <p>Visit Again 🙏</p>
                    </div>
                </div>
            </div>
        );
    }
);

export default InvoiceReceipt;
