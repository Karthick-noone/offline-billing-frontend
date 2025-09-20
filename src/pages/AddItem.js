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
    discount: "",
    full_name: "",
    short_name: ""
  });

  const [categories, setCategories] = useState([]);
  const [units, setUnits] = useState([]);
  const [items, setItems] = useState([]);
  const [popupItem, setPopupItem] = useState(null);
  const [unitPopupOpen, setUnitPopupOpen] = useState(false);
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
      discount: purchase - sale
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

    const payload = {
      name: formData.name,
      hsn: formData.hsn,
      code: formData.code,
      category_id: formData.category_id,
      unit_id: selectedUnit.base ? selectedUnit.base : null,
      sale_price: formData.salePrice,
      purchase_price: formData.purchasePrice,
      stock: formData.stock,
      min_stock: formData.minStock,
      discount: formData.discount,
    };

    try {
      let res, data;

      if (editingItemId) {
        res = await fetch(`${ApiUrl}/api/items/update-items/${editingItemId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to update item");

        // Update items array
        setItems((prev) =>
          prev.map((item) => (item.id === editingItemId ? data : item))
        );

        // **Update selected item if it was the one edited**
        if (selectedItem && selectedItem.id === editingItemId) {
          setSelectedItem(data);
        }

        setAlert({ message: "Item updated successfully!", type: "success" });
        setEditingItemId(null);
      }
      else {
        res = await fetch(`${ApiUrl}/api/items/add-items`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to add item");

        // Add new item to state
        setItems((prev) => [data, ...prev]);

        setAlert({ message: "Item added successfully!", type: "success" });
        // Fetch updated categories immediately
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

    } catch (error) {
      console.error(error);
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
        setItems((prev) => prev.filter((item) => item.id !== itemId));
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
  let value = e.target.value;

  // Remove invalid characters
  value = value.replace(/[^0-9]/g, "");

  // Convert to number if not empty
  if (value !== "") value = Number(value);

  setFormData((prev) => {
    const updated = { ...prev, [field]: value };

    // Validation rules
    if (field === "purchasePrice" && prev.salePrice && value < prev.salePrice) {
      updated.purchasePrice = prev.salePrice; // prevent sale < purchase
      updated.discount = 0;
    } else if (field === "salePrice" && prev.purchasePrice && value > prev.purchasePrice) {
      updated.salePrice = prev.purchasePrice; // prevent purchase > sale
      updated.discount = 0;
    } else if (field === "minStock" && prev.stock && value > prev.stock) {
      updated.minStock = prev.stock; // prevent minStock > stock
    }

    // Auto-update discount
    if (updated.salePrice && updated.purchasePrice) {
      updated.discount = updated.salePrice - updated.purchasePrice;
    }

    return updated;
  });
};



  return (
    <div className="page-container">

      {/* Topbar */}
      <header className="topbar">
        <span className="topbar-link active" onClick={() => navigate("AddItemForm")}>PRODUCTS</span>
        <span className="topbar-link" onClick={() => navigate("AddCategory")}>CATEGORY</span>
        <span className="topbar-link" onClick={() => navigate("AddUnits")}>UNITS</span>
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
              {items.length > 0 ? (
                items.map((item, idx) => {
                  // If no item is active yet, set the first item as active
                  if (!activeItemId && idx === 0) {
                    setActiveItemId(item.id);
                    setSelectedItem(item);
                  }

                  return (
                    <li
                      key={item.id}
                      className={`menu-row ${activeItemId === item.id ? "active-item" : ""}`}
                      onClick={() => {
                        setActiveItemId(item.id);
                        setSelectedItem(item);
                      }}
                    >
                      <span className="col-item">{idx + 1}. {item.name}</span>
                      <span className="col-stock">{item.stock || 0}</span>
                      <div className="item-actions-buttons" onClick={(e) => e.stopPropagation()}>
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
                              full_name: item.unit_name || "",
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

        {/* {popupItem && (
          <div
            className="popup-backdrop-unique"
            onClick={() => setPopupItem(null)}
          >
            <div
              className="popup-card-unique"
              style={{
                top: popupPosition.top,
                left: popupPosition.left,
                position: "absolute",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="popup-card-body-unique">
                <div
                  className="popup-card-item-unique"
                  onClick={() => {
                    setFormData({
                      name: popupItem.name || "",
                      hsn: popupItem.hsn || "",
                      code: popupItem.code || "",
                      category_id: popupItem.category_id || "",
                      unit_id: popupItem.unit_id || "",          // for formData
                      salePrice: popupItem.sale_price || "",
                      purchasePrice: popupItem.purchase_price || "",
                      stock: popupItem.stock || "",
                      minStock: popupItem.min_stock || "",
                      discount: popupItem.discount || "",
                    });

                    // Also update selectedUnit for the Select component
                    setSelectedUnit({
                      base: popupItem.unit_id || "",
                      full_name: popupItem.unit_name || "",
                    });

                    setEditingItemId(popupItem.id);
                    setPopupItem(null);
                  }}
                >
                  <Edit2 className="pencil-icon" /> <span>Edit</span>
                </div>

                <div
                  className="popup-card-item-unique delete"
                  onClick={() => handleDeleteItem(popupItem.id)}
                >
                  <Trash2 className="trash-icon" /> <span>Delete</span>
                </div>
              </div>
            </div>
          </div>
        )} */}

        <main className="main-content">
          <div className="item-header-grid">
            <p>Item Name: <span className="highlighted-item">{selectedItem ? `${selectedItem.name}` : ""}</span> </p>
            <p>Item Code: <span className="highlighted-item">{selectedItem ? `${selectedItem.code}` : ""}</span> </p>
            <p>Stock Quantity: <span className="highlighted-item">{selectedItem ? `${selectedItem.stock}` : ""}</span> </p>
            <p>Minimum Stock: <span className="highlighted-item">{selectedItem ? `${selectedItem.min_stock}` : ""}</span> </p>

            <p>Purchase Price: <span className="highlighted-item">{selectedItem ? `Rs.${selectedItem.purchase_price}` : ""}</span> </p>
            <p>Sale Price: <span className="highlighted-item">{selectedItem ? `Rs.${selectedItem.sale_price}` : ""}</span> </p>
            <p>
              Category:{" "}
              <span className="highlighted-item">
                {selectedItem
                  ? categories.find(cat => cat.id === selectedItem.category_id)?.category_name || ""
                  : ""}
              </span>
            </p>
            <p>
              Unit:{" "}
              <span className="highlighted-item">
                {selectedItem
                  ? units.find(u => u.id === selectedItem.unit_id)?.full_name || ""
                  : ""}
              </span>
            </p>
          </div>

          <form className="add-item-form-unique" onSubmit={handleAdd}>
            <div className="form-row-unique">
              <div className={`input-wrapper ${formData.name ? "filled" : ""}`}>
                <input type="text" name="name" value={formData.name} onChange={handleChange} required />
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
                value={
                  formData.category_id
                    ? {
                      value: formData.category_id,
                      label:
                        categories.find(cat => cat.id === formData.category_id)
                          ?.category_name || ""
                    }
                    : { value: "", label: "Select Category" }
                }
                onChange={(selectedOption) =>
                  setFormData(prev => ({
                    ...prev,
                    category_id: selectedOption ? selectedOption.value : ""
                  }))
                }
                onCreateOption={handleCreateCategory}
                options={[
                  { value: "", label: "Select Category" },
                  ...categories.map(cat => ({
                    value: cat.id,
                    label: cat.category_name
                  }))
                ]}
                isSearchable
                placeholder="Select Category"
                styles={customSelectStyles}
              />

              <Select
                name="unit_id"
                className="category-select-unique"
                classNamePrefix="category"
                value={
                  selectedUnit.base
                    ? {
                      value: selectedUnit.base,
                      label: units.find(u => u.id === selectedUnit.base)?.full_name || ""
                    }
                    : { value: "", label: "Select Unit" }
                }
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
                options={[
                  { value: "__add_new__", label: "Add New Unit" }, // top option
                  { value: "", label: "Select Unit" },            // default placeholder
                  ...units.map(u => ({ value: u.id, label: u.full_name }))
                ]}
                isSearchable
                placeholder="Select Unit"
                styles={customSelectStyles}

              />

              <div className={`input-wrapper ${formData.code ? "filled" : ""}`}>
                <input type="text" name="code" value={formData.code} onChange={handleChange} />
                <label>Item Code</label>
              </div>
              {/* <button
                type="button"
                className="unit-btn-unique"
                onClick={() => {
                  const code = generateSequentialItemCode();
                  setFormData((prev) => ({ ...prev, code }));
                }}
              >
                Assign Code
              </button> */}
            </div>

            <div className="price-stock-section">
              <div className="price-stock-header"><span>Price & Stock</span></div>
              <div className="price-stock-section">

                <div className="price-stock-row">
                  <div className={`input-wrapper ${formData.purchasePrice ? "filled" : ""}`}>
                    <input
                      type="number"
                      value={formData.purchasePrice}
                      onChange={handleNumberChange("purchasePrice")}
                      onKeyDown={(e) => {
                        if (e.key === "-" || e.key === "e") e.preventDefault();
                      }}

                    />
                    <label>Enter Purchase Price</label>
                  </div>

                  <div className={`input-wrapper ${formData.salePrice ? "filled" : ""}`}>
                    <input
                      type="number"
                      value={formData.salePrice}
                      onChange={handleNumberChange("salePrice")}
                      onKeyDown={(e) => {
                        if (e.key === "-" || e.key === "e") e.preventDefault();
                      }}

                    />
                    <label>Enter Sale Price</label>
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
                    <input type="number" value={formData.stock} onChange={handleNumberChange("stock")}
                      onKeyDown={(e) => {
                        if (e.key === "-" || e.key === "e") e.preventDefault();
                      }}
                    />
                    <label>Enter Stock</label>
                  </div>
                  <div className={`input-wrapper ${formData.minStock ? "filled" : ""}`}>
                    <input
                      type="number"
                      value={formData.minStock}
                      onChange={handleNumberChange("minStock")}
                      onKeyDown={(e) => {
                        if (e.key === "-" || e.key === "e") e.preventDefault();
                      }}
                    />
                    <label>Enter Min Stock To Maintain</label>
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
                    className="save-btn-unique"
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
    width: '250px', // increase width here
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
