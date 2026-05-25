import { useState, useEffect } from 'react';
import API from '../api/axios';

export default function Cars() {
  const [cars, setCars] = useState([]);
  const [formData, setFormData] = useState({
    plateNumber: '',
    driverName: '',
    phoneNumber: '',
  });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchCars();
  }, []);

  const fetchCars = async () => {
    try {
      const response = await API.get('/cars');
      setCars(response.data.data);
      setLoading(false);
    } catch (err) {
      setError('Failed to fetch cars');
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
        await API.put(`/cars/${editingId}`, formData);
        setSuccess('Car updated successfully');
      } else {
        await API.post('/cars', formData);
        setSuccess('Car added successfully');
      }
      setFormData({ plateNumber: '', driverName: '', phoneNumber: '' });
      setEditingId(null);
      fetchCars();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save car');
    }
  };

  const handleEdit = (car) => {
    setFormData({
      plateNumber: car.plateNumber,
      driverName: car.driverName,
      phoneNumber: car.phoneNumber,
    });
    setEditingId(car._id);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this car?')) {
      try {
        await API.delete(`/cars/${id}`);
        setSuccess('Car deleted successfully');
        fetchCars();
      } catch (err) {
        setError('Failed to delete car');
      }
    }
  };

  if (loading) {
    return <div className="container-main text-center py-12">Loading...</div>;
  }

  return (
    <div className="container-main">
      <h1 className="text-4xl font-bold mb-8 text-gray-800">Car Management</h1>

      {error && <div className="alert alert-error mb-4">{error}</div>}
      {success && <div className="alert alert-success mb-4">{success}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-1">
          <div className="card">
            <h2 className="text-2xl font-bold mb-4">{editingId ? 'Edit Car' : 'Add New Car'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label className="block text-gray-700 font-semibold mb-2">Plate Number</label>
                <input
                  type="text"
                  name="plateNumber"
                  value={formData.plateNumber}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="e.g., RAC-123"
                  required
                  disabled={editingId ? true : false}
                />
              </div>

              <div className="mb-4">
                <label className="block text-gray-700 font-semibold mb-2">Driver Name</label>
                <input
                  type="text"
                  name="driverName"
                  value={formData.driverName}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="Enter driver name"
                  required
                />
              </div>

              <div className="mb-6">
                <label className="block text-gray-700 font-semibold mb-2">Phone Number</label>
                <input
                  type="tel"
                  name="phoneNumber"
                  value={formData.phoneNumber}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="Enter phone number"
                  required
                />
              </div>

              <div className="flex gap-2">
                <button type="submit" className="btn btn-primary flex-1">
                  {editingId ? 'Update' : 'Add'} Car
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(null);
                      setFormData({ plateNumber: '', driverName: '', phoneNumber: '' });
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
            <h2 className="text-2xl font-bold mb-4">All Cars ({cars.length})</h2>
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>Plate Number</th>
                    <th>Driver Name</th>
                    <th>Phone</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {cars.map((car) => (
                    <tr key={car._id}>
                      <td className="font-semibold text-blue-600">{car.plateNumber}</td>
                      <td>{car.driverName}</td>
                      <td>{car.phoneNumber}</td>
                      <td className="flex gap-2">
                        <button
                          onClick={() => handleEdit(car)}
                          className="btn btn-secondary text-sm"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(car._id)}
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
