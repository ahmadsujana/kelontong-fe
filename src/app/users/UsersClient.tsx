'use client';

import { useState, useEffect } from 'react';
import { api, endpoints } from '@/lib/api';
import Card from '@/components/atoms/Card';
import Button from '@/components/atoms/Button';
import Input from '@/components/atoms/Input';
import Toast from '@/components/atoms/Toast';
import { Search, Edit, Trash2, X, Plus, User, ChevronLeft, ChevronRight } from 'lucide-react';

interface User {
  id: number;
  username: string;
  name: string;
  email: string;
  role: string;
  is_active: boolean;
  created_at: string;
}

export default function UsersClient() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editUser, setEditUser] = useState<User | null>(null);
  const [newUser, setNewUser] = useState<Partial<User & {password: string}>>({});
  const [toast, setToast] = useState<{message: string, type: 'success' | 'error' | 'warning'} | null>(null);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '10',
        ...(search && { search }),
      });
      
      const response = await api.get(`${endpoints.users.list}?${params}`);
      const data = response.data.data || response.data;
      
      if (data.data) {
        setUsers(data.data);
        setTotalPages(data.total_pages || 1);
        setTotal(data.total || data.data.length);
      } else {
        setUsers(data);
        setTotal(data.length);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [page, search]);

  const handleSearch = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const filteredUsers = users.filter(user =>
    user.username.toLowerCase().includes(search.toLowerCase()) ||
    user.name.toLowerCase().includes(search.toLowerCase()) ||
    user.email.toLowerCase().includes(search.toLowerCase())
  );

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post(endpoints.users.list, newUser);
      setShowCreateModal(false);
      setNewUser({});
      fetchUsers();
      setToast({message: 'Pengguna berhasil ditambahkan', type: 'success'});
    } catch (error: any) {
      console.error('Error creating user:', error);
      const errorMsg = error.response?.data?.user_message?.message || 'Gagal menambahkan pengguna';
      setToast({message: errorMsg, type: 'error'});
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editUser) return;

    try {
      await api.put(`${endpoints.users.list}/${editUser.id}`, editUser);
      setShowEditModal(false);
      setEditUser(null);
      fetchUsers();
      setToast({message: 'Pengguna berhasil diperbarui', type: 'success'});
    } catch (error: any) {
      console.error('Error updating user:', error);
      const errorMsg = error.response?.data?.user_message?.message || 'Gagal memperbarui pengguna';
      setToast({message: errorMsg, type: 'error'});
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm('⚠️ Apakah Anda yakin ingin menghapus pengguna ini?\\n\\nTindakan ini tidak dapat dibatalkan.')) {
      try {
        await api.delete(`${endpoints.users.list}/${id}`);
        fetchUsers();
        setToast({message: 'Pengguna berhasil dihapus', type: 'error'});
      } catch (error: any) {
        console.error('Error deleting user:', error);
        const errorMsg = error.response?.data?.user_message?.message || 'Gagal menghapus pengguna';
        setToast({message: errorMsg, type: 'error'});
      }
    }
  };

  return (
    <div className="p-6">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Pengguna</h1>
          <p className="text-gray-600">Kelola pengguna sistem • Total: {total} pengguna</p>
        </div>
        <Button
          variant="primary"
          size="md"
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 px-4 py-2 font-medium shadow-sm hover:shadow-md transition-shadow"
        >
          <Plus className="w-4 h-4" />
          Tambah Pengguna
        </Button>
      </div>

      <Card className="mb-6 shadow-xl bg-white/90 backdrop-blur-sm border-0">
        <div className="flex flex-col md:flex-row gap-4 mb-4">
          <div className="flex-1">
            <Input
              placeholder="Cari pengguna..."
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              icon={Search}
            />
          </div>
        </div>

        {loading ? (
          <div className="text-center py-8">Memuat...</div>
        ) : (
          <>
            <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Username</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Nama</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Email</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Role</th>
                  <th className="text-center py-3 px-4 font-semibold text-gray-700">Status</th>
                  <th className="text-center py-3 px-4 font-semibold text-gray-700">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="border-b border-gray-100 hover:bg-gradient-to-r hover:from-blue-50/50 hover:to-purple-50/50 transition-all duration-200">
                    <td className="py-3 px-4 font-medium text-gray-900">{user.username}</td>
                    <td className="py-3 px-4 text-gray-600">{user.name}</td>
                    <td className="py-3 px-4 text-gray-600">{user.email}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        user.role === 'admin' ? 'bg-purple-100 text-purple-800' :
                        user.role === 'manager' ? 'bg-blue-100 text-blue-800' :
                        'bg-green-100 text-green-800'
                      }`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        user.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {user.is_active ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <div className="flex justify-center space-x-2">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => {
                            setEditUser(user);
                            setShowEditModal(true);
                          }}
                          className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-md hover:shadow-lg transition-all duration-200"
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => handleDelete(user.id)}
                          className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 shadow-md hover:shadow-lg transition-all duration-200 rounded-md"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>

            <div className="flex items-center justify-between mt-4">
              <div className="text-sm text-gray-600">
                Menampilkan {users.length} dari {total} pengguna
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setPage(page - 1)}
                  disabled={page === 1}
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <span className="text-sm text-gray-600">
                  Halaman {page} dari {totalPages}
                </span>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setPage(page + 1)}
                  disabled={page === totalPages}
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </>
        )}
      </Card>

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl border-0 backdrop-blur-sm bg-white/95">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Tambah Pengguna</h2>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setShowCreateModal(false)}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <Input
                label="Username"
                value={newUser.username || ''}
                onChange={(e) => setNewUser({...newUser, username: e.target.value})}
                required
              />
              <Input
                label="Nama"
                value={newUser.name || ''}
                onChange={(e) => setNewUser({...newUser, name: e.target.value})}
                required
              />
              <Input
                label="Email"
                type="email"
                value={newUser.email || ''}
                onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                required
              />
              <Input
                label="Password"
                type="password"
                value={newUser.password || ''}
                onChange={(e) => setNewUser({...newUser, password: e.target.value})}
                required
              />
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                <select
                  value={newUser.role || ''}
                  onChange={(e) => setNewUser({...newUser, role: e.target.value})}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white shadow-md hover:shadow-lg transition-all duration-200 font-medium text-gray-700"
                  required
                >
                  <option value="">Pilih Role</option>
                  <option value="admin">Admin</option>
                  <option value="manager">Manager</option>
                  <option value="cashier">Cashier</option>
                </select>
              </div>
              <div className="flex space-x-3">
                <Button type="submit" variant="primary" className="flex-1 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 shadow-lg hover:shadow-xl transition-all duration-200">
                  Tambah
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  className="flex-1 bg-gradient-to-r from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700 text-white shadow-lg hover:shadow-xl transition-all duration-200"
                  onClick={() => setShowCreateModal(false)}
                >
                  Batal
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && editUser && (
        <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl border-0 backdrop-blur-sm bg-white/95">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Edit Pengguna</h2>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setShowEditModal(false)}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <Input
                label="Username"
                value={editUser.username}
                onChange={(e) => setEditUser({...editUser, username: e.target.value})}
                required
              />
              <Input
                label="Nama"
                value={editUser.name}
                onChange={(e) => setEditUser({...editUser, name: e.target.value})}
                required
              />
              <Input
                label="Email"
                type="email"
                value={editUser.email}
                onChange={(e) => setEditUser({...editUser, email: e.target.value})}
                required
              />
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                <select
                  value={editUser.role}
                  onChange={(e) => setEditUser({...editUser, role: e.target.value})}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white shadow-md hover:shadow-lg transition-all duration-200 font-medium text-gray-700"
                  required
                >
                  <option value="admin">Admin</option>
                  <option value="manager">Manager</option>
                  <option value="cashier">Cashier</option>
                </select>
              </div>
              <div>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={editUser.is_active}
                    onChange={(e) => setEditUser({...editUser, is_active: e.target.checked})}
                    className="mr-2"
                  />
                  <span className="text-sm font-medium text-gray-700">Aktif</span>
                </label>
              </div>
              <div className="flex space-x-3">
                <Button type="submit" variant="primary" className="flex-1 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 shadow-lg hover:shadow-xl transition-all duration-200">
                  Simpan
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  className="flex-1 bg-gradient-to-r from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700 text-white shadow-lg hover:shadow-xl transition-all duration-200"
                  onClick={() => setShowEditModal(false)}
                >
                  Batal
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}