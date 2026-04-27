// frontend/src/pages/owner/AIDashboard.jsx (ENHANCED)
import React, { useEffect, useState } from 'react';
import { Line, Bar, Radar } from 'react-chartjs-2';
// ... ChartJS imports (Need to make sure all are registered in your main entry point or here)
import api from '../../services/api';

// Assuming ChartJS registrations from AnalyticsDashboard are available
// If not, they must be added here as well.

const AIDashboard = () => {
  const [stats, setStats] = useState({});
  const [alerts, setAlerts] = useState([]);
  const [pricing, setPricing] = useState([]);

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    // LOGIC REMAINS THE SAME
    const [statsRes, alertsRes, priceRes] = await Promise.all([
      api.get('/prediction/dashboard'),
      api.get('/prediction/alerts'),
      api.get('/prediction/pricing')
    ]);
    setStats(statsRes.data);
    setAlerts(alertsRes.data);
    setPricing(priceRes.data);
  };

  const radarData = {
    labels: ['Accuracy', 'Confidence', 'Savings', 'Speed', 'Coverage'],
    datasets: [{
      label: 'AI Performance',
      data: [92, 87, 78, 95, 88], // DUMMY/STATIC DATA - LOGIC UNCHANGED
      backgroundColor: 'rgba(34, 197, 94, 0.2)',
      borderColor: '#22c55e',
      pointBackgroundColor: '#22c55e'
    }]
  };

  // Helper function for button-like alert urgency
  const getAlertStyle = (urgency) => {
    if (urgency === 'critical') {
      return 'border-red-600 bg-red-100 text-red-800';
    }
    return 'border-yellow-600 bg-yellow-100 text-yellow-800';
  };

  return (
    <div className="space-y-8">
      <h1 className="text-4xl font-extrabold mb-2 text-green-800 border-b pb-2">
        🤖 AI Predictive Analytics
      </h1>
      <p className="text-lg text-gray-600">Powered by Machine Learning • Real-time Insights</p>

      {/* Summary Cards - Enhanced Gradient Look */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-blue-500 to-indigo-600 p-6 rounded-2xl text-white shadow-xl transition transform hover:scale-[1.03]">
          <h3 className="text-lg font-medium opacity-80">Accuracy</h3>
          <p className="text-4xl font-extrabold mt-1">{stats.accuracy}%</p>
        </div>
        <div className="bg-gradient-to-br from-green-500 to-teal-600 p-6 rounded-2xl text-white shadow-xl transition transform hover:scale-[1.03]">
          <h3 className="text-lg font-medium opacity-80">Confidence</h3>
          <p className="text-4xl font-extrabold mt-1">{stats.avgConfidence}%</p>
        </div>
        <div className="bg-gradient-to-br from-purple-500 to-fuchsia-600 p-6 rounded-2xl text-white shadow-xl transition transform hover:scale-[1.03]">
          <h3 className="text-lg font-medium opacity-80">Alerts</h3>
          <p className="text-4xl font-extrabold mt-1">{stats.alertsCount}</p>
        </div>
        <div className="bg-gradient-to-br from-orange-500 to-red-600 p-6 rounded-2xl text-white shadow-xl transition transform hover:scale-[1.03]">
          <h3 className="text-lg font-medium opacity-80">Savings Projected</h3>
          <p className="text-4xl font-extrabold mt-1">PKR {stats.savingsProjected}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* AI Performance Radar - 1/3 width */}
        <div className="bg-white p-6 rounded-xl shadow-lg lg:col-span-1">
          <h3 className="text-xl font-bold mb-4 text-gray-800 border-b pb-2">AI Performance Radar</h3>
          <div className="h-80 flex items-center justify-center">
            <Radar data={radarData} options={{ maintainAspectRatio: false }} />
          </div>
        </div>

        {/* Critical Inventory Alerts - 2/3 width */}
        <div className="bg-white p-6 rounded-xl shadow-lg lg:col-span-2">
          <h3 className="text-xl font-bold mb-4 text-red-700 border-b pb-2">Critical Inventory Alerts</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {alerts.map((a, i) => (
              <div key={i} className={`p-4 rounded-lg border-l-8 ${getAlertStyle(a.urgency)} shadow-md`}>
                <div className="flex justify-between items-center">
                  <span className="font-extrabold text-lg">{a.product}</span>
                  <span className={`px-3 py-1 text-xs font-bold rounded-full ${a.urgency === 'critical' ? 'bg-red-600 text-white' : 'bg-yellow-600 text-white'}`}>
                    {a.urgency.toUpperCase()}
                  </span>
                </div>
                <p className="text-sm mt-2">
                  <span className="font-semibold">Current Stock:</span> {a.current} units
                  <br />
                  <span className="font-semibold">Threshold:</span> {a.min} units
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Dynamic Price Suggestions - Improved Table UI */}
      <div className="bg-white p-6 rounded-xl shadow-lg">
        <h3 className="text-xl font-bold mb-4 text-purple-700 border-b pb-2">Dynamic Price Suggestions</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Product</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Current Price</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Suggested Price</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Reason</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {pricing.map((p, i) => (
                <tr key={i} className="hover:bg-purple-50/20 transition duration-150">
                  <td className="px-6 py-4 whitespace-nowrap text-gray-900 font-medium">{p.product}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-gray-600">PKR {p.currentPrice}</td>
                  <td className="px-6 py-4 whitespace-nowrap font-extrabold text-green-600">PKR {p.suggestedPrice}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="px-3 py-1 text-xs rounded-full bg-blue-100 text-blue-800 font-medium">
                      {p.reason}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AIDashboard;