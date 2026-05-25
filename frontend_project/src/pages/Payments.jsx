import { useState, useEffect } from 'react';
import API from '../api/axios';

export default function Payments() {
  const [payments, setPayments] = useState([]);
  const [parkingRecords, setParkingRecords] = useState([]);
  const [formData, setFormData] = useState({
    parkingRecordId: '',
    carId: '',
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [paymentsRes, recordsRes] = await Promise.all([
        API.get('/payments'),
        API.get('/parking-records'),
      ]);
      setPayments(paymentsRes.data.data);
      // Filter only completed records (with exit time)
      const completedRecords = recordsRes.data.data.filter(r => r.exitTime && r.duration);
      setParkingRecords(completedRecords);
      setLoading(false);
    } catch (err) {
      setError('Failed to fetch data');
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'parkingRecordId') {
      const record = parkingRecords.find(r => r._id === value);
      setFormData({
        parkingRecordId: value,
        carId: record ? record.carId._id : '',
      });
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      await API.post('/payments', formData);
      setSuccess('Payment created successfully');
      setFormData({ parkingRecordId: '', carId: '' });
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create payment');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this payment?')) {
      try {
        await API.delete(`/payments/${id}`);
        setSuccess('Payment deleted successfully');
        fetchData();
      } catch (err) {
        setError('Failed to delete payment');
      }
    }
  };

  if (loading) {
    return <div className="container-main text-center py-12">Loading...</div>;
  }

  const totalAmount = payments.reduce((sum, p) => sum + p.amountPaid, 0);

  return (
    <div className="container-main">
      <h1 className="text-4xl font-bold mb-8 text-gray-800">Payment Management</h1>

      {error && <div className="alert alert-error mb-4">{error}</div>}
      {success && <div className="alert alert-success mb-4">{success}</div>}

      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="card bg-gradient-to-br from-blue-500 to-blue-600 text-white">
          <div className="text-sm font-semibold opacity-90">Total Payments</div>
          <div className="text-3xl font-bold mt-2">{payments.length}</div>
        </div>
        <div className="card bg-gradient-to-br from-green-500 to-green-600 text-white">
          <div className="text-sm font-semibold opacity-90">Total Amount</div>
          <div className="text-3xl font-bold mt-2">{totalAmount.toLocaleString()} RWF</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-1">
          <div className="card">
            <h2 className="text-2xl font-bold mb-4">Create Payment</h2>
            <form onSubmit={handleSubmit}>
              <div className="mb-6">
                <label className="block text-gray-700 font-semibold mb-2">Parking Record</label>
                <select
                  name="parkingRecordId"
                  value={formData.parkingRecordId}
                  onChange={handleChange}
                  className="input-field"
                  required
                >
                  <option value="">Select a completed parking record</option>
                  {parkingRecords.map((record) => (
                    <option key={record._id} value={record._id}>
                      {record.carId.plateNumber} - Duration: {Math.ceil(record.duration / 60)} hrs
                    </option>
                  ))}
                </select>
              </div>

              <button type="submit" className="btn btn-primary w-full">
                Create Payment
              </button>
            </form>
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="card">
            <h2 className="text-2xl font-bold mb-4">All Payments</h2>
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>Car (Plate)</th>
                    <th>Duration</th>
                    <th>Amount (RWF)</th>
                    <th>Payment Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((payment) => (
                    <tr key={payment._id}>
                      <td className="font-semibold text-blue-600">
                        {payment.carId.plateNumber}
                      </td>
                      <td>{Math.ceil(payment.duration / 60)} hrs</td>
                      <td className="font-semibold text-green-600">
                        {payment.amountPaid.toLocaleString()}
                      </td>
                      <td className="text-sm">
                        {new Date(payment.paymentDate).toLocaleDateString()}
                      </td>
                      <td>
                        <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                          payment.paymentStatus === 'completed'
                            ? 'bg-green-100 text-green-800'
                            : payment.paymentStatus === 'pending'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {payment.paymentStatus.charAt(0).toUpperCase() + payment.paymentStatus.slice(1)}
                        </span>
                      </td>
                      <td>
                        <button
                          onClick={() => handleDelete(payment._id)}
                          className="btn btn-danger text-sm"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
