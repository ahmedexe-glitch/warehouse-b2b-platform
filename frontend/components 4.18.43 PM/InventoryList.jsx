// frontend/src/components/InventoryList.jsx (ENHANCED)
import React, { useState, useEffect } from "react";
import api from "../src/services/api";
import { useParams } from "react-router-dom";

const InventoryList = () => {
  const { warehouseId } = useParams();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchItems = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/inventory/${warehouseId}`);
        setItems(res.data.items || []);
      } catch (error) {
        alert("Error fetching items: " + (error.response?.data?.message || error.message));
      } finally {
        setLoading(false);
      }
    };
    fetchItems();
  }, [warehouseId]);

  // Helper function to get status badge style
  const getStatusStyle = (quantity, threshold) => {
    if (quantity <= threshold) {
      return 'bg-red-100 text-red-800 border-red-400';
    } else if (quantity < threshold * 2) {
      return 'bg-yellow-100 text-yellow-800 border-yellow-400';
    }
    return 'bg-green-100 text-green-800 border-green-400';
  };

  if (loading) return <p className="p-6 text-xl text-blue-600 font-semibold">Loading inventory...</p>;

  return (
    <div className="p-6 bg-white rounded-xl shadow-xl my-8">
      <h2 className="text-3xl font-bold mb-4 text-gray-800 border-b pb-2">
        📦 Warehouse Inventory (ID: {warehouseId})
      </h2>
      
      {items.length === 0 ? (
        <p className="text-xl text-gray-500 p-4 bg-gray-50 rounded-lg">
          No items found in this warehouse.
        </p>
      ) : (
        <div className="overflow-x-auto mt-6">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Item Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quantity</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Threshold</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {items.map((item) => (
                <tr 
                  key={item._id} 
                  className={`hover:bg-blue-50/20 transition duration-150 ${item.quantity <= item.lowStockThreshold ? 'bg-red-50' : ''}`}
                >
                  <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">{item.itemName}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-gray-600">{item.itemType}</td>
                  <td className="px-6 py-4 whitespace-nowrap font-semibold">{item.quantity}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-red-500">{item.lowStockThreshold}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full border ${getStatusStyle(item.quantity, item.lowStockThreshold)}`}
                    >
                      {item.quantity <= item.lowStockThreshold ? 'LOW STOCK' : 'In Stock'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default InventoryList;