import { useState, useEffect } from 'react';
import API from '../api/axios';

export default function Reports() {
  const [reports, setReports] = useState([]);
  const [bills, setBills] = useState([]);
  const [parkingRecords, setParkingRecords] = useState([]);
  const [selectedTab, setSelectedTab] = useState('daily');
  const [selectedRecordId, setSelectedRecordId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const [dailyRes, recordsRes] = await Promise.all([
        API.get('/payments/report/daily'),
        API.get('/parking-records'),
      ]);
      setReports(dailyRes.data.data);
      setParkingRecords(recordsRes.data.data.filter(r => r.exitTime));
      setLoading(false);
    } catch (err) {
      setError('Failed to fetch reports');
      setLoading(false);
    }
  };

  const handleGetBill = async (recordId) => {
    try {
      const response = await API.get(`/payments/bill/${recordId}`);
      setBills([response.data.data]);
      setSelectedTab('bill');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch bill');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return <div className="container-main text-center py-12">Loading...</div>;
  }

  return (
    <div className="container-main">
      <h1 className="text-4xl font-bold mb-8 text-gray-800">Reports</h1>

      {error && <div className="alert alert-error mb-4">{error}</div>}

      <div className="mb-6 flex gap-2 border-b">
        <button
          onClick={() => setSelectedTab('daily')}
          className={`px-4 py-2 font-semibold border-b-2 ${
            selectedTab === 'daily'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-600 hover:text-blue-600'
          }`}
        >
          Daily Payment Report
        </button>
        <button
          onClick={() => setSelectedTab('bills')}
          className={`px-4 py-2 font-semibold border-b-2 ${
            selectedTab === 'bills'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-600 hover:text-blue-600'
          }`}
        >
          Generate Bill
        </button>
      </div>

      {selectedTab === 'daily' && (
        <div className="card">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">Today's Parking Payment Report</h2>
            <button onClick={handlePrint} className="btn btn-primary">
              Print Report
            </button>
          </div>

          {reports.length === 0 ? (
            <p className="text-gray-600">No payment records for today.</p>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="card bg-gradient-to-br from-blue-500 to-blue-600 text-white">
                  <div className="text-sm font-semibold opacity-90">Total Records</div>
                  <div className="text-3xl font-bold mt-2">{reports.length}</div>
                </div>
                <div className="card bg-gradient-to-br from-green-500 to-green-600 text-white">
                  <div className="text-sm font-semibold opacity-90">Total Revenue</div>
                  <div className="text-3xl font-bold mt-2">
                    {reports.reduce((sum, r) => sum + r.amountPaid, 0).toLocaleString()} RWF
                  </div>
                </div>
              </div>

              <div className="table-responsive">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Plate Number</th>
                      <th>Driver Name</th>
                      <th>Entry Time</th>
                      <th>Exit Time</th>
                      <th>Duration (hrs)</th>
                      <th>Amount (RWF)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reports.map((record, index) => (
                      <tr key={index}>
                        <td className="font-semibold">{record.plateNumber}</td>
                        <td>{record.driverName}</td>
                        <td className="text-sm">{new Date(record.entryTime).toLocaleString()}</td>
                        <td className="text-sm">{new Date(record.exitTime).toLocaleString()}</td>
                        <td>{(record.duration / 60).toFixed(2)}</td>
                        <td className="font-semibold text-green-600">
                          {record.amountPaid.toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}

      {selectedTab === 'bills' && (
        <div className="card">
          <h2 className="text-2xl font-bold mb-6">Generate Bill</h2>

          <div className="mb-6">
            <label className="block text-gray-700 font-semibold mb-2">Select Parking Record</label>
            <select
              value={selectedRecordId}
              onChange={(e) => {
                setSelectedRecordId(e.target.value);
                if (e.target.value) {
                  handleGetBill(e.target.value);
                }
              }}
              className="input-field"
            >
              <option value="">Select a parking record...</option>
              {parkingRecords.map((record) => (
                <option key={record._id} value={record._id}>
                  {record.carId.plateNumber} - {new Date(record.entryTime).toLocaleString()}
                </option>
              ))}
            </select>
          </div>

          {bills.length > 0 && (
            <div className="border-2 border-gray-300 p-8 rounded-lg bg-white">
              <div className="text-center mb-8">
                <h3 className="text-3xl font-bold">PARKING BILL</h3>
                <p className="text-gray-600">PSSMS - Parking Space Sales Management System</p>
              </div>

              {bills.map((bill, index) => (
                <div key={index}>
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div>
                      <p className="text-sm text-gray-600">Plate Number</p>
                      <p className="text-lg font-bold">{bill.plateNumber}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Driver Name</p>
                      <p className="text-lg font-bold">{bill.driverName}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Phone Number</p>
                      <p className="text-lg font-bold">{bill.phoneNumber}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Payment Date</p>
                      <p className="text-lg font-bold">
                        {new Date(bill.paymentDate).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <div className="border-t-2 border-b-2 border-gray-300 py-4 mb-6">
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div>
                        <p className="text-sm text-gray-600">Entry Time</p>
                        <p className="text-lg font-semibold">
                          {new Date(bill.entryTime).toLocaleString()}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Exit Time</p>
                        <p className="text-lg font-semibold">
                          {new Date(bill.exitTime).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-gray-600">Duration</p>
                        <p className="text-lg font-semibold">
                          {bill.durationInHours} hours
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Rate per Hour</p>
                        <p className="text-lg font-semibold">
                          {bill.ratePerHour.toLocaleString()} RWF
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="text-right mb-6">
                    <p className="text-sm text-gray-600">Total Amount Paid</p>
                    <p className="text-4xl font-bold text-green-600">
                      {bill.amountPaid.toLocaleString()} RWF
                    </p>
                  </div>

                  <div className="text-center">
                    <p className="text-sm text-gray-600">Status: {bill.paymentStatus.toUpperCase()}</p>
                  </div>
                </div>
              ))}

              <div className="mt-8 text-center">
                <button onClick={handlePrint} className="btn btn-primary">
                  Print Bill
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
