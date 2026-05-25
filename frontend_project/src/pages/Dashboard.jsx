import { useState, useEffect } from 'react';
import API from '../api/axios';

export default function Dashboard() {
  const [stats, setStats] = useState({
    cars: 0,
    parkingSlots: 0,
    activeRecords: 0,
    totalPayments: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [carsRes, slotsRes, recordsRes, paymentsRes] = await Promise.all([
        API.get('/cars'),
        API.get('/parking-slots'),
        API.get('/parking-records/active/list'),
        API.get('/payments'),
      ]);

      const totalAmount = paymentsRes.data.data.reduce((sum, p) => sum + p.amountPaid, 0);

      setStats({
        cars: carsRes.data.count,
        parkingSlots: slotsRes.data.count,
        activeRecords: recordsRes.data.count,
        totalPayments: totalAmount,
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="container-main text-center py-12">Loading...</div>;
  }

  return (
    <div className="container-main">
      <h1 className="text-4xl font-bold mb-8 text-gray-800">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card bg-gradient-to-br from-blue-500 to-blue-600 text-white">
          <div className="text-sm font-semibold opacity-90">Total Cars</div>
          <div className="text-4xl font-bold mt-2">{stats.cars}</div>
        </div>

        <div className="card bg-gradient-to-br from-green-500 to-green-600 text-white">
          <div className="text-sm font-semibold opacity-90">Total Parking Slots</div>
          <div className="text-4xl font-bold mt-2">{stats.parkingSlots}</div>
        </div>

        <div className="card bg-gradient-to-br from-yellow-500 to-yellow-600 text-white">
          <div className="text-sm font-semibold opacity-90">Active Records</div>
          <div className="text-4xl font-bold mt-2">{stats.activeRecords}</div>
        </div>

        <div className="card bg-gradient-to-br from-purple-500 to-purple-600 text-white">
          <div className="text-sm font-semibold opacity-90">Total Payments</div>
          <div className="text-4xl font-bold mt-2">{stats.totalPayments.toLocaleString()} RWF</div>
        </div>
      </div>

      <div className="mt-12 card">
        <h2 className="text-2xl font-bold mb-4">Welcome to PSSMS</h2>
        <p className="text-gray-600 mb-4">
          The Parking Space Sales Management System is designed to help you efficiently manage parking spaces, track vehicles, and process payments.
        </p>
        <ul className="list-disc list-inside text-gray-600 space-y-2">
          <li>Manage parking slots and their availability</li>
          <li>Track vehicles entering and exiting the parking lot</li>
          <li>Process payments based on hourly rates (500 RWF/hour)</li>
          <li>Generate daily reports and bills</li>
          <li>View comprehensive parking statistics</li>
        </ul>
      </div>
    </div>
  );
}
