// src/pages/owner/SustainabilityDashboard.jsx
import React, { useEffect, useState } from "react";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from "chart.js";
import api from "../../services/api";
import {
  Leaf,
  Zap,
  Cloud,
  Trophy,
  TrendingUp,
  Award,
  BarChart3,
  Globe,
} from "lucide-react";

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const SustainabilityDashboard = () => {
  const [stats, setStats] = useState({});
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [dashboardRes, leaderboardRes] = await Promise.all([
        api.get("/sustainability/dashboard"),
        api.get("/sustainability/leaderboard"),
      ]);
      setStats(dashboardRes.data || {});
      setLeaderboard(leaderboardRes.data || []);
    } catch (err) {
      console.error("Failed to load sustainability data", err);
    } finally {
      setLoading(false);
    }
  };

  const barData = {
    labels: ["Energy Used (kWh)", "CO₂ Emissions (kg)", "Green Score"],
    datasets: [
      {
        label: "Your Warehouse",
        data: [
          stats.totalEnergy || 0,
          stats.totalCO2 || 0,
          stats.avgScore || 0,
        ],
        backgroundColor: ["#0d6efd", "#ef4444", "#10b981"],
        hoverBackgroundColor: ["#2563eb", "#dc2626", "#059669"],
        borderRadius: 8,
        barThickness: 40,
      },
    ],
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      title: { display: false },
      tooltip: {
        backgroundColor: "rgba(0, 0, 0, 0.8)",
        cornerRadius: 8,
        padding: 12,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: { color: "rgba(0, 0, 0, 0.05)" },
        ticks: { font: { size: 12 } },
      },
      x: {
        grid: { display: false },
        ticks: { font: { size: 12, weight: "500" } },
      },
    },
  };

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#0d6efd] border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Leaf className="h-8 w-8 text-[#0d6efd]" />
          <h1 className="text-3xl font-bold text-gray-900">Sustainability Dashboard</h1>
        </div>
        <div className="text-sm text-gray-500">
          Owner > Sustainability
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Energy */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-lg transition-all">
          <div className="flex items-center justify-between mb-3">
            <div className="p-3 bg-blue-100 rounded-lg">
              <Zap className="h-6 w-6 text-[#0d6efd]" />
            </div>
            <TrendingUp className="h-5 w-5 text-green-600" />
          </div>
          <h3 className="text-sm font-medium text-gray-600 uppercase tracking-wider">
            Total Energy Used
          </h3>
          <p className="text-3xl font-bold text-gray-900 mt-1">
            {(stats.totalEnergy || 0).toFixed(0)}
            <span className="text-lg font-normal text-gray-600 ml-1">kWh</span>
          </p>
        </div>

        {/* CO2 */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-lg transition-all">
          <div className="flex items-center justify-between mb-3">
            <div className="p-3 bg-red-100 rounded-lg">
              <Cloud className="h-6 w-6 text-red-600" />
            </div>
            <TrendingUp className="h-5 w-5 text-red-600" />
          </div>
          <h3 className="text-sm font-medium text-gray-600 uppercase tracking-wider">
            Carbon Footprint
          </h3>
          <p className="text-3xl font-bold text-gray-900 mt-1">
            {(stats.totalCO2 || 0).toFixed(1)}
            <span className="text-lg font-normal text-gray-600 ml-1">kg CO₂e</span>
          </p>
        </div>

        {/* Green Score */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-lg transition-all">
          <div className="flex items-center justify-between mb-3">
            <div className="p-3 bg-green-100 rounded-lg">
              <Trophy className="h-6 w-6 text-green-600" />
            </div>
            <Award className="h-5 w-5 text-yellow-600" />
          </div>
          <h3 className="text-sm font-medium text-gray-600 uppercase tracking-wider">
            Green Score
          </h3>
          <p className="text-3xl font-bold text-gray-900 mt-1">
            {(stats.avgScore || 0).toFixed(1)}
            <span className="text-lg font-normal text-gray-600 ml-1">/ 100</span>
          </p>
        </div>
      </div>

      {/* Charts + Leaderboard */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Bar Chart */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 lg:col-span-2">
          <div className="flex items-center gap-2 mb-5">
            <BarChart3 className="h-5 w-5 text-[#0d6efd]" />
            <h3 className="text-lg font-semibold text-gray-800">
              Sustainability Performance Overview
            </h3>
          </div>
          <div className="h-80">
            <Bar data={barData} options={barOptions} />
          </div>
        </div>

        {/* Leaderboard */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-2 mb-5">
            <Globe className="h-5 w-5 text-[#0d6efd]" />
            <h3 className="text-lg font-semibold text-gray-800">
              Global Green Leaderboard
            </h3>
          </div>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {leaderboard.length === 0 ? (
              <p className="text-center text-gray-500 py-8">No rankings yet.</p>
            ) : (
              leaderboard.map((w, i) => (
                <div
                  key={i}
                  className={`flex items-center justify-between p-3 rounded-lg border transition-all ${
                    i < 3
                      ? "bg-gradient-to-r from-yellow-50 to-green-50 border-yellow-300"
                      : "bg-gray-50 border-gray-200 hover:bg-gray-100"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`text-2xl font-bold ${
                        i === 0
                          ? "text-yellow-600"
                          : i === 1
                          ? "text-gray-600"
                          : i === 2
                          ? "text-orange-600"
                          : "text-gray-500"
                      }`}
                    >
                      {i === 0 ? "First Place" : i === 1 ? "Second Place" : i === 2 ? "Third Place" : `#${i + 1}`}
                    </span>
                    <span className="font-medium text-gray-800 truncate max-w-32">
                      {w.name}
                    </span>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-green-600">
                      {w.avgGreenScore.toFixed(1)}
                    </p>
                    <p className="text-xs text-gray-500">Score</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SustainabilityDashboard;