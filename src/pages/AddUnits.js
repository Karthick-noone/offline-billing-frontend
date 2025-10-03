import React, { useState, useEffect, useRef } from "react";
import { Plus, X, Search, MoreVertical, Edit2, Trash2 } from "lucide-react";
import "./../assets/css/AddItemForm.css";
import { ApiUrl } from "../utils/api/ApiUrl";
import GlobalAlert from "../components/GlobalAlert";

export default function AddUnits({ navigate }) {
  const [formData, setFormData] = useState({ full_name: "", short_name: "" });
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [popupItem, setPopupItem] = useState(null);
  const [popupPosition, setPopupPosition] = useState({ top: 0, left: 0 });
  const [units, setUnits] = useState([]);
  const [editingUnitId, setEditingUnitId] = useState(null);
  const [selectedUnit, setSelectedUnit] = useState(null);
  const [activeUnitId, setActiveUnitId] = useState(null);
  const inputRef = useRef(null);
  const [alert, setAlert] = useState({ message: "", type: "success" });

  useEffect(() => {
    fetch(`${ApiUrl}/api/units/fetch-units`)
      .then(res => res.json())
      .then(data => {
        setUnits(data);
        console.log("Fetched units:", data)
      })

      .catch(err => console.error(err));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { full_name: formData.full_name, short_name: formData.short_name };
    try {
      let res, data;
      if (editingUnitId) {
        res = await fetch(`${ApiUrl}/api/units/update-units/${editingUnitId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to update unit");
        setUnits(prev => prev.map(u => u.id === editingUnitId ? data : u));
        setEditingUnitId(null);
        setAlert({ message: "Unit updated successfully!", type: "success" });
      } else {
        res = await fetch(`${ApiUrl}/api/units/add-units`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to add unit");
        setUnits(prev => [data, ...prev]);
        setAlert({ message: "Unit added successfully!", type: "success" });
      }
      setFormData({ full_name: "", short_name: "" });
    } catch (error) {
      console.error(error);
      setAlert({ message: error.message, type: "error" });
    }
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (inputRef.current && !inputRef.current.contains(e.target)) setSearchOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleDeleteUnit = async (unitId) => {
    try {
      const res = await fetch(`${ApiUrl}/api/units/delete-units/${unitId}`, { method: "DELETE" });
      if (res.ok) {
        setUnits((prev) => {
          const updated = prev.filter((u) => u.id !== unitId);

          // if deleted unit was active → set next one active
          if (selectedUnit?.base === unitId && updated.length > 0) {
            setSelectedUnit({
              base: updated[0].id,
              short_name: updated[0].short_name,
            });
          }

          return updated;
        });

        setPopupItem(null);
        setAlert({ message: "Unit deleted successfully!", type: "success" });
      }
    } catch (err) {
      console.error(err);
    }
  };


  const clearForm = (e) => {
    if (e) e.preventDefault();

    setFormData({
      name: ""
    });

    // setSelectedUnit({ base: "" });
    setEditingUnitId(null);
  };

  return (
    <div className="page-container">
      <header className="topbar">
        <span className="topbar-link" onClick={() => navigate("AddItem")}>PRODUCTS</span>
        <span className="topbar-link" onClick={() => navigate("AddCategory")}>CATEGORY</span>
        <span className="topbar-link active" onClick={() => navigate("AddUnits")}>UNITS</span>
      </header>

      <div className="content-row">
        <aside className="sidebar-menu">

          <span className="item-header"> UNITS ({units.length})
          </span>
          <div className="logo-section">
            <div className="unit-search-container" ref={inputRef}>
              <Search size={20} className="unit-search-icon" />
              <input
                type="text"
                placeholder="Search units..."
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
              <span className="col-item-head">FULLNAME</span>
              <span className="col-qnt-head">SHORT</span>
              <span className="col-qnt-head">ACTIONS</span>
            </div>

            <ul className="side-menu-items">
              {units.filter(unit =>
                unit.full_name.toLowerCase().includes(searchValue.toLowerCase()) ||
                unit.short_name.toLowerCase().includes(searchValue.toLowerCase())
              ).length > 0 ? (
                units
                  .filter(unit =>
                    unit.full_name.toLowerCase().includes(searchValue.toLowerCase()) ||
                    unit.short_name.toLowerCase().includes(searchValue.toLowerCase())
                  )
                  .map((unit, idx) => {
                    // Set first unit active if none active
                    if (!activeUnitId && idx === 0) {
                      setActiveUnitId(unit.id);
                      setSelectedUnit(unit);
                    }

                    return (
                      <li
                        key={unit.id}
                        className={`menu-row ${activeUnitId === unit.id ? "active-unit" : ""}`}
                        onClick={() => {
                          setActiveUnitId(unit.id);
                          setSelectedUnit(unit);
                        }}
                      >
                        <span className="col-item">{idx + 1}. {unit.full_name}</span>
                        <span className="col-qnt">{unit.short_name}</span>
                        <div className="item-actions-buttons" onClick={(e) => e.stopPropagation()}>

                          <Edit2 className="pencil-icon"
                            onClick={() => {
                              setFormData({ full_name: unit.full_name, short_name: unit.short_name });
                              setEditingUnitId(unit.id);
                            }}
                          />

                          <Trash2 className="trash-icon"
                            onClick={() => handleDeleteUnit(unit.id)}
                          />
                        </div>

                        {/* <MoreVertical
                          size={18}
                          className="dots-icon"
                          onClick={(e) => {
                            e.stopPropagation();
                            const rect = e.currentTarget.getBoundingClientRect();
                            setPopupItem(unit);
                            setPopupPosition({ top: rect.bottom + window.scrollY, left: rect.left + window.scrollX });
                          }}
                        /> */}
                      </li>
                    );
                  })
              ) : (
                <li className="menu-row no-units">No units found</li>
              )}
            </ul>



          </div>
        </aside>

        {popupItem && (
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
                    setFormData({ full_name: popupItem.full_name, short_name: popupItem.short_name });
                    setEditingUnitId(popupItem.id);
                    setPopupItem(null);
                  }}
                >
                  <Edit2 className="pencil-icon"
                    onClick={() => {
                      setFormData({ full_name: popupItem.full_name, short_name: popupItem.short_name });
                      setEditingUnitId(popupItem.id);
                    }}
                  />
                </div>
                <div
                  className="popup-card-item-unique delete"
                >
                  <Trash2 className="trash-icon"
                    onClick={() => handleDeleteUnit(popupItem.id)}
                  />

                </div>
              </div>
            </div>
          </div>
        )}


        <main className="main-content">
          <div className="item-header-grid">
            <span className="selected-unit-name">
              {selectedUnit
                ? `${selectedUnit.full_name} - ${selectedUnit.short_name}`
                : "Select Unit"}
            </span>
          </div>

          <form className="add-item-form-unique" onSubmit={handleSubmit}>
            <div className="form-row-unique">
              <div className={`input-wrapper ${formData.full_name ? "filled" : ""}`}>
                <input
                  type="text"
                  name="full_name"
                  value={formData.full_name || ""}
                  onChange={(e) => setFormData(prev => ({ ...prev, full_name: e.target.value }))}
                  required
                  autoFocus
                />
                <label>Enter Full Name</label>
              </div>

              <div className={`input-wrapper ${formData.short_name ? "filled" : ""}`}>
                <input
                  type="text"
                  name="short_name"
                  value={formData.short_name || ""}
                  onChange={(e) => setFormData(prev => ({ ...prev, short_name: e.target.value }))}
                  required
                />
                <label>Enter Short Name</label>
              </div>

              <button type="submit" className="save-btn-unique">
                {editingUnitId ? "Update" : "Save"}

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
