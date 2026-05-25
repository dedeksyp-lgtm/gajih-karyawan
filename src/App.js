import React, { useEffect, useMemo, useState } from 'react'
import { format } from 'date-fns'

const STORAGE_KEY = 'data-penjualan-app-employees'

const initialFormState = {
  fullName: '',
  position: '',
  salary: '',
  overtime: '',
  allowance: '',
}

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [form, setForm] = useState(initialFormState)
  const [employees, setEmployees] = useState(() => {
    if (typeof window === 'undefined') return []
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY)
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })
  const [editingId, setEditingId] = useState(null)

  useEffect(() => {
    if (typeof window === 'undefined') return
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(employees))
    } catch {
      // ignore localStorage write errors
    }
  }, [employees])

  const formattedDate = useMemo(
    () => format(new Date(), "EEEE, d MMM yyyy", { locale: undefined }),
    []
  )

  const formatCurrency = (value) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(Number(value) || 0)

  const calculateTotalSalary = (employee) => {
    const salary = Number(employee.salary) || 0
    const overtime = Number(employee.overtime) || 0
    const allowance = Number(employee.allowance) || 0
    const overtimePay = overtime * 50000
    return salary + overtimePay + allowance
  }

  const exportToCsv = () => {
    if (employees.length === 0) {
      alert('Tidak ada data karyawan untuk diekspor.')
      return
    }

    const headers = ['Nama', 'Jabatan', 'Gaji Pokok', 'Lembur', 'Tunjangan', 'Total Gaji']
    const rows = employees.map((employee) => [
      employee.fullName,
      employee.position,
      employee.salary || 0,
      employee.overtime || 0,
      employee.allowance || 0,
      calculateTotalSalary(employee),
    ])

    const csvContent = [headers, ...rows]
      .map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(','))
      .join('\r\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', 'daftar-karyawan.csv')
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  const handleLogin = (event) => {
    event.preventDefault()
    if ((username === 'admin' || username === '') && (password === '123456' || password === '')) {
      setIsAuthenticated(true)
      setUsername('')
      setPassword('')
      return
    }
    alert('Username atau password salah. Gunakan admin / 123456')
  }

  const handleLogout = () => {
    setIsAuthenticated(false)
    setForm(initialFormState)
  }

  const handleChange = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }))
  }

  const handleAddEmployee = (event) => {
    event.preventDefault()
    if (!form.fullName.trim() || !form.position.trim()) {
      alert('Mohon lengkapi nama dan jabatan.')
      return
    }

    if (editingId !== null) {
      setEmployees((current) =>
        current.map((employee) =>
          employee.id === editingId ? { ...employee, ...form } : employee
        )
      )
      setEditingId(null)
      setForm(initialFormState)
      return
    }

    setEmployees((current) => [
      {
        id: Date.now(),
        ...form,
      },
      ...current,
    ])
    setForm(initialFormState)
  }

  const handleDelete = (id) => {
    setEmployees((current) => current.filter((employee) => employee.id !== id))
    if (editingId === id) {
      setEditingId(null)
      setForm(initialFormState)
    }
  }

  const handleEdit = (employee) => {
    setEditingId(employee.id)
    setForm({
      fullName: employee.fullName,
      position: employee.position,
      salary: employee.salary,
      overtime: employee.overtime,
      allowance: employee.allowance,
    })
  }

  if (!isAuthenticated) {
    return (
      <div className="login-page">
        <header className="login-header">Gaji Karyawan</header>
        <main className="login-layout">
          <section className="login-card">
            <h1>Masuk</h1>
            <p>Silahkan login untuk mengakses sistem</p>
            <form onSubmit={handleLogin} className="login-form">
              <label>
                Username
                <input
                  type="text"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  placeholder="admin"
                  autoComplete="username"
                />
              </label>
              <label>
                Password
                <input
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="123456"
                  autoComplete="current-password"
                />
              </label>
              <button type="submit">Masuk ke Sistem</button>
            </form>
            <div className="login-demo">Demo: admin / 123456</div>
          </section>
        </main>
      </div>
    )
  }

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <div className="brand">Gaji Karyawan</div>
        <div className="dashboard-actions">
          <span>{formattedDate}</span>
          <button className="logout-button" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      <main className="dashboard-content">
        <section className="dashboard-card">
          <div className="card-title">Tambah Karyawan</div>
          <form className="employee-form" onSubmit={handleAddEmployee}>
            <input
              value={form.fullName}
              onChange={(event) => handleChange('fullName', event.target.value)}
              placeholder="Nama Lengkap"
            />
            <input
              value={form.position}
              onChange={(event) => handleChange('position', event.target.value)}
              placeholder="Jabatan"
            />
            <input
              type="number"
              value={form.salary}
              onChange={(event) => handleChange('salary', event.target.value)}
              placeholder="Gaji Pokok (Rp)"
            />
            <input
              type="number"
              value={form.overtime}
              onChange={(event) => handleChange('overtime', event.target.value)}
              placeholder="Jam Lembur"
            />
            <input
              type="number"
              value={form.allowance}
              onChange={(event) => handleChange('allowance', event.target.value)}
              placeholder="Tunjangan (Rp)"
            />
            <div className="form-actions">
              <button type="submit">{editingId !== null ? 'Simpan Perubahan' : 'Tambah Karyawan'}</button>
              {editingId !== null && (
                <button type="button" className="cancel-button" onClick={() => {
                  setEditingId(null)
                  setForm(initialFormState)
                }}>
                  Batal
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="employee-table-card">
          <div className="table-header">
            <div>
              <div className="table-title">Daftar Karyawan</div>
              <div className="table-subtitle">Total: {employees.length} karyawan</div>
            </div>
            <button className="export-button" type="button" onClick={exportToCsv}>
              Export CSV
            </button>
          </div>

          <div className="table-wrapper">
            <table className="employee-table">
              <thead>
                <tr>
                  <th>Nama</th>
                  <th>Jabatan</th>
                  <th>Gaji Pokok</th>
                  <th>Lembur</th>
                  <th>Total Gaji</th>
                  <th>Aksi</th>
                  <th>Edit</th>
                </tr>
              </thead>
              <tbody>
                {employees.length === 0 ? (
                  <tr className="empty-row">
                    <td colSpan="7">
                      <div className="empty-state">
                        <strong>Belum ada data karyawan</strong>
                        <span>Silakan tambah karyawan melalui form di atas</span>
                      </div>
                    </td>
                  </tr>
                ) : (
                  employees.map((employee) => (
                    <tr key={employee.id}>
                      <td>{employee.fullName}</td>
                      <td>{employee.position}</td>
                      <td>{formatCurrency(employee.salary)}</td>
                      <td>{employee.overtime || 0} jam</td>
                      <td>{formatCurrency(calculateTotalSalary(employee))}</td>
                      <td>
                        <button className="action-button" type="button" onClick={() => handleDelete(employee.id)}>
                          Hapus
                        </button>
                      </td>
                      <td>
                        <button className="action-button" type="button" onClick={() => handleEdit(employee)}>
                          Edit
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  )
}
