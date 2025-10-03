import React, { useState, useEffect, useRef } from "react";
import { Store, Plus, X, Search, MoreVertical, PencilLine, PencilLineIcon, Edit2, Trash2 } from "lucide-react";
import "./../assets/css/AddItemForm.css";
import axios from "axios";
import { ApiUrl } from "../utils/api/ApiUrl";
import Select from "react-select";
import GlobalAlert from "../components/GlobalAlert";
import CreatableSelect from "react-select/creatable";

export default function AddItemPage({ navigate }) {
  const [formData, setFormData] = useState({
    name: "",
    hsn: "",
    unit_id: "",
    category_id: "",
    code: "",
    salePrice: "",
    purchasePrice: "",
    stock: "",
    minStock: "",
    discount: 0,
    full_name: "",
    short_name: ""
  });

  const [categories, setCategories] = useState([]);
  const [units, setUnits] = useState([]);
  const [items, setItems] = useState([]);
  const [popupItem, setPopupItem] = useState(null);
  const [unitPopupOpen, setUnitPopupOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [selectedUnit, setSelectedUnit] = useState("");
  const [selectedItem, setSelectedItem] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [popupPosition, setPopupPosition] = useState({ top: 0, left: 0 });
  const [editingItemId, setEditingItemId] = useState(null);
  const [activeItemId, setActiveItemId] = useState(null);
  const inputRef = useRef(null);
  const popupRef = useRef(null);
  const [alert, setAlert] = useState({ message: "", type: "success" });
  const [editingUnitId, setEditingUnitId] = useState(null);
  const dropdownRef = useRef(null);
  const nameInputRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const outOfStockItems = items.filter(item => item.stock <= item.min_stock);

  useEffect(() => {
    // Categories
    fetch(`${ApiUrl}/api/categories/fetch-categories`)
      .then(res => res.json())
      .then(data => {
        console.log("Fetched categories:", data);
        setCategories(data);
      })
      .catch(err => console.error("Error fetching categories:", err));

    // Units
    fetch(`${ApiUrl}/api/units/fetch-units`)
      .then(res => res.json())
      .then(data => {
        console.log("Fetched units:", data);
        setUnits(data);
      })
      .catch(err => console.error("Error fetching units:", err));

    // Items
    fetch(`${ApiUrl}/api/items/fetch-items`)
      .then(res => res.json())
      .then(data => {
        console.log("Fetched items:", data);
        setItems(data);
      })
      .catch(err => console.error("Error fetching items:", err));
  }, []);


  // Close popup on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (popupRef.current && !popupRef.current.contains(e.target)) setPopupItem(null);
      if (inputRef.current && !inputRef.current.contains(e.target)) setSearchOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Handle form input change
  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };


  useEffect(() => {
    const purchase = parseFloat(formData.purchasePrice) || 0;
    const sale = parseFloat(formData.salePrice) || 0;

    setFormData(prev => ({
      ...prev,
      discount: purchase && sale ? purchase - sale : 0
    }));
  }, [formData.purchasePrice, formData.salePrice]);


  const handleAddNewUnit = async (e) => {
    e.preventDefault();
    const payload = { full_name: formData.full_name, short_name: formData.short_name };

    try {
      const res = await fetch(`${ApiUrl}/api/units/add-units`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to add unit");

      // Add new unit to state
      setUnits(prev => [data, ...prev]);

      setAlert({ message: "Unit added successfully!", type: "success" });
      setUnitPopupOpen(false);

      // Reset form
      setFormData({ full_name: "", short_name: "" });

    } catch (error) {
      console.error(error);
      setAlert({ message: error.message || "Operation failed", type: "error" });
    }
  };


  const handleAdd = async (e) => {
    e.preventDefault();
    if (!formData.name) return;

    // Compute discount
    const purchase = parseFloat(formData.purchasePrice) || 0;
    const sale = parseFloat(formData.salePrice) || 0;
    const discount = purchase && sale ? purchase - sale : 0;

    const payload = {
      name: formData.name,
      hsn: formData.hsn,
      code: formData.code,
      category_id: formData.category_id,
      unit_id: selectedUnit.base || null,
      sale_price: sale,
      purchase_price: purchase,
      stock: formData.stock,
      min_stock: formData.minStock,
      discount: discount,
    };

    try {
      let res, data;

      if (editingItemId) {
        // Update item
        res = await fetch(`${ApiUrl}/api/items/update-items/${editingItemId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to update item");

        // Update local state
        setItems(prev =>
          prev.map(item => (item.id === editingItemId ? data : item))
        );
        setAlert({ message: "Item updated successfully!", type: "success" });
        setEditingItemId(null);
      } else {
        // Add new item
        res = await fetch(`${ApiUrl}/api/items/add-items`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to add item");

        // Refetch all items to get unit_name and keep state in sync
        const itemsRes = await fetch(`${ApiUrl}/api/items/fetch-items`);
        const itemsData = await itemsRes.json();
        if (!itemsRes.ok) throw new Error(itemsData.error || "Failed to fetch items");

        setItems(itemsData);
        setAlert({ message: "Item added successfully!", type: "success" });

        // Refetch categories if needed
        const catRes = await fetch(`${ApiUrl}/api/categories/fetch-categories`);
        const catData = await catRes.json();
        if (!catRes.ok) throw new Error(catData.error || "Failed to fetch categories");
        setCategories(catData);
      }

      // Reset form
      setFormData({
        name: "",
        hsn: "",
        unit_id: "",
        category_id: "",
        code: "",
        salePrice: "",
        purchasePrice: "",
        stock: "",
        minStock: "",
        discount: "",
      });
      setSelectedUnit({ base: "" });
      nameInputRef.current?.focus();


    } catch (error) {
      setAlert({ message: error.message || "Operation failed", type: "error" });
    }
  };



  const handleUnitSave = () => {
    setUnitPopupOpen(false);
    setFormData(prev => ({ ...prev, unit_id: selectedUnit.base }));
  };


  const generateSequentialItemCode = (items = []) => {
    if (!Array.isArray(items) || items.length === 0) {
      return "ITM-0001"; // start fresh
    }

    const lastItem = items[items.length - 1];
    let lastCodeNum = 0;

    if (lastItem?.code && lastItem.code.startsWith("ITM-")) {
      const parts = lastItem.code.split("-");
      lastCodeNum = parseInt(parts[1], 10) || 0;
    }

    const nextNum = (lastCodeNum + 1).toString().padStart(4, "0");
    return `ITM-${nextNum}`;
  };


const handleDeleteItem = (itemId) => {
  if (!itemId) return;

  axios
    .delete(`${ApiUrl}/api/items/delete-items/${itemId}`)
    .then((res) => {
      setItems((prev) => {
        const updatedItems = prev.filter((item) => item.id !== itemId);

        // if deleted item was active → move active to next or prev
        if (activeItemId === itemId) {
          const deletedIndex = prev.findIndex((item) => item.id === itemId);

          // pick next item if available, else previous
          const nextItem = updatedItems[deletedIndex] || updatedItems[deletedIndex - 1];

          if (nextItem) {
            setActiveItemId(nextItem.id);
            setSelectedItem(nextItem);
          } else {
            // list became empty
            setActiveItemId(null);
            setSelectedItem(null);
          }
        }

        return updatedItems;
      });

      setPopupItem(null);
      setAlert({ message: "Item deleted successfully!", type: "success" });
    })
    .catch((err) => {
      console.error(err);
      setAlert({ message: "Failed to delete item", type: "error" });
    });
};


  const clearForm = (e) => {
    if (e) e.preventDefault();

    const clearedData = {
      name: "",
      hsn: "",
      code: "",
      category_id: "",
      unit_id: "",
      salePrice: "",
      purchasePrice: "",
      stock: "",
      minStock: "",
      discount: "",
    };

    setFormData(clearedData);
    setSelectedUnit({ base: "" });
    setEditingItemId(null);

    console.log("Form cleared:", clearedData);
    console.log("Selected unit cleared:", { base: "" });
    console.log("Editing mode reset:", null);
  };



  const handleCreateCategory = async (inputValue) => {
    try {
      // Call API to add the new category to the database
      const res = await fetch(`${ApiUrl}/api/categories/add-categories`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category_name: inputValue })
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Failed to add category");

      // Add the newly created category to state
      setCategories(prev => [...prev, data]);

      // Select the newly created category
      setFormData(prev => ({
        ...prev,
        category_id: data.id
      }));

      setAlert({ message: "Category added successfully!", type: "success" });

    } catch (error) {
      console.error(error);
      setAlert({ message: error.message || "Failed to create category", type: "error" });
    }
  };

  const handleNumberChange = (field) => (e) => {
    let value = e.target.value.replace(/[^0-9.]/g, ""); // allow only numbers and decimals
    if (value !== "") value = Number(value);
    else value = "";

    setFormData((prev) => {
      const updated = { ...prev, [field]: value };

      // Auto-update salePrice when purchasePrice changes
      if (field === "purchasePrice") {
        updated.salePrice = value; // always follow purchasePrice
      }

      // Auto-update discount
      if (updated.salePrice !== "" && updated.purchasePrice !== "") {
        updated.discount = updated.purchasePrice - updated.salePrice;
      } else {
        updated.discount = 0;
      }

      return updated;
    });
  };

  const categoryOptions = React.useMemo(() => [
    { value: "", label: "Select Category" },
    ...categories.map(cat => ({ value: cat.id, label: cat.category_name }))
  ], [categories]);

  const selectedCategory = React.useMemo(() => {
    return formData.category_id
      ? categoryOptions.find(cat => cat.value === formData.category_id)
      : categoryOptions[0];
  }, [formData.category_id, categoryOptions]);


  const unitOptions = React.useMemo(() => [
    { value: "__add_new__", label: "Add New Unit" },
    { value: "", label: "Select Unit" },
    ...units.map(u => ({ value: u.id, label: u.full_name }))
  ], [units]);

  const selectedUnitOption = React.useMemo(() => {
    return selectedUnit.base
      ? unitOptions.find(u => u.value === selectedUnit.base)
      : unitOptions[1]; // default "Select Unit"
  }, [selectedUnit.base, unitOptions]);

  return (
    <div className="page-container">

      {/* Topbar */}
      <header className="topbar">
        <span className="topbar-link active" onClick={() => navigate("AddItem")}>PRODUCTS</span>
        <span className="topbar-link" onClick={() => navigate("AddCategory")}>CATEGORY</span>
        <span className="topbar-link" onClick={() => navigate("AddUnits")}>UNITS</span>


        <div className="out-of-stock-select" ref={dropdownRef}>
          <div
            className="dropdown-btn"
            onClick={() => setDropdownOpen(prev => !prev)}
            style={{
              backgroundColor: outOfStockItems.length > 0 ? "#ff4d4f" : "#2d7a2d",
              color: "#fff"
            }}
          >
            {outOfStockItems.length > 0 ? (
              <>
                Out of Stock: {outOfStockItems.length}
                <span className="dropdown-arrow">▼</span>
              </>
            ) : (
              "All items in stock!"
            )}
          </div>


          {dropdownOpen && outOfStockItems.length > 0 && (
            <ul className="dropdown-menu">
              {outOfStockItems.map(item => (
                <li key={item.id} className="dropdown-item">
                  <span className="item-name">{item.name}</span>
                  <span className="item-min-stock">
                    {Number(item.stock) === 0
                      ? "Sold Out"
                      : Number(item.stock) % 1 === 0
                        ? Number(item.stock) // whole number → no decimals
                        : Number(item.stock).toFixed(2) // has decimals → 2 digits
                    } {item.stock > 0 ? item.unit_name : ""}
                  </span>
                </li>
              ))}
            </ul>

          )}
        </div>



      </header>

      <div className="content-row">

        {/* Sidebar */}
        <aside className="sidebar-menu">
          <span className="item-header"> ITEMS ({items.length})
          </span>
          <div className="logo-section">
            <div className="unit-search-container" ref={inputRef}>
              <Search size={20} className="unit-search-icon" />
              <input
                type="text"
                placeholder="Search items..."
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
              // autoFocus
              />
              {searchValue && (
                <X
                  size={20}
                  className="clear-unit-search-icon"
                  onClick={() => setSearchValue("")}
                />
              )}
            </div>
          </div>

          <div className="side-menu-wrapper">
            <div className="menu-header">
              <span className="col-item-head">ITEM</span>
              <span className="col-qnt-head">STOCK</span>
              <span className="col-qnt-head">ACTIONS</span>
            </div>

            <ul className="side-menu-items">
              {(items.filter(item =>
                !searchValue || item.name.toLowerCase().includes(searchValue.toLowerCase())
              )).length > 0 ? (
                items
                  .filter(item =>
                    !searchValue || item.name.toLowerCase().includes(searchValue.toLowerCase())
                  )
                  .map((item, idx) => {
                    // Set first item active if none active
                    if (!activeItemId && idx === 0) {
                      setActiveItemId(item.id);
                      setSelectedItem(item);
                    }

                    return (
                      <li
                        key={item.id}
                        className={`menu-row 
              ${activeItemId === item.id ? "active-item" : ""} 
              ${Number(item.stock) <= Number(item.min_stock) ? "low-stock" : ""}`}
                        onClick={() => {
                          setActiveItemId(item.id);
                          setSelectedItem(item);
                        }}
                      >

                        <span className="col-item">{idx + 1}. {item.name}</span>
                        <span
                          className="col-stock"
                          style={{
                            color: item.stock > 0 ? "" : "red",
                            fontSize: item.stock > 0 ? "" : "11px",
                          }}
                        >
                          {Number(item.stock) === 0
                            ? "Sold Out"
                            : Number(item.stock) % 1 === 0
                              ? Number(item.stock) // whole number → no decimals
                              : Number(item.stock).toFixed(2) // has decimals → 2 digits
                          }{" "}
                          {item.stock > 0
                            ? units.find((u) => u.id === item.unit_id)?.short_name || ""
                            : ""}
                        </span>


                        <div
                          className="item-actions-buttons"
                          onClick={(e) => e.stopPropagation()} // prevent li onClick when editing/deleting
                        >
                          <Edit2
                            className="pencil-icon"
                            size={18}
                            onClick={() => {
                              setFormData({
                                name: item.name || "",
                                hsn: item.hsn || "",
                                code: item.code || "",
                                category_id: item.category_id || "",
                                unit_id: item.unit_id || "",
                                salePrice: item.sale_price || "",
                                purchasePrice: item.purchase_price || "",
                                stock: item.stock || "",
                                minStock: item.min_stock || "",
                                discount: item.discount || "",
                              });
                              setSelectedUnit({
                                base: item.unit_id || "",
                                short_name: item.unit_name || "",
                              });
                              setEditingItemId(item.id);
                            }}
                          />
                          <Trash2
                            className="trash-icon"
                            size={18}
                            onClick={() => handleDeleteItem(item.id)}
                          />
                        </div>
                      </li>
                    );
                  })
              ) : (
                <li className="menu-row no-items">No items found</li>
              )}
            </ul>



          </div>
        </aside>


        <main className="main-content">
          <div className="item-header-grid">
            <p>Item Name: <span className="highlighted-item">{selectedItem ? selectedItem.name : ""}</span></p>
            <p>Item Code: <span className="highlighted-item">{selectedItem ? selectedItem.code : ""}</span></p>
            <p>
              Stock Quantity:
              <span className="highlighted-item">
                {selectedItem && selectedItem.stock !== undefined && selectedItem.stock !== null
                  ? `${Number(selectedItem.stock).toFixed(2)} ${units.find(u => u.id === selectedItem.unit_id)?.short_name || ""}`
                  : ""}
              </span>
            </p>

            <p>
              Minimum Stock:
              <span className="highlighted-item">
                {selectedItem && selectedItem.min_stock !== undefined && selectedItem.min_stock !== null
                  ? Number(selectedItem.min_stock).toFixed(2)
                  : ""}
              </span>
            </p>


            <p>Purchase Price: <span className="highlighted-item">{selectedItem ? `Rs.${selectedItem.purchase_price}` : ""}</span></p>
            <p>Sale Price: <span className="highlighted-item">{selectedItem ? `Rs.${selectedItem.sale_price}` : ""}</span></p>
            <p>Category: <span className="highlighted-item">{selectedItem ? categories.find(cat => cat.id === selectedItem.category_id)?.category_name || "" : ""}</span></p>
          </div>


          <form className="add-item-form-unique" onSubmit={handleAdd}>
            <div className="form-row-unique">
              <div className={`input-wrapper ${formData.name ? "filled" : ""}`}>
                <input type="text" ref={nameInputRef}
                  style={{ border: '2px solid #2563eb' }}

                  name="name" value={formData.name} onChange={handleChange} required autoFocus />
                <label>Item Name *</label>
              </div>

              {/* <div className={`input-wrapper ${formData.hsn ? "filled" : ""}`}>
                <input type="text" name="hsn" value={formData.hsn} onChange={handleChange} />
                <label>Item HSN</label>
              </div> */}

              <CreatableSelect
                name="category_id"
                className="category-select-unique"
                classNamePrefix="category"
                value={selectedCategory}
                onChange={(selectedOption) =>
                  setFormData(prev => ({
                    ...prev,
                    category_id: selectedOption ? selectedOption.value : ""
                  }))
                }
                onCreateOption={handleCreateCategory}
                options={categoryOptions}

                isSearchable
                placeholder="Select Category"
                styles={customSelectStyles}
              />



              <div className={`input-wrapper ${formData.code ? "filled" : ""}`}>
                <input type="text" name="code" value={formData.code} onChange={handleChange} />
                <label>Item Code</label>
              </div>
        
            </div>

            <div className="price-stock-section">
              <div className="price-stock-header"><span>Price & Stock</span></div>
              <div className="price-stock-section">

                <div className="price-stock-row">

                  <Select
                    name="unit_id"
                    className="category-select-unique"
                    classNamePrefix="category"
                    value={selectedUnitOption}

                    onChange={(selectedOption) => {
                      if (!selectedOption) return;

                      if (selectedOption.value === "__add_new__") {
                        // Open the popup
                        setUnitPopupOpen(true);
                      } else {
                        setSelectedUnit(prev => ({
                          ...prev,
                          base: selectedOption.value
                        }));
                      }
                    }}
                    options={unitOptions}

                    isSearchable
                    placeholder="Select Unit"
                    styles={customSelectStyles}

                  />
                  <div className={`input-wrapper ${formData.purchasePrice ? "filled" : ""}`}>
                    <input
                      type="number"
                      value={formData.purchasePrice || ""}
                      onChange={handleNumberChange("purchasePrice")}
                      onKeyDown={(e) => { if (e.key === "-" || e.key === "e") e.preventDefault(); }}
                      required
                    />
                    <label>
                      Enter M.R.P. Price
                      <span style={{ fontWeight: "normal", color: "#555" }}>
                        (per {units.find(u => u.id === selectedUnit.base)?.short_name || ""})
                      </span>
                    </label>
                  </div>

                  <div className={`input-wrapper ${formData.salePrice ? "filled" : ""}`}>
                    <input
                      type="number"
                      value={formData.salePrice || ""}
                      onChange={handleNumberChange("salePrice")}
                      onKeyDown={(e) => { if (e.key === "-" || e.key === "e") e.preventDefault(); }}
                      required
                      style={{ border: '2px solid #2563eb' }}
                    />
                    <label>
                      Enter Sale Price
                      <span style={{ fontWeight: "normal", color: "#555" }}>
                        (per {units.find(u => u.id === selectedUnit.base)?.short_name || ""})
                      </span>
                    </label>
                  </div>


                  <div className={`input-wrapper ${formData.discount ? "filled" : ""}`}>
                    <input
                      type="number"
                      value={formData.discount || ""}
                      readOnly
                    />
                    <label>Disc. On Sale Price</label>
                  </div>
                </div>

                <div className="price-stock-row">
                  <div className={`input-wrapper ${formData.stock ? "filled" : ""}`}>
                    <div className="input-with-unit">
                      <input
                        // placeholder="Enter Stock"
                        // type="number"
                        value={formData.stock < 0 ? 0 : formData.stock || ""}
                        onChange={handleNumberChange("stock")}
                        onKeyDown={(e) => {
                          if (["-", "e"].includes(e.key)) e.preventDefault();
                        }}
                        min="0"
                        required
                      />
                      <span className="unit-label">
                        {units.find(u => u.id === selectedUnit.base)?.short_name || ""}
                      </span>

                      <label>Total Stock</label>

                    </div>

                  </div>

                  <div className={`input-wrapper ${formData.minStock ? "filled" : ""}`}>
                    <div className="input-with-units">

                      <input
                        style={{ width: '300px' }}
                        // type="number"
                        value={formData.minStock}
                        onChange={handleNumberChange("minStock")}
                        onKeyDown={(e) => {
                          if (e.key === "-" || e.key === "e") e.preventDefault();
                        }}
                        required
                      />
                      <span className="min-stock-unit-label">
                        {units.find(u => u.id === selectedUnit.base)?.short_name || ""}
                      </span>
                      <label>Enter Minimum Stock To Maintain</label>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="form-footer-unique">

              <button type="submit" className="save-btn-unique" >
                {editingItemId ? "Update" : "Save"}
              </button>


              {(
                Object.values(formData).some(val => val !== "" && val !== null) ||
                selectedUnit.base
              ) && (
                  <button
                    type="button"
                    className="save-btn-unique clear-btn"
                    onClick={clearForm}
                  >
                    Clear
                  </button>
                )}




            </div>
          </form>

          {/* Unit Selection Popup */}
          {unitPopupOpen && (
            <div className="unit-popup-overlay">
              <div className="unit-popup">
                <div className="unit-popup-header">
                  <h3>Add New Unit</h3>
                  <X size={20} className="close-unit-popup" onClick={() => setUnitPopupOpen(false)} />
                </div>

                <div className="unit-select-row">
                  <div className="select-wrapper">
                    <label>Full Name</label>
                    <input
                      type="text"
                      placeholder="Enter Full Name"
                      name="full_name"
                      value={formData.full_name || ""}
                      onChange={(e) => setFormData(prev => ({ ...prev, full_name: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="select-wrapper">
                    <label>Second Name</label>
                    <input
                      type="text"
                      placeholder="Enter Second Name"
                      name="short_name"
                      value={formData.short_name || ""}
                      onChange={(e) => setFormData(prev => ({ ...prev, short_name: e.target.value }))}
                      required
                    />
                  </div>
                </div>

                <div className="save-btn-container">
                  <button onClick={handleAddNewUnit} className="save-unit-btn">Save</button>
                </div>
              </div>
            </div>
          )}

        </main>

      </div>

      <GlobalAlert
        message={alert.message}
        type={alert.type}
        onClose={() => setAlert({ message: "", type: "success" })}
      />
    </div>
  );
}



const customSelectStyles = {
  control: (provided, state) => ({
    ...provided,
    // border: '1px solid #ccc',
    boxShadow: 'none',
    minHeight: '32px',
    height: '38px',
    fontSize: '13px',
    width: '200px', // increase width here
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
