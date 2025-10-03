import React, { useState, useEffect, useRef, forwardRef, useImperativeHandle } from "react";
import "./../assets/css/BillingPage.css";
import { Edit2, Trash2, X, Check, ShoppingCart, RefreshCwIcon, Home, FileText, Plus, ClockFadingIcon, ClockAlertIcon } from "lucide-react";
// import Select from "react-select";
import { ApiUrl } from "../utils/api/ApiUrl";
import InvoiceReceipt from "./Invoice"
import PreviousBillInvoice from "./PreviousBillInvoice"
import CreatableSelect from "react-select/creatable";
// import { ipcRenderer } from "electron";
import GlobalAlert from "../components/GlobalAlert";

const BillingPage = forwardRef(({ navigate, blurBackground, showReceiptToggle, openLogin, isActivePage, showBillingShortcuts }, ref) => {
    const [dbItems, setDbItems] = useState([]); // All items from DB for selection
    const [items, setItems] = useState([]);     // Only items added to this bill    
    const [units, setUnits] = useState([]);     // Only items added to this bill    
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
    const [dropdownOpen, setDropdownOpen] = useState(false);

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
    const [alert, setAlert] = useState({ message: "", type: "success" });
    const [invoiceItems, setInvoiceItems] = useState([]);
    const [isPendingBill, setIsPendingBill] = useState(false); // true if currentBill was loaded from pending
    const [currentBillIsPending, setCurrentBillIsPending] = useState(false);
    const [currentPendingIndex, setCurrentPendingIndex] = useState(0);

    const receiptRef = useRef();
    const mobileRef = useRef(null); // Ref for mobile input
    const rateInputRef = useRef(null);
    const prevReceiptRef = useRef();     // Previous bill ref

    // console.log("Active Page", showBillingShortcuts)


    useEffect(() => {
        // Focus the input when this page becomes active
        if (isActivePage && nameInputRef.current) {
            nameInputRef.current.focus();
        }
    }, [isActivePage]);

    useEffect(() => {

        if (!showBillingShortcuts) return; // only attach if billing shortcuts are active

        const handleKeyDown = (e) => {
            // ---- Ctrl + key combinations ----
            if (e.ctrlKey) {
                switch (e.key.toLowerCase()) {
                    case "z": // Ctrl + Z => New Bill
                        e.preventDefault();
                        handleNewBill();
                        break;
                    case "s": // Ctrl + S => Save Bill
                        e.preventDefault();
                        handleSaveBill();
                        break;
                    case "p": // Ctrl + P => Previous Bill
                        e.preventDefault();
                        printPreviousBill();
                        break;
                    case "c": // Ctrl + C => Clear
                        e.preventDefault();
                        handleClear();
                        break;
                    case "h": // Ctrl + H => Open Login
                        e.preventDefault();
                        openLogin();
                        break;
                    case "b": // Ctrl + B => Toggle Receipt
                        e.preventDefault();
                        setShowReceipt((prev) => !prev);
                        break;
                    case "r": // Ctrl + R => Refresh
                        e.preventDefault(); // prevent browser default reload
                        handleRefresh();
                        break;
                    case "f": // Ctrl + F => focus item name input
                        if (nameInputRef.current && document.activeElement !== nameInputRef.current) {
                            nameInputRef.current.focus();
                            e.preventDefault(); // prevent default browser find
                        }
                        break;
                    default:
                        break;
                }
            }
            // No single-key handling anymore
        };

        window.addEventListener("keydown", handleKeyDown);

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [currentBill, items, customerName, customerMobile]);


    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.ctrlKey && e.key.toLowerCase() === "x") {
                e.preventDefault();
                if (pendingBills.length > 0) {
                    // Load the bill at the current index
                    const billToLoad = pendingBills[currentPendingIndex];
                    if (billToLoad) {
                        handleLoadBill(billToLoad.id);

                        // Move to next index, wrap around if at the end
                        setCurrentPendingIndex((prev) => (prev + 1) % pendingBills.length);
                    }
                }
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [pendingBills, currentPendingIndex]);


    // Expose focus method to parent
    useImperativeHandle(ref, () => ({
        focusItemInput: () => {
            if (nameInputRef.current) nameInputRef.current.focus();
        }
    }));

    // Autofocus on initial render
    useEffect(() => {
        if (nameInputRef.current) nameInputRef.current.focus();
    }, []);


    const closeReceipt = () => {
        setShowReceipt(!showReceipt)
        if (nameInputRef.current) nameInputRef.current.focus();

    }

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

    // useEffect(() => {
    //     fetch(`${ApiUrl}/api/bill-list/fetch-bill-details`)
    //         .then(res => res.json())
    //         .then(data => {
    //             console.log("📦 Bills fetched from backend:", data);
    //             setBills(data);

    //             if (data.length > 0) {
    //                 const latestBill = data.sort((a, b) => b.id - a.id)[0];
    //                 console.log("📌 Latest bill from backend:", latestBill);
    //                 setLastSavedBill(latestBill);
    //             }
    //         });
    // }, []);


    const fetchBills = () => {
        fetch(`${ApiUrl}/api/bill-list/fetch-bill-details`)
            .then((res) => res.json())
            .then((data) => {
                const billsData = Array.isArray(data) ? data : [];
                console.log("📦 Raw data from API:", billsData);

                setBills(billsData);

                // Determine next bill number
                const nextBillNo = billsData.length
                    ? Math.max(...billsData.map(b => b.id || 0)) + 1
                    : 1;

                setBillNo(nextBillNo);
                setCurrentBill({ id: nextBillNo, items: [] });

                // Initialize lastSavedBill from the latest bill
                if (billsData.length > 0) {
                    const latestBill = billsData
                        .filter(b => b && b.id != null)
                        .sort((a, b) => Number(b.id) - Number(a.id))[0];

                    setLastSavedBill(latestBill);
                }
            })
            .catch((err) => {
                console.error("❌ Error fetching bills:", err);
                setBillNo(1);
                setCurrentBill({ id: 1, items: [] });
            });
    };
    useEffect(() => {
        fetchBills();
    }, []);


    const printReceipt = () => {
        if (!receiptRef.current) return;

        const content = receiptRef.current.innerHTML; // define content first

        // --- Electron silent print ---
        // if (window.ipcRenderer) {
        //     window.ipcRenderer.send('print-bill', content);
        // } else {
        //     console.error("ipcRenderer not available");
        // }
        const printWindow = window.open("", "", "width=300,height=600");
        printWindow.document.write(`
      <html>
        <head>
          <title>Receipt</title>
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


  .receipt-section {
    width: 100%;
    margin: 0;
    padding: 0;
  }

  .header-top-label {
  text-decoration: underline;
  text-underline-offset: 2px; /* space between text and underline */
  font-weight: bold;
  font-size: 9px; /* optional, adjust as needed */
  margin-bottom: 5px;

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


    const getAmountForPrinting = (item) => {
        let factor = 1;

        if (item.unit === "g" && item.productUnit === "kg") factor = 0.001;
        if (item.unit === "ml" && item.productUnit === "ltr") factor = 0.001;
        // Add reverse conversions if needed

        const rate = Number(item.rate);
        const discount = Number(item.discount || 0);
        const qty = Number(item.qty);

        // Amount = (rate - discount) * qty * factor
        return (rate - discount) * qty * factor;
    };

    const handleSaveBill = async () => {
        if (items.length === 0) {
            console.warn("Cannot save an empty bill!");
            setAlert({ message: "Cannot save an empty bill!", type: "info" });
            return;
        }

        try {


            const extraDiscountValue = Number(discount) || 0;

            let subtotal = 0;
            let totalItemDiscount = 0;

            console.log("Items received:", items);

            const itemsForBackend = items.map((item, index) => {
                const recordQty = Number(item.qty || 1);
                const effectiveQty = (item.unit === "g" || item.unit === "ml") ? 1 : recordQty;

                const rate = Number(item.rate || 0);
                const discountValue = Number(item.discount || 0);

                const itemSubtotal = rate;
                subtotal += itemSubtotal;
                totalItemDiscount += discountValue;

                const total = Number(item.amount || itemSubtotal - discountValue); // <-- renamed

                console.log(`--- Item ${index + 1} ---`);
                console.log("Name:", item.name);
                console.log("Original Qty:", recordQty, "Unit:", item.unit, "Effective Qty:", effectiveQty);
                console.log("Rate:", rate);
                console.log("Discount:", discountValue);
                console.log("Total (for record):", total);
                console.log("Subtotal contribution:", itemSubtotal);

                return {
                    id: item.id || null,
                    code: item.code || "",
                    name: item.name,
                    qty: recordQty,
                    unit: item.unit,
                    rate,
                    discount: discountValue,
                    total, // <-- use total here
                    productDiscount: item.productDiscount || 0,
                };
            });


            console.log("Total Subtotal (sum of rate*effectiveQty):", subtotal);
            console.log("Total Item Discount:", totalItemDiscount);
            console.log("Extra Discount:", extraDiscountValue);

            const netAmount = subtotal - totalItemDiscount - extraDiscountValue;
            console.log("Net Amount:", netAmount);

            const billData = {
                billNo: currentBill.id || getNextBillNo(),
                paymentMode: paymentMode || "cash",
                customerName: customerName || "",
                customerMobile: customerMobile || "",
                gstIncluded: gstIncluded ? 1 : 0,
                subtotal,
                totalDiscount: totalItemDiscount,
                extraDiscount: extraDiscountValue,
                netAmount,
                items: itemsForBackend,
            };

            console.log("===== BILL DATA READY =====");
            console.table(itemsForBackend);
            console.log("Bill Summary:", billData);

            // Send to backend
            const response = await fetch(`${ApiUrl}/api/bills/save-bill`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(billData),
            });

            const result = await response.json().catch(() => ({}));
            console.log("Backend Response:", result);

            if (response.ok) {
                const savedBillId = result.billId || billData.billNo;

                try {
                    //  Fetch full bill details from DB using savedBillId
                    const res = await fetch(`${ApiUrl}/api/bill-list/fetch-single-bill?id=${savedBillId}`);
                    const billDataFromDB = await res.json();

                    console.log("Fetched bill from DB:", billDataFromDB);

                    if (res.ok && billDataFromDB) {
                        setPreviousBill(billDataFromDB);
                        setLastSavedBill(billDataFromDB);

                        // setBills((prev) => {
                        //     const filtered = prev.filter((b) => b.id !== currentBill.id);
                        //     return [...filtered, billDataFromDB];
                        // });

                        console.log("Bill saved & synced with DB:", billDataFromDB);
                    } else {
                        console.warn("Could not fetch full bill details, falling back to local data");
                        setPreviousBill({ id: savedBillId, ...billData });
                        setLastSavedBill({ id: savedBillId, ...billData });
                    }
                } catch (err) {
                    console.error("Error fetching saved bill details:", err);
                    setPreviousBill({ id: savedBillId, ...billData });
                    setLastSavedBill({ id: savedBillId, ...billData });
                }

                console.log("Bill saved successfully. Updated lastBill and bills state.");
                printReceipt();
                fetchItems();
                fetchBills();

                console.log('Saving bill:', savedBillId, 'currentBillIsPending:', currentBillIsPending);

                //  Remove from pending bills if this was loaded from pending
                if (currentBillIsPending) {
                    setPendingBills(prev => {
                        const filtered = prev.filter(b => b.id !== currentBill.id);
                        console.log('Updated pending bills:', filtered.map(b => b.id));
                        return filtered;
                    });
                }
                // Reset bill
                setCurrentBill({ id: getNextBillNo(), items: [] });
                setItems([]);
                setDiscount(0);
                setPaymentMode("");
                setCustomerName("");
                setCustomerMobile("");
                setGstIncluded(false);
                setCurrentBillIsPending(false);

                setAlert({ message: "Bill saved successfully!", type: "success" });

                // // Give React a small delay to render alert, then refresh
                // setTimeout(() => {
                //     window.location.reload();
                // }, 500); // 0.5 second delay

            } else {
                const msg = result.message?.trim() || "Server error";

                if (msg.toLowerCase().includes("insufficient stock")) {
                    setAlert({
                        message: msg.replace(/"/g, ""), // remove quotes if any
                        type: "error",
                    });

                } else {
                    setAlert({
                        message: "Failed to save bill: " + msg,
                        type: "error",
                    });
                }

                console.error("Failed to save bill:", msg);
            }

            console.log("===== END BILL PROCESSING =====");
        } catch (error) {
            console.error("Error saving bill:", error);
            setAlert({ message: "Error saving bill. Check console for details.", type: "error" });
        }

        nameInputRef.current?.focus();

    };


    useEffect(() => {
        if (previousBill) {
            console.log("📦 Previous Bill:", previousBill);
            console.log("📦 Previous Bill Items:", previousBill.items);
            console.log("Subtotal:", previousBill.subtotal);
            console.log("Discount:", previousBill.extra_discount || previousBill.total_discount);
            console.log("Net Amount:", previousBill.net_amount);
            console.log("GST Included:", previousBill.gst_included || previousBill.gstIncluded);
        }
    }, [previousBill]);


    const normalizeBill = (bill) => {
        const items = (bill.items || []).map((item) => {
            return {
                ...item,
                rate: Number(item.rate || 0),
                qty: Number(item.qty || 1),
                discount: Number(item.discount || 0),
                amount: Number(item.amount || 0), // take exactly what frontend sends
            };
        });

        const extraDiscount = Number((bill.extraDiscount ?? bill.extra_discount) || 0);
        const subtotal = Number(bill.subtotal || 0); // take from frontend
        const totalItemDiscount = Number(bill.total_discount || 0); // take from frontend
        const netAmount = Number(bill.net_amount || 0); // take from frontend

        return {
            ...bill,
            items,
            subtotal,
            totalDiscount: totalItemDiscount,
            extraDiscount,
            netAmount,
            customerName: bill.customerName ?? bill.customer_name ?? "-",
            customerMobile: bill.customerMobile ?? bill.customer_mobile ?? "-",
            paymentMode: bill.paymentMode ?? bill.payment_mode ?? "cash",
            gstIncluded: bill.gstIncluded ?? (bill.gst_included === 1),
        };
    };



    const printPreviousBill = () => {
        try {
            let lastBill = null;

            if (lastSavedBill) {
                lastBill = lastSavedBill; // use frontend data directly
            } else if (Array.isArray(bills) && bills.length > 0) {
                // Sort bills by id descending and take the first
                const sortedBills = bills
                    .filter(b => b && b.id != null)
                    .sort((a, b) => Number(b.id) - Number(a.id));
                lastBill = sortedBills[0]; // use frontend data directly
            }

            if (!lastBill) {
                console.warn("No previous bill found!");
                setAlert({ message: "No previous bill found!", type: "info" });
                return;
            }

            console.log("Last bill found:", lastBill);
            setPreviousBill(lastBill); // just set the bill as-is


            setTimeout(() => {
                try {
                    if (!prevReceiptRef.current) {
                        console.error(" prevReceiptRef.current is null");
                        return;
                    }

                    const content = prevReceiptRef.current.innerHTML;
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


  .receipt-section {
    width: 100%;
    margin: 0;
    padding: 0;
  }

  .header-top-label {
  text-decoration: underline;
  text-underline-offset: 2px; /* space between text and underline */
  font-weight: bold;
  font-size: 9px; /* optional, adjust as needed */
  margin-bottom: 5px;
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

                    console.log(" Previous bill printed successfully");
                } catch (innerError) {
                    console.error(" Error inside setTimeout printing:", innerError);
                } finally {
                    // Restore back to current bill
                    // setPreviousBill(null);
                }
            }, 200);
        } catch (error) {
            console.error(" Error in printPreviousBill:", error);
        }
    };

    const handleClear = () => {
        setNewItem({ code: "", name: "", qty: "", unit: "", rate: "", discount: "" });
        // setCustomerName("");
        // setCustomerMobile("");
        setGstIncluded(false);
        setTimeout(() => nameInputRef.current.focus(), 50);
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
        // Collect all bill IDs from saved bills and pending bills
        const allBillIds = [
            ...bills.map(b => b.id || 0),
            ...pendingBills.map(b => b.id || 0),
        ];

        // Include current bill if it has an ID
        if (currentBill.id != null) allBillIds.push(currentBill.id);

        // Return next bill number
        return allBillIds.length > 0 ? Math.max(...allBillIds) + 1 : 1;
    };


    const handleNewBill = () => {
        nameInputRef.current?.focus();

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
        saveCurrentBillIfNotEmpty(); // only saves if items exist

        nameInputRef.current?.focus();

        const billToLoad = pendingBills.find(b => b.id === billNo);

        if (billToLoad) {
            // Loaded pending bill becomes the current editable bill
            setCurrentBill({ ...billToLoad, items: billToLoad.items || [] });
            setItems(billToLoad.items || []);
            setBillNo(billToLoad.id);
            setCustomerName(billToLoad.customerName || "");
            setCustomerMobile(billToLoad.customerMobile || "");
            setGstIncluded(false);

            // Mark that this current bill is from pending
            setCurrentBillIsPending(true);

            // Log which bill is pending
            console.log(`Loaded bill #${billNo} from pending bills.`);
        } else {
            // New bill
            const newBillNo =
                pendingBills.length > 0 ? Math.max(...pendingBills.map(b => b.id || 0)) + 1 : 1;
            setCurrentBill({ id: newBillNo, items: [] });
            setItems([]);
            setBillNo(newBillNo);
            setCustomerName("");
            setCustomerMobile("");
            setGstIncluded(false);

            setCurrentBillIsPending(false);

            console.log(`Created new bill #${newBillNo}.`);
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
        fetch(`${ApiUrl}/api/units/fetch-units`)
            .then(res => res.json())
            .then(data => {
                setUnits(data);
                console.log("Fetched units:", data)
            })

            .catch(err => console.error(err));
    }, []);


    const fetchItems = () => {
        fetch(`${ApiUrl}/api/items/fetch-items`)
            .then(res => res.json())
            .then(data => {
                console.log("Fetched items from DB:", data);

                setDbItems(data);
                setItemOptions(
                    data.map(item => ({
                        value: item.id,
                        id: item.id,
                        label: item.name,
                        unit: item.unit_name || "",
                        rate: item.purchase_price || 0,
                        code: item.code ? item.code.toLowerCase() : "",
                        discount: item.discount,
                        stock: item.stock,
                        minstock: item.min_stock,
                    }))
                );
            })
            .catch(err => console.error(err));
    };
    useEffect(() => {
        fetchItems();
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


    const getConvertedAmount = (qty, unit, productUnit, rateOrDiscount) => {
        // Determine conversion factor
        let factor = 1;

        // Weight units
        if (productUnit === "kg" && unit === "g") factor = 0.001; // 500g = 0.5kg
        if (productUnit === "g" && unit === "kg") factor = 1000;  // 1kg = 1000g

        // Volume units
        if (productUnit === "ltr" && unit === "ml") factor = 0.001; // 500ml = 0.5ltr
        if (productUnit === "ml" && unit === "ltr") factor = 1000;  // 1ltr = 1000ml

        return qty * rateOrDiscount * factor;
    };



    // Sum totals from the added items directly
    const subTotal = currentBill.items
        .reduce((sum, item) => sum + item.rate, 0);

    const discountTotal = currentBill.items
        .reduce((sum, item) => sum + item.discount, 0);

    const totalPrice = currentBill.items
        .reduce((sum, item) => sum + item.amount, 0);



    const calculateRate = (unit, productUnit, productRate) => {
        let factor = 1;
        if (productUnit === "kg" && unit === "g") factor = 0.001;
        if (productUnit === "g" && unit === "kg") factor = 1000;
        if (productUnit === "ltr" && unit === "ml") factor = 0.001;
        if (productUnit === "ml" && unit === "ltr") factor = 1000;

        return productRate * factor;
    };

    const calculateDiscount = (unit, productUnit, productDiscount) => {
        let factor = 1;
        if (productUnit === "kg" && unit === "g") factor = 0.001;
        if (productUnit === "g" && unit === "kg") factor = 1000;
        if (productUnit === "ltr" && unit === "ml") factor = 0.001;
        if (productUnit === "ml" && unit === "ltr") factor = 1000;

        return productDiscount * factor;
    };

    const calculateAmount = (qty, ratePerUnit, discountPerUnit) => {
        return qty * (ratePerUnit - discountPerUnit);
    };



    const handleAddItem = () => {
        if (!newItem.name) return;

        const itemToAdd = {
            id: newItem.id || null,
            code: newItem.code || "",
            name: newItem.name,
            qty: !newItem.qty || newItem.qty <= 0 ? 1 : newItem.qty,
            unit: newItem.unit || "",
            rate: newItem.rate,
            discount: newItem.discount,
            amount: newItem.amount,
            productUnit: newItem.productUnit,
            stock: newItem.stock ?? null,       //  carry stock
            min_stock: newItem.min_stock ?? null, //  carry min stock
            source: newItem.isNew ? "new" : "db"  //  mark source
        };

        const updatedItems = [itemToAdd, ...items];
        setItems(updatedItems);
        setCurrentBill((prev) => ({ ...prev, items: updatedItems }));

        // Add to dropdown with source info
        if (!itemOptions.find(opt => opt.label === itemToAdd.name)) {
            setItemOptions([{ value: itemToAdd.name, label: itemToAdd.name, source: itemToAdd.source }, ...itemOptions]);
        }

        console.log("Added Item:", itemToAdd);
        console.log("Updated Items Table:", updatedItems);

        setNewItem({ code: "", name: "", qty: 0, unit: "", rate: 0, discount: 0, amount: 0, isNew: false });
        nameInputRef.current?.focus();
    };



    // Normalize units for calculations
    const normalizeUnit = (unit) => {
        if (!unit) return "";
        const u = unit.trim().toLowerCase();
        if (["kg", "g"].includes(u)) return u;
        if (["ltr", "ml"].includes(u)) return u;
        return u; // keep other units as-is
    };




    const handleCodeChange = (value) => {
        setNewItem((prev) => {
            const matchedItem = dbItems.find(
                (item) => item.code && item.code.toLowerCase() === value.toLowerCase()
            );

            if (matchedItem) {
                const qty = 1;
                const rate = Number(matchedItem.purchase_price) || 0;
                const discount = Number(matchedItem.discount) || 0;
                const amount = calculateAmount(qty, rate, discount); // better to use same calc function

                return {
                    ...prev,
                    id: matchedItem.id,
                    code: matchedItem.code,
                    name: matchedItem.name,
                    qty,
                    unit: matchedItem.unit_name || "",
                    productUnit: matchedItem.unit_name || "",
                    productRate: rate,
                    discount,
                    productDiscount: discount,
                    rate,
                    amount,
                };
            }

            return {
                ...prev,
                code: value.toLowerCase(),
            };
        });
    };




    const totalAmountCalculate = (qty, rate, discount) => {
        const total = (qty || 0) * (rate || 0);
        return total - (discount || 0);
    };


    const handleEditItem = (idx, field, value) => {
        const updatedItems = [...currentBill.items];
        updatedItems[idx] = {
            ...updatedItems[idx],
            [field]: value,
        };

        // Recalculate amount whenever qty, rate, or discount changes
        if (["qty", "rate", "discount"].includes(field)) {
            const { qty, rate, discount } = updatedItems[idx];
            updatedItems[idx].amount = totalAmountCalculate(qty, rate, discount);
        }

        setCurrentBill({ ...currentBill, items: updatedItems });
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

    const shortcuts = [
        { keys: "Ctrl + Z", action: "New Bill" },
        { keys: "Ctrl + X", action: "Pending Bill" },
        { keys: "Ctrl + S", action: "Print Bill" },
        { keys: "Ctrl + P", action: "Previous Bill" },
        { keys: "Ctrl + R", action: "Refresh" },
        { keys: "Ctrl + C", action: "Clear" },
        { keys: "Ctrl + H", action: "Admin" },
        { keys: "Ctrl + F", action: "Focus Item" },
        { keys: "Alt + F4", action: "Close" },
    ];

    //  Memoize your options
    const unitOptions = React.useMemo(() => {
        if (newItem.isNew || newItem.id === null) {
            return [
                // { value: "g", label: "g" },
                // { value: "ml", label: "ml" },
                ...units.map(u => ({ value: u.short_name, label: u.short_name })),
                ...(newItem.unit && !units.some(u => u.short_name === newItem.unit)
                    ? [{ value: newItem.unit, label: newItem.unit }]
                    : [])
            ];
        } else if (newItem.productUnit) {
            if (newItem.productUnit === "kg") return [{ value: "kg", label: "kg" }, { value: "g", label: "g" }];
            if (newItem.productUnit === "ltr") return [{ value: "ltr", label: "ltr" }, { value: "ml", label: "ml" }];
            return [{ value: newItem.productUnit, label: newItem.productUnit }];
        } else {
            return [];
        }
    }, [newItem, units]);

    //  Memoize selected value using the same options array
    const selectedUnitOption = React.useMemo(() => {
        return newItem.unit
            ? unitOptions.find((opt) => opt.value === newItem.unit) || { value: newItem.unit, label: newItem.unit }
            : null;
    }, [newItem.unit, unitOptions]);
    const validUnits = ["kg", "g", "ltr", "m", "k", "l", "ml", ...units.map(u => u.short_name)];


    const handleClearPendingBill = (clearedId) => {
        if (!clearedId) return;

        // Make a sorted shallow copy
        const current = [...pendingBills].sort((a, b) => a.id - b.id);

        // Remove the cleared bill
        const withoutCleared = current.filter(b => b.id !== clearedId);

        // Shift down ids for bills > clearedId
        const updatedPending = withoutCleared.map(b =>
            b.id > clearedId ? { ...b, id: b.id - 1 } : b
        );

        setPendingBills(updatedPending);

        // ✅ Case 1: If the cleared bill was NOT the current bill → just fix numbering
        if (currentBill?.id !== clearedId) {
            // If currentBill is itself a pending bill with id > clearedId, decrement its id too
            if (currentBillIsPending && currentBill.id > clearedId) {
                const newId = currentBill.id - 1;
                setCurrentBill(prev => ({ ...prev, id: newId }));
                setBillNo(newId);
            }
            return; // <-- don’t clear/reset items
        }

        // ✅ Case 2: If the cleared bill WAS the current bill
        const replacement = updatedPending.find(b => b.id === clearedId);

        if (replacement) {
            // Load the replacement
            setCurrentBill({ ...replacement, items: replacement.items || [] });
            setItems(replacement.items || []);
            setBillNo(replacement.id);
            setCustomerName(replacement.customerName || "");
            setCustomerMobile(replacement.customerMobile || "");
            setGstIncluded(!!replacement.gstIncluded);
            setCurrentBillIsPending(true);
        } else {
            // No replacement left → start fresh
            const nextBillNo = updatedPending.length > 0
                ? Math.max(...updatedPending.map(b => b.id || 0)) + 1
                : 1;

            setCurrentBill({ id: nextBillNo, items: [] });
            setItems([]);
            setBillNo(nextBillNo);
            setCustomerName("");
            setCustomerMobile("");
            setGstIncluded(false);
            setCurrentBillIsPending(false);
        }

        if (typeof fetchBills === "function") fetchBills();
    };



    return (
        <div className={`billing-container ${blurBackground ? "blur" : ""}`}>
            {/* Header */}
            <div className="billing-header">
                <div className="store-info">
                    <h2>{storeName}</h2>
                    {/* <h2>பாண்டியன் மளிகை ஸ்டோர்</h2> */}
                    <p className="tagline">Supermarket Billing System</p>
                </div>
                <div className="bill-date-info">
                    <p><strong>Date:</strong> {new Date().toLocaleDateString("en-GB")}</p>
                    <p><strong>Time:</strong> {new Date().toLocaleTimeString()}</p>
                </div>
                <button className="back-btn" onClick={openLogin}>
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
                            <span>{currentBill?.id}</span>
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
                                onChange={(e) => {
                                    const value = e.target.value;
                                    setCustomerName(value);

                                    // also update pendingBills copy
                                    if (currentBillIsPending) {
                                        setPendingBills((prev) =>
                                            prev.map((b) =>
                                                b.id === currentBill.id ? { ...b, customerName: value } : b
                                            )
                                        );
                                    }
                                }} onKeyDown={(e) => {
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
                    // onKeyDown={(e) => {
                    //     if (e.key === "Enter") {
                    //         e.preventDefault(); 
                    //         handleAddItem();
                    //     }
                    // }}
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
                                        ? { value: newItem.id, label: newItem.name }
                                        : newItem.name
                                            ? { value: newItem.name, label: newItem.name }
                                            : null
                                }
                                onMenuOpen={() => setDropdownOpen(true)}
                                onMenuClose={() => setDropdownOpen(false)}
                                onChange={(option) => {
                                    if (option?.__isNew__) {
                                        console.log("Selected: Newly Created Item", option.label);

                                        setNewItem({
                                            id: null,
                                            code: "",
                                            name: option.label,
                                            qty: 1,
                                            unit: "",
                                            rate: 0,
                                            discount: 0,
                                            productRate: 0,
                                            productUnit: "",
                                            amount: 0,
                                            isNew: true,
                                        });
                                        setTimeout(() => nameInputRef.current.focus(), 50);
                                    } else if (option) {
                                        console.log("Selected Item Source:", option.source || "db", option.label);

                                        const qty = 1;
                                        const rate = option.rate || 0;
                                        const discount = option.discount || 0;
                                        const amount = qty * (rate - discount);

                                        // ✅ Keep your existing calculation logic intact
                                        setNewItem({
                                            id: option.id || option.value,
                                            code: option.code || "",
                                            name: option.label,
                                            qty,
                                            unit: option.unit || "",
                                            productUnit: option.unit || "",
                                            productRate: rate,
                                            discount,
                                            rate,
                                            productDiscount: option.discount || 0,
                                            stock: option.stock,
                                            min_stock: option.min_stock,
                                            amount,
                                            isNew: option.source === "new",
                                        });
                                    }
                                }}
                                onCreateOption={(inputValue) => {
                                    console.log("Created New Item:", inputValue);

                                    const defaultUnit = units.length > 0 ? units[0].short_name : "g";

                                    const newItemObj = {
                                        id: null,
                                        code: "",
                                        name: inputValue,
                                        qty: 1,
                                        unit: defaultUnit,
                                        rate: 0,
                                        discount: 0,
                                        productRate: 0,
                                        productUnit: "",
                                        productDiscount: 0,
                                        amount: 0,
                                        isNew: true,
                                    };

                                    newItemObj.amount = 1 * (newItemObj.rate - newItemObj.discount);

                                    setNewItem(newItemObj);

                                    setTimeout(() => nameInputRef.current.focus(), 50);
                                }}
                                onKeyDown={(e) => {
                                    //  Only add item when Enter is pressed AND dropdown is closed
                                    if (e.key === "Enter" && !dropdownOpen) {
                                        if (newItem && newItem.name) {
                                            handleAddItem();
                                            setNewItem({ code: "", name: "", qty: 0, unit: "", rate: 0, discount: 0 });
                                        }
                                    }
                                }}
                                isSearchable
                                formatCreateLabel={(inputValue) => (
                                    <div className="create-option">
                                        <Plus size={14} style={{ marginRight: "6px" }} /> Create "{inputValue}"
                                    </div>
                                )}
                                noOptionsMessage={() => "Items Not Found"}
                                styles={{
                                    ...customSelectStyles,
                                    control: (provided, state) => ({
                                        ...customSelectStyles.control(provided, state),
                                    }),
                                }}
                            />


                        </div>


                        <div className="form-group">
                            <label>Qty</label>
                            <input
                                type="number"
                                min={1}
                                value={newItem.qty <= 0 ? "" : newItem.qty}
                                onChange={(e) => {
                                    const value = e.target.value;
                                    if (value === "" || Number(value) < 1) {
                                        setNewItem({ ...newItem, qty: "" });
                                    } else {
                                        const qty = Number(value);

                                        // For units other than g and ml, recalc
                                        if (newItem.unit !== "g" && newItem.unit !== "ml") {
                                            const ratePerUnit = calculateRate(newItem.unit, newItem.productUnit, newItem.productRate);
                                            const discountPerUnit = calculateDiscount(
                                                newItem.unit,
                                                newItem.productUnit,
                                                newItem.productDiscount || 0
                                            );
                                            const totalRate = ratePerUnit * qty;
                                            const totalDiscount = discountPerUnit * qty;
                                            const amount = calculateAmount(qty, ratePerUnit, discountPerUnit);

                                            setNewItem({
                                                ...newItem,
                                                qty,
                                                rate: totalRate,
                                                discount: totalDiscount,
                                                amount: Number(amount),
                                                productDiscount: discountPerUnit,
                                            });
                                        } else {
                                            // g or ml → only update qty
                                            setNewItem({ ...newItem, qty });
                                        }
                                    }
                                }}
                                onKeyDown={(e) => {
                                    if (["-", "+", "e"].includes(e.key)) e.preventDefault(); // prevent invalid input
                                    if (e.key === "Enter") {
                                        e.preventDefault();
                                        handleAddItem(newItem);
                                    }
                                }}
                                onBlur={() => {
                                    if (!newItem.qty || newItem.qty <= 0) {
                                        const rate = newItem.rate || 0;
                                        const discount = newItem.discount || 0;
                                        const amount = 1 * (rate - discount);

                                        setNewItem({ ...newItem, qty: 1, amount });
                                    }
                                }}
                            />
                        </div>


                        <div className="form-group">
                            <label>Unit</label>
                            <CreatableSelect
                                value={selectedUnitOption}
                                options={unitOptions}
                                onChange={(selectedOption) => {
                                    if (!selectedOption) return;
                                    const unit = selectedOption.value;

                                    // Restore previous values for this unit if they exist
                                    const savedValues = newItem.unitValues?.[unit];

                                    if (savedValues) {
                                        setNewItem({
                                            ...newItem,
                                            unit,
                                            rate: savedValues.rate,
                                            discount: savedValues.discount,
                                            amount: savedValues.amount,
                                            productDiscount: savedValues.productDiscount,
                                        });
                                    } else {
                                        // calculate per-unit values if switching to a new unit
                                        const ratePerUnit = calculateRate(unit, newItem.productUnit, newItem.productRate);
                                        const discountPerUnit = calculateDiscount(unit, newItem.productUnit, newItem.productDiscount || 0);
                                        const totalRate = ratePerUnit * (newItem.qty || 1);
                                        const totalDiscount = discountPerUnit * (newItem.qty || 1);
                                        const amount = calculateAmount(newItem.qty || 1, ratePerUnit, discountPerUnit);

                                        setNewItem({
                                            ...newItem,
                                            unit,
                                            rate: totalRate,
                                            discount: totalDiscount,
                                            amount: Number(amount),
                                            productDiscount: discountPerUnit,
                                            unitValues: {
                                                ...newItem.unitValues,
                                                [unit]: {
                                                    rate: totalRate,
                                                    discount: totalDiscount,
                                                    amount: Number(amount),
                                                    productDiscount: discountPerUnit,
                                                },
                                            },
                                        });
                                    }

                                    // Focus the next field (Qty input)
                                    setNewItem((prev) => ({ ...prev, unit }));
                                    rateInputRef.current?.focus();
                                }}


                                onInputChange={(inputValue, { action }) => {
                                    if (action === "input-change") {
                                        // update unit as user types
                                        setNewItem((prev) => ({ ...prev, unit: inputValue }));
                                    }
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter") {
                                        // e.preventDefault();
                                        // e.stopPropagation();
                                        if (newItem.unit) {
                                            // recalc on Enter too
                                            const ratePerUnit = calculateRate(newItem.unit, newItem.productUnit, newItem.productRate);
                                            const discountPerUnit = calculateDiscount(
                                                newItem.unit,
                                                newItem.productUnit,
                                                newItem.productDiscount || 0
                                            );
                                            const totalRate = ratePerUnit * (newItem.qty || 1);
                                            const totalDiscount = discountPerUnit * (newItem.qty || 1);
                                            const amount = calculateAmount(newItem.qty || 1, ratePerUnit, discountPerUnit);

                                            setNewItem({
                                                ...newItem,
                                                rate: totalRate,
                                                discount: totalDiscount,
                                                amount: Number(amount),
                                                productDiscount: discountPerUnit,
                                            });
                                        }
                                    }
                                }}
                                // options={
                                //     newItem.isNew || newItem.id === null
                                //         ? [
                                //             { value: "g", label: "g" },
                                //             { value: "ml", label: "ml" },
                                //             // { value: "kg", label: "kg" },
                                //             // { value: "ltr", label: "ltr" },
                                //             ...units.map(u => ({ value: u.short_name, label: u.short_name })),
                                //             ...(newItem.unit && !units.some(u => u.short_name === newItem.unit)
                                //                 ? [{ value: newItem.unit, label: newItem.unit }]
                                //                 : [])
                                //         ]
                                //         : newItem.productUnit
                                //             ? (() => {
                                //                 if (newItem.productUnit === "kg") return [{ value: "kg", label: "kg" }, { value: "g", label: "g" }];
                                //                 if (newItem.productUnit === "ltr") return [{ value: "ltr", label: "ltr" }, { value: "ml", label: "ml" }];
                                //                 return [{ value: newItem.productUnit, label: newItem.productUnit }];
                                //             })()
                                //             : []
                                // }
                                // isDisabled={!(newItem.isNew || newItem.id === null) && !validUnits.includes(newItem.unit)}
                                isDisabled={!(newItem.isNew || newItem.id === null) && !["kg", "k", "l", "m", "g", "ml", "ltr"].includes(newItem.unit)}

                                styles={customSelectStyles}
                                isSearchable

                            />

                        </div>

                        <div className="form-group">
                            <label>Rate</label>
                            <input
                                ref={rateInputRef}

                                type="number"
                                min={1} // only allow 1 or more
                                value={newItem.rate === 0 ? "" : newItem.rate} // show empty if 0
                                onChange={(e) => {
                                    const value = e.target.value;
                                    const rate = value === "" || Number(value) < 0 ? 0 : Number(value);

                                    const amount = (rate - (newItem.discount || 0));

                                    setNewItem({
                                        ...newItem,
                                        rate,
                                        amount
                                    });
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
                                value={newItem.discount === 0 ? "" : newItem.discount}
                                min={0}
                                onChange={(e) => {
                                    let discount = Number(e.target.value);
                                    if (!discount || discount < 0) discount = 0;

                                    const rate = newItem.rate || 0;
                                    const qty = newItem.qty || 1;

                                    const amount = (rate - discount);

                                    setNewItem({
                                        ...newItem,
                                        discount,
                                        amount,
                                    });
                                }}
                                // onKeyDown={(e) => {
                                //     if (["-", "+", "e"].includes(e.key)) e.preventDefault(); // block invalid keys
                                //     if (e.key === "Enter") {
                                //         e.preventDefault();
                                //         handleAddItem(newItem);
                                //     }
                                // }}
                                onBlur={() => {
                                    if (!newItem.discount || newItem.discount < 0) {
                                        const rate = newItem.rate || 0;
                                        const qty = newItem.qty || 1;
                                        const amount = (rate - 0);

                                        setNewItem({ ...newItem, discount: 0, amount });
                                    }
                                }}
                            />
                        </div>


                        <div className="form-group">
                            <label>Amount</label>
                            <input
                                type="number"
                                value={newItem.amount ? newItem.amount.toFixed(2) : ""}
                                readOnly
                            />
                        </div>

                        <div className="button-group">

                            <button
                                // ref={rateInputRef}
                                type="button"
                                onClick={handleAddItem}
                                className="btn btn-add"
                            >
                                Add
                            </button>

                            <button
                                type="button"
                                onClick={handleClear}
                                className="btn btn-clear"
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
                                    {/* <th>Unit</th> */}
                                    <th>Rate</th>
                                    <th>Discount(₹)</th>
                                    <th>Amount</th>
                                    <th>Remove</th>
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




                                                    {/* <td><input value={item.unit} onChange={e => handleEditItem(idx, "unit", e.target.value)}
                                                        onKeyDown={e => e.key === "Enter" && handleSaveEdit()}

                                                    /></td> */}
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
                                                    <td>{item.qty * (item.rate - item.discount)}</td>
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
                                                    <td style={{ whiteSpace: "normal", wordBreak: "break-word" }}>
                                                        {item.name}
                                                    </td>


                                                    <td>
                                                        {item.qty} {item.unit}
                                                        <br />
                                                        {item.source !== "new" && (
                                                            item.stock === 0 ? (
                                                                <span style={{ color: "red", fontSize: '11px' }}>Out of Stock</span>
                                                            ) : ((item.unit === "g" || item.unit === "ml" ? 1 : item.qty) > item.stock) ? (
                                                                <span style={{ color: "red", fontSize: '11px' }}>
                                                                    Only {item.stock} {item.unit} in stock
                                                                </span>
                                                            ) : null
                                                        )}
                                                    </td>


                                                    <td>{Number(item.unit === 'g' || item.unit === 'ml' ? item.rate : item.rate / item.qty || 0).toFixed(2)}</td>
                                                    <td>{item.discount}</td>
                                                    <td>{Number(item.amount).toFixed(2)}</td>



                                                    <td className="action-icons">
                                                        {/* <Edit2
                                                            size={18}
                                                            className="edit-icon"
                                                            onClick={() => setEditingIndex(idx)}
                                                        /> */}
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

                            <button className="bill-btn-secondary" onClick={handleRefresh}>
                                <RefreshCwIcon className="refresh-icon" /> <span>Refresh</span>
                            </button>

                            {pendingBills.filter(b => (b.items?.length || 0) > 0 && b.id !== currentBill.id).length > 0 && (
                                <div className="pending-bills">
                                    🔔 Pending bills (
                                    {pendingBills.filter(b => (b.items?.length || 0) > 0 && b.id !== currentBill.id).length})
                                    {pendingBills
                                        .filter(b => (b.items?.length || 0) > 0 && b.id !== currentBill.id)
                                        .map((bill) => (
                                            <div
                                                key={bill.id}
                                                className="bill-link"
                                                style={{
                                                    display: "flex",
                                                    alignItems: "center",
                                                    justifyContent: "space-between",
                                                    marginRight: "10px",
                                                    cursor: "pointer",
                                                }}
                                            >
                                                {/* Bill load click */}
                                                <span onClick={() => handleLoadBill(bill.id)} style={{ flex: 1 }}>
                                                    <ClockAlertIcon size={18} /> Bill No: {bill.id}
                                                </span>

                                                {/* X icon to clear */}
                                                <X
                                                    size={18}
                                                    style={{ marginLeft: "8px", cursor: "pointer", color: "red" }}
                                                    onClick={(e) => {
                                                        e.stopPropagation(); // prevent triggering load
                                                        handleClearPendingBill(bill.id);
                                                    }}
                                                />
                                            </div>
                                        ))}
                                </div>
                            )}

                        </div>

                        <div className="bill-amount-group">
                            <span className="bill-highlight">
                                Total Items: {currentBill.items.length}
                            </span>
                            <span className="bill-highlight">
                                Total Amount: ₹
                                {totalPrice.toFixed(2)}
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
                        {/* <div className="summary-row">
                            <span>Total Qty</span>
                            <span>{items.reduce((sum, item) => sum + Number(item.qty), 0)}</span>
                        </div> */}




                        <div className="summary-row">
                            <span>Sub Total</span>
                            <span>{subTotal.toFixed(2)}</span>

                        </div>

                        <div className="summary-row">
                            <span>Discount</span>
                            <span>{discountTotal.toFixed(2)}</span>

                        </div>
                        <div className="summary-row total">
                            <span>Total Amount</span>
                            <span className="highlight">₹ {totalPrice.toFixed(2)}</span>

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
                                ₹ {Math.round((Number(totalPrice) || 0) - (Number(discount) || 0))}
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
                            <button className="btn-primary" onClick={handleSaveBill}>Print Bill</button>
                            <button className="btn-secondary" onClick={printPreviousBill}>Previous Bill</button>
                        </div>
                        {/* <button className="btn-danger">Cancel</button> */}

                    </div>

                </div>
                <div className="footer-bottom-right">Seasense Softwares</div>


                {showReceiptToggle && (

                    <div className="receipt-toggle" onClick={() => setShowReceipt(!showReceipt)}>
                        <FileText size={28} />
                    </div>
                )}

                {/* Sidebar Receipt */}
                <div className={`receipt-sidebar ${showReceipt ? "open" : ""}`}>
                    <div className="receipt-sidebar-header">
                        <h3>Receipt</h3>
                        <button className="close-btn" onClick={closeReceipt}>
                            ✕
                        </button>
                    </div>
                    <InvoiceReceipt
                        ref={receiptRef}
                        storeName={storeName}
                        storeAddress={storeAddress}
                        gstin={gstin}
                        phone={phone}
                        billNo={currentBill?.id || billNo}          // always current bill number
                        customerName={customerName || "-"}          // current customer
                        items={items}                               // current bill items
                        discount={discount || 0}                    // current discount
                        gstIncluded={gstIncluded}                   // current GST included flag
                        paymentMode={paymentMode}
                    />

                </div>

                {/* Dark overlay when sidebar open */}
                {showReceipt && <div className="overlay" onClick={() => setShowReceipt(false)} />}
            </div>

            {previousBill && (
                <div style={{ display: "none" }}>
                    {/* {console.log("📦 Previous Bill Items:", previousBill.items)} */}

                    <PreviousBillInvoice
                        ref={prevReceiptRef}
                        storeName={storeName}
                        storeAddress={storeAddress}
                        gstin={gstin}
                        phone={phone}
                        billNo={previousBill.id}
                        customerName={previousBill.customer_name || previousBill.customerName || "-"}
                        items={previousBill.items}
                        discount={previousBill.extra_discount || previousBill.total_discount || 0}
                        subtotal={previousBill.subtotal || 0}      // send subtotal from previous bill
                        netAmount={previousBill.net_amount || 0}   // send net_amount from previous bill
                        gstIncluded={previousBill.gst_included || previousBill.gstIncluded || 0}
                        paymentMode={paymentMode}

                    />
                </div>
            )}



            <GlobalAlert
                message={alert.message}
                type={alert.type}
                onClose={() => setAlert({ message: "", type: "success" })}
            />

            <div className="shortcut-bar">
                {shortcuts.map((sc, idx) => (
                    <div key={idx} className="shortcut-item">
                        <span className="keys">{sc.keys}</span> - <span className="action">{sc.action}</span>
                    </div>
                ))}
            </div>

        </div>
    );

})

const customSelectStyles = {
    control: (provided, state) => ({
        ...provided,
        boxShadow: 'none',
        minHeight: '32px',
        height: '34px',
        fontSize: '13px',
        borderColor: state.isFocused ? "#2563eb" : "#ccc",
        '&:hover': {
            borderColor: "#2563eb",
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
    option: (provided, state) => {
        let bgColor = "white";
        let textColor = "#111827";

        if (state.isSelected) {
            bgColor = "#2563eb";  // dark blue selected
            textColor = "#fff";
        } else if (state.isFocused) {
            bgColor = "#2f69b4";  // lighter blue on hover
            textColor = "#fff";
        }

        // Handle active (mouse click and hold)
        if (state.isSelected && state.isFocused) {
            bgColor = "#1e40af"; // even darker blue while holding click
            textColor = "#fff";
        }

        return {
            ...provided,
            fontSize: "13px",
            padding: "5px 10px",
            cursor: "pointer",
            backgroundColor: bgColor,
            color: textColor,
        };
    },

};



export default BillingPage;
