import React, { useState, useEffect, useRef } from "react";
import "./../assets/css/BillingPage.css";
import { Edit2, Trash2, X, Check, ShoppingCart, RefreshCwIcon, Home, FileText } from "lucide-react";
import Select from "react-select";
import { ApiUrl } from "../utils/api/ApiUrl";
import InvoiceReceipt from "./InvoiceReceipt"
import CreatableSelect from "react-select/creatable";

export default function BillingPage({ navigate }) {
    const [dbItems, setDbItems] = useState([]); // All items from DB for selection
    const [items, setItems] = useState([]);     // Only items added to this bill    
    const [paymentMode, setPaymentMode] = useState("cash");
    const [customerName, setCustomerName] = useState("");
    const [customerMobile, setCustomerMobile] = useState("");
    const [receivedAmount, setReceivedAmount] = useState(0);
    const [discount, setDiscount] = useState(0);
    const [newItem, setNewItem] = useState({
        code: "",
        name: "",
        qty: 1,
        unit: "",
        rate: 0,
        discount: 0,
    });
    const [editingIndex, setEditingIndex] = useState(null);
    const [itemOptions, setItemOptions] = useState([]);
    const nameInputRef = useRef(null);
    const [billNo, setBillNo] = useState(null);
    const [currentBill, setCurrentBill] = useState({ id: null, items: [] });
    const [bills, setBills] = useState([]);
    const [pendingBills, setPendingBills] = useState([]);
    const [gstIncluded, setGstIncluded] = useState(false);
    const [storeName, setStoreName] = useState("");
    const [storeAddress, setStoreAddress] = useState("");
    const [gstin, setGstin] = useState("");
    const [phone, setPhone] = useState("");
    const [lastSavedBill, setLastSavedBill] = useState(null);
    const [showReceipt, setShowReceipt] = useState(false);
    const [previousBill, setPreviousBill] = useState(null);
    // const [itemOptionsState, setItemOptionsState] = useState(itemOptions); // dynamic options
    const [itemPlaceholder, setItemPlaceholder] = useState("Select item");

    const receiptRef = useRef();
    const mobileRef = useRef(null); // Ref for mobile input

    // const itemOptionsWithAdd = [
    //     { value: "__add_new__", label: "+ Add New Item" },
    //     ...itemOptions.map(item => ({
    //         value: item.code || item.name, // unique value
    //         label: item.name,
    //         code: item.code || "",
    //         unit: item.unit || "",
    //         rate: item.rate || 0,
    //         discount: item.discount || 0,
    //     }))
    // ];



    // Fetch store details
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

    useEffect(() => {
        // console.log("📡 Fetching bills from API...");

        fetch(`${ApiUrl}/api/bill-list/fetch-bill-details`)
            .then((res) => res.json())
            .then((data) => {
                console.log("📦 Raw data from API:", data);

                const billsData = Array.isArray(data) ? data : [];
                setBills(billsData);

                if (billsData.length > 0) {
                    const maxBillNo = Math.max(...billsData.map((b) => b.id || 0));
                    setBillNo(maxBillNo + 1);
                    setCurrentBill({ id: maxBillNo + 1, items: [] });
                } else {
                    setBillNo(1);
                    setCurrentBill({ id: 1, items: [] });
                }
            })
            .catch((err) => console.error("❌ Error fetching bills:", err));
    }, []);



    const printReceipt = () => {
        const content = receiptRef.current.innerHTML;
        const printWindow = window.open("", "", "width=300,height=600");
        printWindow.document.write(`
      <html>
        <head>
          <title>Receipt</title>
        <link rel="stylesheet" href="./../assets/css/BillingReceipt.css" />
          <style>
            body { font-family: "Poppins", "Segoe UI", "Roboto", sans-serif; font-size: 12px; }
            .receipt-section {
  flex: 1;
  max-height: 100%;      
  overflow-y: auto;      
  padding-right: 8px;
  box-sizing: border-box;
}


.receipt-container {
  flex: 2;
  max-width: 320px; 
  background: #fff;
  padding: 10px;
  border: 1px dashed #000;
  margin: 0 auto;
  font-family: "Courier New", monospace;
  font-size: 13px;
  line-height: 1.4;
  color: #000;
  overflow: hidden;

  /* height: 100vh;  */
}


.receipt-header {
  text-align: center;
}

.receipt-store-name {
  margin: 0;
  font-size: 20px;
}

.receipt-header p {
  margin: 0;
  font-size: 13px;
  text-align: center;
}

.receipt-divider {
  border-top: 1px solid #000;
  margin: 6px 0;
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
  padding: 2px 0;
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
  margin: 4px 0;
}

.receipt-footer {
  text-align: center;
  margin-top: 10px;
  font-size: 12px;
}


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



    const handleSaveBill = async () => {
        if (items.length === 0) {
            alert("Cannot save an empty bill!");
            return;
        }

        try {
            // Calculate totals
            const subtotal = items.reduce(
                (sum, item) => sum + Number(item.qty) * Number(item.rate),
                0
            );

            const totalDiscount = items.reduce(
                (sum, item) => sum + Number(item.qty) * Number(item.discount || 0),
                0
            );

            const netAmount = subtotal - totalDiscount - (discount || 0); // discount is extra discount

            // Prepare bill data
            const billData = {
                billNo: currentBill.id,
                paymentMode: paymentMode || "cash",
                customerName: customerName || "",
                customerMobile: customerMobile || "",
                gstIncluded: gstIncluded ? 1 : 0,
                subtotal,           // total of items without discounts
                totalDiscount,      // sum of item discounts
                extraDiscount: discount || 0, // additional discount
                netAmount,          // final amount to pay
                items: items.map((item) => ({
                    id: item.id || null,
                    code: item.code,
                    name: item.name,
                    qty: item.qty,
                    unit: item.unit,
                    rate: item.rate,
                    discount: (item.discount || 0) * item.qty,
                })),
            };

            console.log("Items being saved:", billData);



            // Send to backend
            const response = await fetch(`${ApiUrl}/api/bills/save-bill`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(billData),
            });

            let result;
            try {
                result = await response.json();
            } catch {
                result = {};
            }
            if (response.ok) {
                alert(`Bill saved successfully! Bill ID: ${result.billId}`);
                // Store the saved bill for reprinting
                // Normalize keys for InvoiceReceipt
                setLastSavedBill({
                    id: result.billId, // use backend generated bill id
                    customerName,
                    customerMobile,
                    items: billData.items,
                    discount: billData.extraDiscount,
                    subtotal,
                    totalDiscount,
                    netAmount,
                    gstIncluded: gstIncluded ? 1 : 0,   //  keep GST flag for printing

                });                // Remove saved bill from local bills
                setBills((prev) => prev.filter((b) => b.id !== currentBill.id));
                printReceipt();
                // Reset current bill
                setCurrentBill({ id: getNextBillNo(), items: [] });
                setItems([]);
                setDiscount(0);
                setPaymentMode("");
                setCustomerName("");
                setCustomerMobile("");
                setGstIncluded(false);
            } else {
                alert("Failed to save bill: " + (result.message || "Server error"));
                }
        } catch (error) {
            console.error("Error saving bill:", error);
            alert("Error saving bill. Check console for details.");
        }
    };

    const printPreviousBill = () => {
        try {
            const lastBill = lastSavedBill || (Array.isArray(bills) && bills.length > 0
                ? [...bills].sort((a, b) => b.id - a.id)[0]
                : null
            );

            if (!lastBill) {
                console.warn(" No previous bill found!");
                alert("No previous bill found!");
                return;
            }

            console.log(" Last bill found:", lastBill);

            // Temporarily render lastBill in InvoiceReceipt
            setPreviousBill({
                ...lastBill,
                customerName: lastBill.customerName || lastBill.customer_name,
                customerMobile: lastBill.customerMobile || lastBill.customer_mobile,
                gstIncluded: lastBill.gstIncluded === 1 || lastBill.gst_included === 1, // ✅ FIX
            });

            setTimeout(() => {
                try {
                    if (!receiptRef.current) {
                        console.error(" receiptRef.current is null");
                        return;
                    }

                    const content = receiptRef.current.innerHTML;
                    console.log("📄 Printing content:", content);

                    const printWindow = window.open("", "", "width=300,height=600");
                    if (!printWindow) {
                        console.error("❌ Failed to open print window");
                        return;
                    }

                    printWindow.document.write(`
                  <html>
                    <head>
                      <title>Previous Bill</title>
                      <link rel="stylesheet" href="./../assets/css/BillingReceipt.css" />
                      <style>
                        body { font-family: "Poppins", "Segoe UI", "Roboto", sans-serif; font-size: 12px; }
                        .receipt-section {
                          flex: 1;
                          max-height: 100%;
                          overflow-y: auto;
                          padding-right: 8px;
                          box-sizing: border-box;
                        }
                        .receipt-container {
                          flex: 2;
                          max-width: 320px;
                          background: #fff;
                          padding: 10px;
                          border: 1px dashed #000;
                          margin: 0 auto;
                          font-family: "Courier New", monospace;
                          font-size: 13px;
                          line-height: 1.4;
                          color: #000;
                          overflow: hidden;
                        }
                        .receipt-header { text-align: center; }
                        .receipt-store-name { margin: 0; font-size: 20px; }
                        .receipt-header p { margin: 0; font-size: 13px; text-align: center; }
                        .cash-bill { padding: 10px; }
                        .receipt-divider { border-top: 1px solid #000; margin: 6px 0; }
                        .receipt-divider.dotted { border-top: 1px dotted #000; }
                        .receipt-table { width: 100%; border-collapse: collapse; }
                        .receipt-table th, .receipt-table td {
                          text-align: left;
                          padding: 2px 0;
                          font-size: 12px;
                          max-width: 50px;
                          white-space: normal;
                          word-wrap: break-word;
                          overflow-wrap: anywhere;
                        }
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

                    console.log("✅ Previous bill printed successfully");
                } catch (innerError) {
                    console.error("❌ Error inside setTimeout printing:", innerError);
                } finally {
                    // Restore back to current bill
                    setPreviousBill(null);
                }
            }, 200);
        } catch (error) {
            console.error("❌ Error in printPreviousBill:", error);
        }
    };



    // Save current bill only if it has items
    const saveCurrentBillIfNotEmpty = () => {
        const items = currentBill.items || [];
        if (items.length > 0) { // Only save if there are items
            setPendingBills((prev) => {
                const exists = prev.find((b) => b.id === currentBill.id);
                const billToSave = {
                    ...currentBill,
                    items,
                    customerName,
                    customerMobile,
                };
                if (exists) {
                    return prev.map((b) => (b.id === currentBill.id ? billToSave : b));
                }
                return [...prev, billToSave];
            });
        }
    };


    // Get next bill number safely
    const getNextBillNo = () => {
        const allBillIds = bills.map((b) => b.id || 0);
        if (currentBill.id != null) allBillIds.push(currentBill.id);
        return allBillIds.length > 0 ? Math.max(...allBillIds) + 1 : 1;
    };

    const handleNewBill = () => {
        const items = currentBill.items || [];
        if (items.length === 0) {
            // No items, do NOT save or increment bill number
            return;
        }

        saveCurrentBillIfNotEmpty(); // only saves if items exist

        setPendingBills((prevBills) => {
            // Save current bill if it has items or customer info
            const items = currentBill.items || [];
            if (items.length > 0 || customerName || customerMobile) {
                const exists = prevBills.find((b) => b.id === currentBill.id);
                const billToSave = {
                    ...currentBill,
                    items,
                    customerName,
                    customerMobile,
                };
                if (exists) {
                    prevBills = prevBills.map((b) =>
                        b.id === currentBill.id ? billToSave : b
                    );
                } else {
                    prevBills = [...prevBills, billToSave];
                }
            }

            // Calculate new bill number safely
            const maxBillNo = prevBills.length > 0 ? Math.max(...prevBills.map((b) => b.id || 0)) : 0;
            const newBillNo = maxBillNo + 1;

            // Update current bill state
            setCurrentBill({ id: newBillNo, items: [] });
            setBillNo(newBillNo);
            setNewItem({ code: "", name: "", qty: 0, unit: "", rate: 0, discount: 0 });

            setItems([]);
            setDiscount(0);
            setCustomerName("");
            setCustomerMobile("");
            setGstIncluded(false);


            return prevBills;
        });
    };


    const handleLoadBill = (billNo) => {
        saveCurrentBillIfNotEmpty();

        const billToLoad = pendingBills.find((b) => b.id === billNo);
        if (billToLoad) {
            setCurrentBill({ ...billToLoad, items: billToLoad.items || [] });
            setItems(billToLoad.items || []);
            setBillNo(billToLoad.id);
            setNewItem({ code: "", name: "", qty: 0, unit: "", rate: 0, discount: 0 });

            // Load saved customer info
            setCustomerName(billToLoad.customerName || "");
            setCustomerMobile(billToLoad.customerMobile || "");
            setGstIncluded(false);

        } else {
            const newBillNo =
                pendingBills.length > 0 ? Math.max(...pendingBills.map((b) => b.id || 0)) + 1 : 1;
            setCurrentBill({ id: newBillNo, items: [] });
            setItems([]);
            setBillNo(newBillNo);
            setCustomerName("");
            setCustomerMobile("");
        }
        setDiscount(0);
    };




    // Refresh Page
    const handleRefresh = () => {
        window.location.reload();
    };
    const subtotal = items.reduce((sum, i) => sum + i.qty * i.rate, 0);
    const total = subtotal - discount;
    const totalProducts = items.reduce((sum, i) => sum + i.qty, 0);

    useEffect(() => {
        fetch(`${ApiUrl}/api/items/fetch-items`)
            .then(res => res.json())
            .then(data => {
                console.log("Fetched items from DB:", data);

                setDbItems(data); // keep DB items for react-select
                setItemOptions(
                    data.map(item => ({
                        value: item.id,
                        id: item.id,
                        label: item.name,
                        unit: item.unit_name || "",
                        rate: item.purchase_price || 0,
                        code: item.code,
                        discount: item.discount,
                    }))
                );
            })
            .catch(err => console.error(err));
    }, []);

    useEffect(() => {
        nameInputRef.current?.focus();
    }, []);

    const handleSelectItem = (selected) => {
        if (!selected) return;
        setNewItem({
            ...newItem,
            name: selected.label,
            code: selected.code,
            unit: selected.unit,
            rate: Number(selected.rate),
            qty: 1,
            discount: selected.discount,
        });
    };


    const handleAddItem = () => {
        // Require at least name for manual items; code can be optional
        if (!newItem.name) return;

        // Default values if empty
        const itemToAdd = {
            id: newItem.id || null,
            code: newItem.code || "",       // manual items may not have a code
            name: newItem.name,
            qty: newItem.qty && newItem.qty > 0 ? newItem.qty : 1,
            unit: newItem.unit || "",
            rate: newItem.rate && newItem.rate > 0 ? newItem.rate : 0,
            discount: newItem.discount || 0,
        };

        console.log("Added items", itemToAdd)

        // Add to current bill
        const updatedItems = [itemToAdd, ...items];
        setItems(updatedItems);
        setCurrentBill((prev) => ({ ...prev, items: updatedItems }));

        // If this is a new manual item, add it to itemOptions at top
        if (!itemOptions.find(opt => opt.label === itemToAdd.name)) {
            setItemOptions([{ value: itemToAdd.name, label: itemToAdd.name }, ...itemOptions]);
        }

        // Reset newItem for next entry
        setNewItem({ code: "", name: "", qty: 0, unit: "", rate: 0, discount: 0 });

        // Autofocus the select after reset
        setTimeout(() => {
            if (nameInputRef.current) {
                nameInputRef.current.focus();
            }
        }, 50);
    };





    const handleCodeChange = (code) => {
        setNewItem((prev) => ({ ...prev, code }));

        const matchedItem = dbItems.find((item) => item.code === code);

        if (matchedItem) {
            setNewItem({
                code: matchedItem.code,
                name: matchedItem.name,
                qty: 1, // default qty
                unit: matchedItem.unit_name || "",
                rate: matchedItem.sale_price || 0,
                discount: matchedItem.discount || 0,
            });
        }
    };
    const handleEditItem = (idx, field, value) => {
        const updatedItems = [...items];
        updatedItems[idx][field] = field === "qty" || field === "rate" || field === "discount" ? Number(value) : value;
        setItems(updatedItems);
    };


    const saveCurrentBill = () => {
        if (currentBill.items.length === 0) return; // skip empty bills

        setBills((prev) => {
            const exists = prev.find((b) => b.id === currentBill.id);
            if (exists) {
                return prev.map((b) =>
                    b.id === currentBill.id ? { ...currentBill } : b
                );
            }
            return [...prev, { ...currentBill }];
        });
    };



    const handleDeleteItem = (idx) => {
        const updatedItems = items.filter((_, i) => i !== idx);
        setItems(updatedItems);

        const updatedBill = {
            ...currentBill,
            items: updatedItems,
        };
        setCurrentBill(updatedBill);

        // Save immediately with the correct updated items
        setBills((prev) => {
            const exists = prev.find((b) => b.id === updatedBill.id);
            if (exists) {
                return prev.map((b) =>
                    b.id === updatedBill.id ? updatedBill : b
                );
            }
            return [...prev, updatedBill];
        });

        setTimeout(() => {
            if (nameInputRef.current) nameInputRef.current.focus();
        }, 50);
    };




    const handleSaveEdit = () => {
        setEditingIndex(null);

        setTimeout(() => {
            if (nameInputRef.current) nameInputRef.current.focus();
        }, 50);
    }

    // Total calculations
    const totalAmount = items.reduce((sum, item) => sum + (Number(item.qty) * Number(item.rate) + Number(item.discount)), 0);
    const netAmount = totalAmount - Number(discount || 0);
    const returnAmount = receivedAmount - netAmount;

    // helper function
    const validateDiscount = (discount, rate) => {
        if (!discount || discount < 0) return 0;       // no negative or empty
        if (discount > rate) return rate;              // cap at rate
        return discount;
    };

    // Function to calculate total amount
    const calculateTotalAmount = (items) => {
        return items.reduce((sum, item) => sum + Number(item.qty) * Number(item.rate) - Number(item.discount || 0), 0);
    };

    // Function to handle extra discount input
    const handleExtraDiscount = (value) => {
        const totalAmount = calculateTotalAmount(items); // use current items
        let discountValue = Number(value) || 0;

        // Cap discount to total amount
        if (discountValue > totalAmount) discountValue = totalAmount;

        setDiscount(discountValue);
    }



    // Validation function
    const handleMobileChange = (value) => {
        // Remove non-digit characters
        let cleaned = value.replace(/\D/g, "");

        // Restrict to max 10 digits
        if (cleaned.length > 10) cleaned = cleaned.slice(0, 10);

        // Only allow first digit 6-9 if length >= 1
        if (cleaned.length > 0 && !/^[6-9]/.test(cleaned[0])) {
            cleaned = cleaned.slice(1);
        }

        return cleaned;
    };


    return (
        <div className="billing-container">
            {/* Header */}
            <div className="billing-header">
                <div className="store-info">
                    <h2>பாண்டியன் ஸ்டோர்</h2>
                    <p className="tagline">Supermarket Billing System</p>
                </div>
                <div className="bill-date-info">
                    <p><strong>Date:</strong> {new Date().toLocaleDateString("en-GB")}</p>
                    <p><strong>Time:</strong> {new Date().toLocaleTimeString()}</p>
                </div>
                <button className="back-btn" onClick={() => navigate("home")}>
                    <Home className="home-icon" /> <span>Home</span>
                </button>
            </div>

            {/* Billing Section */}
            <div className="billing-section">
                {/* Left Panel */}
                <div className="left-panel">

                    <div className="customer-info-row">

                        <div className="bill-no-info">
                            <span>Bill No:</span>
                            <span>{currentBill.id}</span>
                        </div>

                        <div className="payment-input-field">
                            <label>Payment Mode</label>
                            <select
                                value={paymentMode}
                                onChange={(e) => setPaymentMode(e.target.value)}
                            >
                                <option value="cash">Cash</option>
                                <option value="online">Online</option>
                            </select>
                        </div>

                        <div className="name-input-field">
                            <label>Customer Name</label>
                            <input
                                type="text"
                                // placeholder="Enter customer name"
                                value={customerName}
                                onChange={(e) => setCustomerName(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter") {
                                        mobileRef.current.focus(); // Focus mobile input on Enter
                                    }
                                }}
                            />
                        </div>

                        <div className="number-input-field">
                            <label>Mobile Number</label>
                            <input
                                ref={mobileRef} // Attach ref here
                                type="tel"
                                // placeholder="Enter mobile number"
                                value={customerMobile}
                                onChange={(e) => setCustomerMobile(handleMobileChange(e.target.value))}
                            />
                        </div>

                        <div className="gst-input-field">
                            <label className="gst-label">GST</label>

                            <div className="gst-checkbox">
                                <input
                                    id="gstIncluded"
                                    type="checkbox"
                                    checked={gstIncluded}
                                    onChange={(e) => setGstIncluded(e.target.checked)}
                                />
                                <label htmlFor="gstIncluded">Included</label>
                            </div>
                        </div>


                    </div>
                    {/* Add Item Form */}
                    <div className="add-item-form"
                        onKeyDown={(e) => {
                            if (e.key === "Enter") {
                                e.preventDefault(); // prevent form submission if inside a form
                                handleAddItem();
                            }
                        }}
                    >
                        <div className="form-group">
                            <label>Item Code</label>
                            <input
                                type="text"
                                value={newItem.code}
                                onChange={(e) => handleCodeChange(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter") {
                                        e.preventDefault();
                                        handleAddItem();
                                    }
                                }} />
                        </div>

                        <div className="form-group item-name-group">
                            <label>Item Name</label>
                            <CreatableSelect
                                ref={nameInputRef}
                                className="item-name-select"
                                options={itemOptions}
                                value={
                                    newItem.id
                                        ? { value: newItem.id, label: newItem.name }   // ✅ sync with DB id
                                        : newItem.name
                                            ? { value: newItem.name, label: newItem.name } // manual item
                                            : { value: "__add_new__", label: "" }
                                }
                                onChange={(option) => {
                                    if (option.value === "__add_new__") {
                                        setNewItem({ id: null, code: "", name: "", qty: 1, unit: "", rate: 0, discount: 0 });
                                        setTimeout(() => nameInputRef.current.focus(), 50);
                                    } else {
                                        setNewItem({
                                            ...newItem,
                                            id: option.id || option.value,  // preserve id
                                            code: option.code || "",
                                            name: option.label,
                                            unit: option.unit || "",
                                            rate: option.rate || 0,
                                            discount: option.discount || 0,
                                        });
                                    }
                                }}
                                onCreateOption={(inputValue) => {
                                    setNewItem({ id: null, ...newItem, name: inputValue }); //  force new items to have id=null
                                    handleAddItem();
                                }}
                                isSearchable
                                autoFocus
                                styles={customSelectStyles}
                            />



                        </div>

                        <div className="form-group">
                            <label>Qty</label>
                            <input
                                type="number"
                                min={1}
                                value={newItem.qty <= 0 ? "" : newItem.qty} // show empty if 0 or negative
                                onChange={(e) => {
                                    const value = e.target.value;
                                    if (value === "" || Number(value) < 1) {
                                        setNewItem({ ...newItem, qty: "" });
                                    } else {
                                        setNewItem({ ...newItem, qty: Number(value) });
                                    }
                                }}
                                onKeyDown={(e) => {
                                    if (["-", "+", "e"].includes(e.key)) {
                                        e.preventDefault();
                                    }
                                    if (e.key === "Enter") {
                                        e.preventDefault();
                                        // default qty to 1 if empty
                                        const itemWithQty = {
                                            ...newItem,
                                            qty: !newItem.qty || newItem.qty <= 0 ? 1 : newItem.qty,
                                        };
                                        handleAddItem(itemWithQty);
                                    }
                                }}
                                onBlur={() => {
                                    if (!newItem.qty || newItem.qty <= 0) {
                                        setNewItem({ ...newItem, qty: 1 });
                                    }
                                }}
                            />

                        </div>


                        <div className="form-group">
                            <label>Unit</label>
                            <input
                                type="text"
                                value={newItem.unit}
                                onChange={(e) => setNewItem({ ...newItem, unit: e.target.value })}
                            // placeholder="Enter unit"
                            />
                        </div>


                        <div className="form-group">
                            <label>Rate</label>
                            <input
                                type="number"
                                min={1} // only allow 1 or more
                                value={newItem.rate === 0 ? "" : newItem.rate} // show empty if 0
                                onChange={(e) => {
                                    const value = e.target.value;
                                    if (value === "" || Number(value) < 1) {
                                        setNewItem({ ...newItem, rate: "" }); // allow empty, block 0 or negative
                                    } else {
                                        setNewItem({ ...newItem, rate: Number(value) });
                                    }
                                }}
                                onKeyDown={(e) => {
                                    if (["-", "+", "e"].includes(e.key)) {
                                        e.preventDefault(); // block negative, +, e, 0
                                    }
                                }}
                            />
                        </div>


                        <div className="form-group">
                            <label>Discount</label>
                            <input
                                type="number"
                                value={newItem.discount === 0 ? "" : newItem.discount} // show empty if 0
                                onChange={e => {
                                    const val = validateDiscount(Number(e.target.value), newItem.rate);
                                    setNewItem({ ...newItem, discount: val });
                                }}
                                onKeyDown={e => {
                                    if (["-", "e", "+"].includes(e.key)) {
                                        e.preventDefault(); // block invalid keys
                                    }
                                    if (e.key === "Enter") {
                                        handleAddItem(); // or handleSaveEdit if editing
                                    }
                                }}
                            />


                            {/* <input type="number" value={newItem.discount === 0 ? "" : newItem.discount}
                                                        onChange={e => {
                                                            const val = validateDiscount(Number(e.target.value), newItem.rate);
                                                            handleEditItem( "discount", val);
                                                        }}
                                                        onKeyDown={e => {
                                                            if (e.key === "-" || e.key === "e" || e.key === "+") {
                                                                e.preventDefault();
                                                            }
                                                            if (e.key === "Enter") handleSaveEdit();
                                                        }}
                                                    /> */}
                        </div>



                        <div className="button-group">
                            <button type="button" onClick={handleAddItem} style={{ marginRight: '5px' }}>Add</button>
                            <button
                                type="button"
                                onClick={() => {
                                    setNewItem({ code: "", name: "", qty: "", unit: "", rate: "", discount: "" });
                                    setCustomerName("");
                                    setCustomerMobile("");
                                    setGstIncluded(false);
                                }}
                            >
                                Clear
                            </button>
                        </div>
                    </div>

                    {/* Items Table */}
                    <div className="table-section">
                        <table className="items-table">
                            <thead>
                                <tr>
                                    <th>Code</th>
                                    <th>Name</th>
                                    <th>Qty</th>
                                    <th>Unit</th>
                                    <th>Rate</th>
                                    <th>Discount(₹)</th>
                                    <th>Amount</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {currentBill.items.length > 0 ? (
                                    currentBill.items.map((item, idx) => (
                                        <tr key={idx}>
                                            {editingIndex === idx ? (
                                                <>
                                                    <td><input value={item.code} onChange={e => handleEditItem(idx, "code", e.target.value)}
                                                        onKeyDown={e => e.key === "Enter" && handleSaveEdit()}

                                                    /></td>
                                                    <td><input value={item.name} onChange={e => handleEditItem(idx, "name", e.target.value)}
                                                        onKeyDown={e => e.key === "Enter" && handleSaveEdit()}

                                                    /></td>
                                                    <td>
                                                        <input
                                                            type="number"
                                                            min={1}
                                                            value={item.qty > 0 ? item.qty : ""} // allow empty input
                                                            onChange={e => {
                                                                const value = e.target.value === "" ? "" : Math.max(0, Number(e.target.value));
                                                                handleEditItem(idx, "qty", value);
                                                            }}
                                                            onBlur={() => {
                                                                if (!item.qty || item.qty <= 0) handleEditItem(idx, "qty", 1);
                                                            }}
                                                            onKeyDown={e => {
                                                                if (e.key === "-" || e.key === "e" || e.key === "+") {
                                                                    e.preventDefault();
                                                                }
                                                                if (e.key === "Enter") {
                                                                    if (!item.qty || item.qty <= 0) handleEditItem(idx, "qty", 1);
                                                                    handleSaveEdit();
                                                                }
                                                            }}
                                                        />
                                                    </td>




                                                    <td><input value={item.unit} onChange={e => handleEditItem(idx, "unit", e.target.value)}
                                                        onKeyDown={e => e.key === "Enter" && handleSaveEdit()}

                                                    /></td>
                                                    <td><input type="number" value={item.rate === 0 ? "" : item.rate}
                                                        onChange={e => handleEditItem(idx, "rate", Number(e.target.value) || 0)}
                                                        onKeyDown={e => {
                                                            if (e.key === "-" || e.key === "e" || e.key === "+") {
                                                                e.preventDefault();
                                                            }
                                                            if (e.key === "Enter") handleSaveEdit();
                                                        }}
                                                    /></td>
                                                    <td><input type="number" value={item.discount === 0 ? "" : item.discount}
                                                        onChange={e => {
                                                            const val = validateDiscount(Number(e.target.value), item.rate);
                                                            handleEditItem(idx, "discount", val);
                                                        }}
                                                        onKeyDown={e => {
                                                            if (e.key === "-" || e.key === "e" || e.key === "+") {
                                                                e.preventDefault();
                                                            }
                                                            if (e.key === "Enter") handleSaveEdit();
                                                        }}
                                                    /></td>
                                                    <td>{(Number(item.qty) * Number(item.rate) - Number(item.qty) * Number(item.discount)).toFixed(2)}</td>
                                                    <td className="action-icons">
                                                        <Check
                                                            size={18}
                                                            className="save-icon"
                                                            onClick={handleSaveEdit}
                                                        />
                                                        <X
                                                            size={18}
                                                            className="cancel-icon"
                                                            onClick={() => {
                                                                setEditingIndex(null);

                                                                // Refocus Item Name after cancel
                                                                setTimeout(() => {
                                                                    if (nameInputRef.current) nameInputRef.current.focus();
                                                                }, 50);
                                                            }} />
                                                    </td>
                                                </>
                                            ) : (
                                                <>
                                                    <td>{item.code}</td>
                                                    <td>{item.name}</td>
                                                    <td>{item.qty}</td>
                                                    <td>{item.unit}</td>
                                                    <td>{item.rate}</td>
                                                    <td>{item.discount}</td>
                                                    <td>{(Number(item.qty) * Number(item.rate) - Number(item.qty) * Number(item.discount)).toFixed(2)}</td>
                                                    <td className="action-icons">
                                                        <Edit2
                                                            size={18}
                                                            className="edit-icon"
                                                            onClick={() => setEditingIndex(idx)}
                                                        />
                                                        <Trash2
                                                            size={18}
                                                            className="delete-icon"
                                                            onClick={() => handleDeleteItem(idx)}
                                                        />
                                                    </td>
                                                </>
                                            )}
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="8" style={{ textAlign: "center" }}>No items added</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                    <div className="bill-action-row">
                        <div className="bill-button-group">
                            <button className="bill-btn-primary" onClick={handleNewBill}>New Bill</button>
                            {/* {bills.length > 0 && (
                                <button className="bill-btn-primary" onClick={handlePreviousBill}>
                                    Previous Bill
                                </button>
                            )} */}
                            <button className="bill-btn-secondary" onClick={handleRefresh}>
                                <RefreshCwIcon className="refresh-icon" /> <span>Refresh</span>
                            </button>

                            {pendingBills.filter(b => (b.items?.length || 0) > 0 && b.id !== currentBill.id).length > 0 && (
                                <div className="pending-bills">
                                    🔔 {pendingBills.filter(b => (b.items?.length || 0) > 0 && b.id !== currentBill.id).length} pending bill(s) on hold &nbsp; | &nbsp;
                                    {pendingBills.filter(b => (b.items?.length || 0) > 0 && b.id !== currentBill.id).map((bill) => (
                                        <span
                                            key={bill.id}
                                            className="bill-link"
                                            onClick={() => handleLoadBill(bill.id)}
                                            style={{ cursor: "pointer", marginRight: "10px" }}
                                        >
                                            Bill No: {bill.id}
                                        </span>
                                    ))}
                                </div>
                            )}

                        </div>

                        <div className="bill-amount-group">

                            <span className="bill-highlight">
                                Total Items: {items.length}

                            </span>
                            <span className="bill-highlight">
                                Total Amount: ₹
                                {items
                                    .reduce((sum, item) => sum + Number(item.qty) * Number(item.rate) - Number(item.qty) * Number(item.discount || 0), 0)
                                    .toFixed(2)}
                            </span>
                        </div>
                    </div>

                </div>

                <div className="right-panel">
                    <div className="summary-box">
                        <h3 className="summary-title"><ShoppingCart /> <span>Billing Summary</span> </h3>

                        <div className="summary-row">
                            <span>Total Items</span>
                            <span>{items.length}</span>
                        </div>
                        <div className="summary-row">
                            <span>Total Qty</span>
                            <span>{items.reduce((sum, item) => sum + Number(item.qty), 0)}</span>
                        </div>

                        <div className="summary-row">
                            <span>Sub Total</span>
                            <span>{items
                                .reduce((sum, item) => sum + Number(item.qty) * Number(item.rate), 0)
                                .toFixed(2)}</span>
                        </div>

                        <div className="summary-row">
                            <span>Discount</span>
                            <span>{items.reduce((sum, item) => sum + Number(item.qty) * item.discount, 0).toFixed(2)}</span>
                        </div>

                        <div className="summary-row total">
                            <span>Total Amount</span>
                            <span className="highlight">₹ {items
                                .reduce((sum, item) => sum + Number(item.qty) * Number(item.rate) - Number(item.qty) * Number(item.discount || 0), 0)
                                .toFixed(2)}</span>
                        </div>

                        <div className="summary-input">
                            <label>Extra Discount</label>
                            <input
                                type="number"
                                value={discount || ""}
                                onChange={(e) => handleExtraDiscount(e.target.value)}
                                placeholder="Enter discount"
                                onKeyDown={e => {
                                    if (e.key === "-" || e.key === "e" || e.key === "+") {
                                        e.preventDefault();
                                    }

                                }}
                            />
                        </div>

                        <div className="summary-row net">
                            <span>Net Amount</span>
                            <span className="highlight">
                                ₹ {(
                                    items.reduce((sum, item) => sum + Number(item.qty) * Number(item.rate) - Number(item.qty) * Number(item.discount || 0), 0)
                                    - (discount || 0)
                                ).toFixed(2)}
                            </span>
                        </div>

                        {/* <div className="summary-input">
                            <label>Received Amount</label>
                            <input
                                type="number"
                                value={receivedAmount}
                                onChange={(e) => setReceivedAmount(Number(e.target.value))}
                                placeholder="Enter received amount"
                            />
                        </div> */}

                        {/* <div className="summary-row return">
                            <span>Return Amount</span>
                            <span>₹{returnAmount.toFixed(2)}</span>
                        </div> */}
                        {/* <div style={{ display: "flex", justifyContent: "center", padding: "20px" }}>
                            <Receipt items={items} total={total} />
                        </div> */}
                        <div className="summary-actions">
                            <button className="btn-primary" onClick={handleSaveBill}>Save Bill</button>
                            <button className="btn-secondary" onClick={printPreviousBill}>Previous Bill</button>
                        </div>
                        {/* <button className="btn-danger">Cancel</button> */}

                    </div>
                </div>
                {/* <div className="receipt-section" ref={receiptRef}>
                    <div className="receipt-container">
                        <div className="receipt-header">

                            <div className="store-logo-section">

                                <h2 className="receipt-store-name">{storeName}</h2>
                            </div>

                            <p>{storeAddress}</p>
                            <p>GST No: {gstin}</p>
                            <p> {phone}</p>
                            <span style={{textDecoration:'underline'}}>Cash Bill</span>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <p>Bill No: {billNo}</p>
                                <p> {new Date().toLocaleDateString("en-GB")},    {new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                                </p>
                            </div>
                            <p style={{ textAlign: 'left' }}>Name: {customerName}</p>
                        </div>

                        <div className="receipt-divider" />


                        <table className="receipt-table">
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Item</th>
                                    <th>Qty</th>
                                    <th>Rate</th>
                                    <th>Amt</th>
                                </tr>
                            </thead>
                            <tbody>
                                {items.map((item, idx) => (
                                    <tr key={idx}>
                                        <td>{idx + 1}</td>
                                        <td>{item.name}</td>
                                        <td>{item.qty}</td>
                                        <td>{item.rate.toFixed(2)}</td>
                                        <td>{(item.qty * item.rate).toFixed(2)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        <div className="receipt-divider" />
                        <div className="receipt-total" style={{ display: 'flex', justifyContent: 'space-around' }}>

                            <p>Items: {items.length}</p>
                            <p>Qty: <span>{totalProducts}</span></p>
                        </div>
                        <div className="receipt-total">
                            <span>Subtotal:</span>
                            <span>₹ {subtotal.toFixed(2)}</span>
                        </div>
                        <div className="receipt-total">
                            <span>Discount:</span>
                            <span>- ₹ {discount.toFixed(2)}</span>
                        </div>
                        <div className="receipt-total">
                            <span><b>Total:</b></span>
                            <span><b>₹ {total.toFixed(2)}</b></span>
                        </div>


                        <div className="receipt-divider dotted" />

                        <div className="receipt-footer">
                            <p>You saved ₹ {discount.toFixed(2)} today 🎉</p>
                            <p>Thank you for shopping!</p>
                            <p>Visit Again 🙏</p>
                        </div>
                    </div>
                </div> */}

                <div className="receipt-toggle" onClick={() => setShowReceipt(!showReceipt)}>
                    <FileText size={28} />
                </div>

                {/* Sidebar Receipt */}
                <div className={`receipt-sidebar ${showReceipt ? "open" : ""}`}>
                    <div className="receipt-sidebar-header">
                        <h3>Receipt</h3>
                        <button className="close-btn" onClick={() => setShowReceipt(false)}>
                            ✕
                        </button>
                    </div>
                    <InvoiceReceipt
                        ref={receiptRef}
                        storeName={storeName}
                        storeAddress={storeAddress}
                        gstin={gstin}
                        phone={phone}
                        billNo={previousBill ? previousBill.id : billNo}
                        customerName={previousBill ? previousBill.customerName : customerName}
                        items={previousBill ? previousBill.items : items}
                        discount={previousBill ? previousBill.discount : discount}
                        gstIncluded={previousBill ? previousBill.gstIncluded : gstIncluded}
                    />

                </div>

                {/* Dark overlay when sidebar open */}
                {showReceipt && <div className="overlay" onClick={() => setShowReceipt(false)} />}
            </div>
        </div>
    );

}


const customSelectStyles = {
    control: (provided, state) => ({
        ...provided,
        // border: '1px solid #ccc',
        boxShadow: 'none',
        minHeight: '32px',
        height: '34px',
        fontSize: '13px',
        '&:hover': {
            // border: '1px solid #ccc',
        },
    }),
    input: (provided) => ({
        ...provided,
        margin: 0,
        padding: '0 5px',
    }),
    valueContainer: (provided) => ({
        ...provided,
        padding: '0 5px',
        height: '34px',
    }),
    indicatorsContainer: (provided) => ({
        ...provided,
        height: '34px',
    }),
    option: (provided, state) => ({
        ...provided,
        fontSize: '13px',  // reduce option font size here
        padding: '5px 10px',
    }),
};


