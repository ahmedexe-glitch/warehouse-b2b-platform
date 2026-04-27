// src/pages/owner/AnalyticsDashboard.jsx (ENHANCED)
import React, { useEffect, useState } from 'react';
import {
  Bar,
  Line,
  Pie
} from 'react-chartjs-2';
// ... ChartJS imports and register (Logic remains the same)
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement
} from 'chart.js';
import api from '../../services/api';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement
);

const AnalyticsDashboard = () => {
  const [dashboard, setDashboard] = useState({});
  const [revenueData, setRevenueData] = useState({});
  const [utilization, setUtilization] = useState({});

  useEffect(() => {
    fetchDashboard();
    fetchRevenue();
    fetchUtilization();
  }, []);

  const fetchDashboard = async () => {
    try {
      const { data } = await api.get('/analytics/dashboard');
      setDashboard(data);
    } catch (err) {
      console.error('Error loading dashboard:', err);
    }
  };

  const fetchRevenue = async () => {
    try {
      const { data } = await api.get('/analytics/revenue?period=monthly');
      const labels = data.data.map(d => d._id);
      const values = data.data.map(d => d.revenue);
      setRevenueData({
        labels,
        datasets: [
          {
            label: 'Revenue (PKR)',
            data: values,
            // Enhanced color for better visual appeal
            backgroundColor: 'rgba(76, 175, 80, 0.8)', // Green shade
            borderColor: 'rgba(76, 175, 80, 1)',
            borderWidth: 1,
          },
        ],
      });
    } catch (err) {
      console.error('Error loading revenue:', err);
    }
  };

  const fetchUtilization = async () => {
    try {
      const { data } = await api.get('/analytics/utilization');
      setUtilization(data);
    } catch (err) {
      console.error('Error loading utilization:', err);
    }
  };

  // Helper Card Component for cleaner code
  const StatCard = ({ title, value, color, icon }) => (
    <div className={`bg-white p-5 rounded-xl shadow-lg border-l-4 ${color}`}>
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-sm font-medium text-gray-500 uppercase">{title}</h3>
          <p className="text-3xl font-extrabold text-gray-900 mt-1">
            {value}
          </p>
        </div>
        <span className={`text-4xl ${color.replace('border-', 'text-')}`}>{icon}</span>
      </div>
    </div>
  );

  return (
    <div className="space-y-8">
      <h1 className="text-4xl font-extrabold text-gray-900 border-b pb-2">
        📊 Business Analytics Dashboard
      </h1>

      {/* Summary Cards - Enhanced Look */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Revenue"
          value={`Rs. ${dashboard.summary?.totalRevenue?.toFixed(2) || '0.00'}`}
          color="border-blue-500"
          icon="💰"
        />
        <StatCard
          title="Utilization"
          value={utilization.utilization || '0%'}
          color="border-green-500"
          icon="✅"
        />
        <StatCard
          title="Active Orders"
          value={dashboard.summary?.activeOrders || 0}
          color="border-yellow-500"
          icon="📦"
        />
        <StatCard
          title="Total Bookings"
          value={dashboard.summary?.totalBookings || 0}
          color="border-purple-500"
          icon="📅"
        />
      </div>

      {/* Charts & Top Products */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Revenue Chart - Takes 2/3 of the width */}
        <div className="bg-white p-6 rounded-xl shadow-lg lg:col-span-2">
          <h3 className="text-xl font-bold mb-4 text-gray-800">Monthly Revenue Analysis</h3>
          {revenueData.labels ? (
            <div className="h-80">
                <Bar data={revenueData} options={{ maintainAspectRatio: false }} />
            </div>
          ) : (
            <div className="h-80 flex items-center justify-center"><p className="text-gray-500 text-lg">Loading chart...</p></div>
          )}
        </div>

        {/* Top Moving Products - Takes 1/3 of the width */}
        <div className="bg-white p-6 rounded-xl shadow-lg">
          <h3 className="text-xl font-bold mb-4 text-gray-800 border-b pb-2">Top Moving Products</h3>
          <div className="space-y-3">
            {dashboard.topProducts?.length ? (
              dashboard.topProducts.map((p, i) => (
                <div key={i} className="flex justify-between items-center p-3 rounded-lg bg-gray-100 hover:bg-gray-200 transition">
                  <span className="font-semibold text-gray-700">{p._id}</span>
                  <span className="font-bold text-blue-600">{p.totalMoved} units</span>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-sm">No top moving products data available.</p>
            )}
          </div>
        </div>
      </div>

      {/* Recent Orders - Improved Table UI */}
      <div className="bg-white p-6 rounded-xl shadow-lg">
        <h3 className="text-xl font-bold mb-4 text-gray-800 border-b pb-2">Recent Orders</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {dashboard.recentOrders?.length ? (
                dashboard.recentOrders.map((o) => (
                  <tr key={o._id} className="hover:bg-blue-50 transition duration-150">
                    <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">#{o.orderNumber}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-700">Rs. {o.totalAmount}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {/* Status badge for better visualization */}
                      <span
                        className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          o.status === 'Completed'
                            ? 'bg-green-100 text-green-800'
                            : o.status === 'Pending'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {o.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="3" className="px-6 py-4 text-gray-500 text-center">
                    No recent orders found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsDashboard;