import React, { useState, useEffect, useRef } from "react";
import { Search, X, MoreVertical, Edit2, Trash2 } from "lucide-react";
import "./../assets/css/AddCategory.css";
import { ApiUrl } from "../utils/api/ApiUrl";
import GlobalAlert from "../components/GlobalAlert";

export default function AddItemPage({ navigate }) {
  const [formData, setFormData] = useState({ name: "" });
  const [categories, setCategories] = useState([]);
  const [editingCategoryId, setEditingCategoryId] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [activeCategoryId, setActiveCategoryId] = useState(null);
  const [popupItem, setPopupItem] = useState(null);
  const [popupPosition, setPopupPosition] = useState({ top: 0, left: 0 });
  const [searchOpen, setSearchOpen] = useState(true);
  const [searchValue, setSearchValue] = useState("");
  const inputRef = useRef(null);
  const [units, setUnits] = useState([]);

  const [alert, setAlert] = useState({ message: "", type: "success" });

  useEffect(() => {
    fetch(`${ApiUrl}/api/categories/fetch-category-items`)
      .then(res => res.json())
      .then(data => {
        console.log("Fetched categories counts:", data);
        setCategories(data);
      }).catch(err => console.error(err));

  }, []);



  // useEffect(() => {
  //   fetch(`${ApiUrl}/api/categories/fetch-categories`)
  //     .then(res => res.json())
  //     .then(data => setCategories(data))
  //     .catch(err => console.error(err));
  // }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (inputRef.current && !inputRef.current.contains(e.target)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const clearSearch = () => setSearchValue("");

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { category_name: formData.name };

    try {
      let res, data;
      if (editingCategoryId) {
        res = await fetch(`${ApiUrl}/api/categories/update-categories/${editingCategoryId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to update category");

        setCategories(prev => prev.map(cat => cat.id === editingCategoryId ? data : cat));
        setEditingCategoryId(null);
        setAlert({ message: "Category updated successfully!", type: "success" });
      } else {
        res = await fetch(`${ApiUrl}/api/categories/add-categories`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to add category");

        setCategories(prev => [data, ...prev]);
        setAlert({ message: "Category added successfully!", type: "success" });
      }

      setFormData({ name: "" });
    } catch (error) {
      console.error(error);
      setAlert({ message: error.message, type: "error" });
    }
  };

  const handleDeleteCategory = async (categoryId) => {
    try {
      const res = await fetch(`${ApiUrl}/api/categories/delete-categories/${categoryId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setCategories(prev => prev.filter(cat => cat.id !== categoryId));
        setPopupItem(null);
        setAlert({ message: "Category deleted successfully!", type: "success" });

      } else {
        console.error("Failed to delete category");
      }
    } catch (err) {
      console.error("Error deleting category:", err);
    }
  };


  const clearForm = (e) => {
    if (e) e.preventDefault();

    setFormData({
      name: ""
    });

    // setSelectedUnit({ base: "" });
    setEditingCategoryId(null);
  };



  return (
    <div className="page-container">
      <header className="topbar">
        <span className="topbar-link" onClick={() => navigate("AddItem")}>PRODUCTS</span>
        <span className="topbar-link active" onClick={() => navigate("AddCategory")}>CATEGORY</span>
        <span className="topbar-link" onClick={() => navigate("AddUnits")}>UNITS</span>
      </header>

      <div className="content-row">
        <aside className="sidebar-menu">
          <span className="item-header">  CATEGORIES ({categories.length})
          </span>

          <div className="logo-section">
            <div className="unit-search-container" ref={inputRef}>
              <Search size={20} className="unit-search-icon" />
              <input
                type="text"
                placeholder="Search categories..."
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
              // autoFocus
              />
              {searchValue && (
                <X
                  size={20}
                  className="clear-unit-search-icon"
                  onClick={clearSearch}
                />
              )}
            </div>
          </div>

          <div className="side-menu-wrapper">
            <div className="menu-header">
              <span className="col-item-head">CATEGORY</span>
              <span className="col-qnt-head">ITEMS</span>
              <span className="col-qnt-head">ACTIONS</span>
            </div>

            <ul className="side-menu-items">
              {categories.filter(cat =>
                cat.category_name.toLowerCase().includes(searchValue.toLowerCase())
              ).length > 0 ? (
                categories
                  .filter(cat =>
                    cat.category_name.toLowerCase().includes(searchValue.toLowerCase())
                  )
                  .map((cat, idx) => {
                    // Set first category active if none active
                    if (!activeCategoryId && idx === 0) {
                      setActiveCategoryId(cat.id);
                      setSelectedCategory(cat);
                    }

                    return (
                      <li
                        key={cat.id}
                        className={`menu-row ${activeCategoryId === cat.id ? "active-category" : ""}`}
                        onClick={() => {
                          setActiveCategoryId(cat.id);
                          setSelectedCategory(cat);
                        }}
                      >
                        <span className="col-item">{idx + 1}. {cat.category_name}</span>
                        <span className="col-qnt">{cat.items ? cat.items.length : 0}</span>



                        <div className="item-actions-buttons">
                          <Edit2 className="pencil-icon"
                            onClick={() => {
                              setFormData({ name: cat.category_name });
                              setEditingCategoryId(cat.id);
                            }}
                          />

                          <Trash2 className="trash-icon"
                            onClick={() => handleDeleteCategory(cat.id)}
                          />
                        </div>

                        {/* <MoreVertical
                          size={18}
                          className="dots-icon"
                          onClick={(e) => {
                            e.stopPropagation();
                            const rect = e.currentTarget.getBoundingClientRect();
                            setPopupItem(cat);
                            setPopupPosition({ top: rect.bottom + window.scrollY, left: rect.left + window.scrollX });
                          }}
                        /> */}
                      </li>
                    );
                  })
              ) : (
                <li className="menu-row no-categories">No categories found</li>
              )}
            </ul>

          </div>
        </aside>

        <main className="main-content">
          {/* <div className="item-header-grid">
            <span className="selected-category">
              {selectedCategory ? `${selectedCategory.category_name}` : "Select Category"}
            </span>
          </div> */}

          <form className="add-item-form-unique" onSubmit={handleSubmit}>
            <div className="form-row-unique">
              <div className={`input-wrapper ${formData.name ? "filled" : ""}`}>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
                <label>Enter Category Name</label>
              </div>
              <button type="submit" className="save-btn-unique">
                {editingCategoryId ? "Update" : "Save"}
              </button>
              {Object.values(formData).some(val => val !== "" && val !== null) && (
                <button
                  type="button"
                  className="save-btn-unique"
                  onClick={clearForm}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="add-item-form-unique" style={{ marginTop: "10px" }}>

            <span className="selected-category">
              {selectedCategory
                ? `${selectedCategory.category_name}${selectedCategory.items.length > 0 ? ` (${selectedCategory.items.length})` : ""}`
                : "Select Category"}
            </span>


            <table className="items-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Item Name</th>
                  <th>Code</th>
                  <th>HSN</th>
                  <th>Purchase Price</th>
                  <th>Sale Price</th>
                  <th>Stock</th>
                  <th>Min Stock</th>
                  <th>Discount</th>
                </tr>
              </thead>
              <tbody>
                {selectedCategory && selectedCategory.items.length > 0 ? (
                  selectedCategory.items.map((item, idx) => (
                    <tr key={item.id}>
                      <td>{idx + 1}</td>
                      <td>{item.name}</td>
                      <td>{item.code}</td>
                      <td>{item.hsn}</td>
                      <td>{item.purchase_price}</td>
                      <td>{item.sale_price}</td>
                      <td>{item.stock}</td>
                      <td>{item.min_stock}</td>
                      <td>{item.discount}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="10" style={{ textAlign: "center", padding: "10px" }}>
                      No items in this category
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>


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
                      setFormData({ name: popupItem.category_name });
                      setEditingCategoryId(popupItem.id);
                      setPopupItem(null);
                    }}
                  >
                    <Edit2 className="pencil-icon" /> <span>Edit</span>
                  </div>
                  <div
                    className="popup-card-item-unique delete"
                    onClick={() => handleDeleteCategory(popupItem.id)}
                  >
                    <Trash2 className="trash-icon"
                      onClick={() => handleDeleteCategory(popupItem.id)}
                    />

                  </div>
                </div>
              </div>
            </div>
          )} */}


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
