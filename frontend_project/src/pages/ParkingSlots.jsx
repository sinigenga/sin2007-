import { useState, useEffect } from 'react';
import API from '../api/axios';

export default function ParkingSlots() {
  const [slots, setSlots] = useState([]);
  const [formData, setFormData] = useState({
    slotNumber: '',
    slotStatus: 'available',
  });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchSlots();
  }, []);

  const fetchSlots = async () => {
    try {
      const response = await API.get('/parking-slots');
      setSlots(response.data.data);
      setLoading(false);
    } catch (err) {
      setError('Failed to fetch parking slots');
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
        await API.put(`/parking-slots/${editingId}`, formData);
        setSuccess('Parking slot updated successfully');
      } else {
        await API.post('/parking-slots', formData);
        setSuccess('Parking slot added successfully');
      }
      setFormData({ slotNumber: '', slotStatus: 'available' });
      setEditingId(null);
      fetchSlots();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save parking slot');
    }
  };

  const handleEdit = (slot) => {
    setFormData({
      slotNumber: slot.slotNumber,
      slotStatus: slot.slotStatus,
    });
    setEditingId(slot._id);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this parking slot?')) {
      try {
        await API.delete(`/parking-slots/${id}`);
        setSuccess('Parking slot deleted successfully');
        fetchSlots();
      } catch (err) {
        setError('Failed to delete parking slot');
      }
    }
  };

  if (loading) {
    return <div className="container-main text-center py-12">Loading...</div>;
  }

  const availableCount = slots.filter(s => s.slotStatus === 'available').length;
  const occupiedCount = slots.filter(s => s.slotStatus === 'occupied').length;

  return (
    <div className="container-main">
      <h1 className="text-4xl font-bold mb-8 text-gray-800">Parking Slot Management</h1>

      {error && <div className="alert alert-error mb-4">{error}</div>}
      {success && <div className="alert alert-success mb-4">{success}</div>}

      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="card bg-gradient-to-br from-blue-500 to-blue-600 text-white">
          <div className="text-sm font-semibold opacity-90">Total Slots</div>
          <div className="text-3xl font-bold mt-2">{slots.length}</div>
        </div>
        <div className="card bg-gradient-to-br from-green-500 to-green-600 text-white">
          <div className="text-sm font-semibold opacity-90">Available</div>
          <div className="text-3xl font-bold mt-2">{availableCount}</div>
        </div>
        <div className="card bg-gradient-to-br from-red-500 to-red-600 text-white">
          <div className="text-sm font-semibold opacity-90">Occupied</div>
          <div className="text-3xl font-bold mt-2">{occupiedCount}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <div className="card">
            <h2 className="text-2xl font-bold mb-4">{editingId ? 'Edit Slot' : 'Add New Slot'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label className="block text-gray-700 font-semibold mb-2">Slot Number</label>
                <input
                  type="text"
                  name="slotNumber"
                  value={formData.slotNumber}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="e.g., A-001"
                  required
                  disabled={editingId ? true : false}
                />
              </div>

              <div className="mb-6">
                <label className="block text-gray-700 font-semibold mb-2">Status</label>
                <select
                  name="slotStatus"
                  value={formData.slotStatus}
                  onChange={handleChange}
                  className="input-field"
                  required
                >
                  <option value="available">Available</option>
                  <option value="occupied">Occupied</option>
                  <option value="reserved">Reserved</option>
                </select>
              </div>

              <div className="flex gap-2">
                <button type="submit" className="btn btn-primary flex-1">
                  {editingId ? 'Update' : 'Add'} Slot
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(null);
                      setFormData({ slotNumber: '', slotStatus: 'available' });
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
            <h2 className="text-2xl font-bold mb-4">All Parking Slots</h2>
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>Slot Number</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {slots.map((slot) => (
                    <tr key={slot._id}>
                      <td className="font-semibold">{slot.slotNumber}</td>
                      <td>
                        <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                          slot.slotStatus === 'available' 
                            ? 'bg-green-100 text-green-800'
                            : slot.slotStatus === 'occupied'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {slot.slotStatus.charAt(0).toUpperCase() + slot.slotStatus.slice(1)}
                        </span>
                      </td>
                      <td className="flex gap-2">
                        <button
                          onClick={() => handleEdit(slot)}
                          className="btn btn-secondary text-sm"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(slot._id)}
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
