import React, { useState } from "react";
import api from "../src/services/api";

const ErpSync = () => {
  const [erpData, setErpData] = useState([{ externalErpId: "", quantity: "" }]);

  const handleChange = (index, e) => {
    const updated = [...erpData];
    updated[index][e.target.name] = e.target.value;
    setErpData(updated);
  };

  const addRow = () => {
    setErpData([...erpData, { externalErpId: "", quantity: "" }]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post("/inventory/sync-erp", { erpData });
      alert("ERP sync successful");
    } catch (error) {
      alert("Error syncing ERP: " + (error.response?.data?.message || error.message));
    }
  };

  return (
    <div>
      <h2>ERP Sync</h2>
      <form onSubmit={handleSubmit}>
        {erpData.map((data, index) => (
          <div key={index}>
            <input
              name="externalErpId"
              value={data.externalErpId}
              onChange={(e) => handleChange(index, e)}
              placeholder="ERP ID"
              required
            />
            <input
              name="quantity"
              type="number"
              value={data.quantity}
              onChange={(e) => handleChange(index, e)}
              placeholder="Quantity"
              required
            />
          </div>
        ))}
        <button type="button" onClick={addRow}>Add Row</button>
        <button type="submit">Sync ERP</button>
      </form>
    </div>
  );
};

export default ErpSync;
