import { useState, useEffect } from 'react';
import API from '../api/axios';

export default function ParkingRecords() {
  const [records, setRecords] = useState([]);
  const [cars, setCars] = useState([]);
  const [slots, setSlots] = useState([]);
  const [formData, setFormData] = useState({
    carId: '',
    parkingSlotId: '',
    entryTime: '',
    exitTime: '',
  });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [recordsRes, carsRes, slotsRes] = await Promise.all([
        API.get('/parking-records'),
        API.get('/cars'),
        API.get('/parking-slots'),
      ]);
      setRecords(recordsRes.data.data);
      setCars(carsRes.data.data);
      setSlots(slotsRes.data.data);
      setLoading(false);
    } catch (err) {
      setError('Failed to fetch data');
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      if (editingId) {
        await API.put(`/parking-records/${editingId}`, {
          exitTime: formData.exitTime,
        });
        setSuccess('Parking record updated successfully');
      } else {
        await API.post('/parking-records', {
          carId: formData.carId,
          parkingSlotId: formData.parkingSlotId,
          entryTime: formData.entryTime,
        });
        setSuccess('Parking record created successfully');
      }
      setFormData({ carId: '', parkingSlotId: '', entryTime: '', exitTime: '' });
      setEditingId(null);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save parking record');
    }
  };

  const handleEdit = (record) => {
    setFormData({
      carId: record.carId._id,
      parkingSlotId: record.parkingSlotId._id,
      entryTime: record.entryTime.substring(0, 16),
      exitTime: record.exitTime ? record.exitTime.substring(0, 16) : '',
    });
    setEditingId(record._id);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this parking record?')) {
      try {
        await API.delete(`/parking-records/${id}`);
        setSuccess('Parking record deleted successfully');
        fetchData();
      } catch (err) {
        setError('Failed to delete parking record');
      }
    }
  };

  if (loading) {
    return <div className="container-main text-center py-12">Loading...</div>;
  }

  const formatDuration = (minutes) => {
    if (!minutes) return '-';
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  return (
    <div className="container-main">
      <h1 className="text-4xl font-bold mb-8 text-gray-800">Parking Record Management</h1>

      {error && <div className="alert alert-error mb-4">{error}</div>}
      {success && <div className="alert alert-success mb-4">{success}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-1">
          <div className="card">
            <h2 className="text-2xl font-bold mb-4">
              {editingId ? 'Mark Exit' : 'Register Entry'}
            </h2>
            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label className="block text-gray-700 font-semibold mb-2">Car</label>
                <select
                  name="carId"
                  value={formData.carId}
                  onChange={handleChange}
                  className="input-field"
                  required
                  disabled={editingId ? true : false}
                >
                  <option value="">Select a car</option>
                  {cars.map((car) => (
                    <option key={car._id} value={car._id}>
                      {car.plateNumber} - {car.driverName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mb-4">
                <label className="block text-gray-700 font-semibold mb-2">Parking Slot</label>
                <select
                  name="parkingSlotId"
                  value={formData.parkingSlotId}
                  onChange={handleChange}
                  className="input-field"
                  required
                  disabled={editingId ? true : false}
                >
                  <option value="">Select a slot</option>
                  {slots.map((slot) => (
                    <option key={slot._id} value={slot._id}>
                      {slot.slotNumber} ({slot.slotStatus})
                    </option>
                  ))}
                </select>
              </div>

              {!editingId ? (
                <div className="mb-6">
                  <label className="block text-gray-700 font-semibold mb-2">Entry Time</label>
                  <input
                    type="datetime-local"
                    name="entryTime"
                    value={formData.entryTime}
                    onChange={handleChange}
                    className="input-field"
                    required
                  />
                </div>
              ) : (
                <div className="mb-6">
                  <label className="block text-gray-700 font-semibold mb-2">Exit Time</label>
                  <input
                    type="datetime-local"
                    name="exitTime"
                    value={formData.exitTime}
                    onChange={handleChange}
                    className="input-field"
                    required
                  />
                </div>
              )}

              <div className="flex gap-2">
                <button type="submit" className="btn btn-primary flex-1">
                  {editingId ? 'Mark Exit' : 'Register Entry'}
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(null);
                      setFormData({ carId: '', parkingSlotId: '', entryTime: '', exitTime: '' });
                    }}
                    className="btn btn-secondary flex-1"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="card">
            <h2 className="text-2xl font-bold mb-4">All Parking Records</h2>
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>Car (Plate)</th>
                    <th>Slot</th>
                    <th>Entry Time</th>
                    <th>Exit Time</th>
                    <th>Duration</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {records.map((record) => (
                    <tr key={record._id}>
                      <td className="font-semibold text-blue-600">
                        {record.carId.plateNumber}
                      </td>
                      <td>{record.parkingSlotId.slotNumber}</td>
                      <td className="text-sm">
                        {new Date(record.entryTime).toLocaleString()}
                      </td>
                      <td className="text-sm">
                        {record.exitTime
                          ? new Date(record.exitTime).toLocaleString()
                          : 'Active'}
                      </td>
                      <td>{formatDuration(record.duration)}</td>
                      <td className="flex gap-2">
                        {record.isActive && (
                          <button
                            onClick={() => handleEdit(record)}
                            className="btn btn-success text-sm"
                          >
                            Mark Exit
                          </button>
                        )}
                        <button
                          onClick={() => handleDelete(record._id)}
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
