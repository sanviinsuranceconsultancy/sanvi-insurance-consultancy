
import { useEffect, useMemo, useState } from 'react'
console.log("NEW SANVI APP LOADED");
alert("NEW SANVI APP LOADED");
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut
} from 'firebase/auth'

import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  updateDoc
} from 'firebase/firestore'

import { auth, db } from './firebase'

import {
  ShieldCheck,
  LayoutDashboard,
  Users,
  FileText,
  IndianRupee,
  LogOut,
  Plus,
  Search,
  Pencil,
  Trash2,
  X
} from 'lucide-react'

export default function App() {
  const [user, setUser] = useState(null)
  const [role, setRole] = useState('Unassigned')
  const [loading, setLoading] = useState(true)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loginError, setLoginError] = useState('')

  const [activeView, setActiveView] = useState('dashboard')

  const [policies, setPolicies] = useState([])
  const [customers, setCustomers] = useState([])

  const [search, setSearch] = useState('')
  const [showCustomerForm, setShowCustomerForm] = useState(false)
  const [editingCustomer, setEditingCustomer] = useState(null)

  const [customerForm, setCustomerForm] = useState({
    fullName: '',
    mobile: '',
    email: '',
    dob: '',
    address: '',
    city: '',
    notes: ''
  })

  const [showPolicyForm, setShowPolicyForm] = useState(false)

  const [policyForm, setPolicyForm] = useState({
    customerName: '',
    mobile: '',
    company: '',
    type: '',
    policyNumber: '',
    premium: '',
    commission: '',
    startDate: '',
    expiryDate: ''
  })

  const [message, setMessage] = useState('')

  // AUTHENTICATION
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser)

      if (currentUser) {
        try {
          const { getDoc } = await import('firebase/firestore')
          const userDoc = await getDoc(doc(db, 'Users', currentUser.uid))

          if (userDoc.exists()) {
            setRole(userDoc.data().role || 'Unassigned')
          } else {
            setRole('Unassigned')
          }
        } catch (error) {
          console.error('Role error:', error)
          setRole('Unassigned')
        }
      } else {
        setRole('Unassigned')
      }

      setLoading(false)
    })

    return () => unsubscribe()
  }, [])

  // FIRESTORE DATA
  useEffect(() => {
    if (!user) {
      setPolicies([])
      setCustomers([])
      return
    }

    const unsubscribePolicies = onSnapshot(
      collection(db, 'policies'),
      (snapshot) => {
        const data = snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data()
        }))

        data.sort((a, b) => {
          const dateA = a.createdAt?.toMillis?.() || 0
          const dateB = b.createdAt?.toMillis?.() || 0
          return dateB - dateA
        })

        setPolicies(data)
      },
      (error) => console.error('Policies error:', error)
    )

    const unsubscribeCustomers = onSnapshot(
      collection(db, 'customers'),
      (snapshot) => {
        const data = snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data()
        }))

        data.sort((a, b) => {
          const dateA = a.createdAt?.toMillis?.() || 0
          const dateB = b.createdAt?.toMillis?.() || 0
          return dateB - dateA
        })

        setCustomers(data)
      },
      (error) => console.error('Customers error:', error)
    )

    return () => {
      unsubscribePolicies()
      unsubscribeCustomers()
    }
  }, [user])

  // DASHBOARD CALCULATIONS
  const totalPremium = useMemo(
    () => policies.reduce((sum, p) => sum + Number(p.premium || 0), 0),
    [policies]
  )

  const totalCommission = useMemo(
    () => policies.reduce((sum, p) => sum + Number(p.commission || 0), 0),
    [policies]
  )

  // LOGIN
  const handleLogin = async (e) => {
    e.preventDefault()
    setLoginError('')

    try {
      await signInWithEmailAndPassword(auth, email, password)
    } catch (error) {
      setLoginError('Login failed. Email आणि Password तपासा.')
      console.error(error)
    }
  }

  // CUSTOMER FORM
  const resetCustomerForm = () => {
    setCustomerForm({
      fullName: '',
      mobile: '',
      email: '',
      dob: '',
      address: '',
      city: '',
      notes: ''
    })

    setEditingCustomer(null)
    setShowCustomerForm(false)
  }

  const handleCustomerSubmit = async (e) => {
    e.preventDefault()

    try {
      const data = {
        ...customerForm,
        updatedAt: serverTimestamp()
      }

      if (editingCustomer) {
        await updateDoc(
          doc(db, 'customers', editingCustomer.id),
          data
        )
        setMessage('Customer updated successfully.')
      } else {
        await addDoc(collection(db, 'customers'), {
          ...data,
          createdBy: user.uid,
          createdAt: serverTimestamp()
        })
        setMessage('Customer added successfully.')
      }

      resetCustomerForm()
    } catch (error) {
      console.error(error)
      setMessage('Customer save failed. Firestore Rules तपासा.')
    }
  }

  const editCustomer = (customer) => {
    setCustomerForm({
      fullName: customer.fullName || '',
      mobile: customer.mobile || '',
      email: customer.email || '',
      dob: customer.dob || '',
      address: customer.address || '',
      city: customer.city || '',
      notes: customer.notes || ''
    })

    setEditingCustomer(customer)
    setShowCustomerForm(true)
  }

  const removeCustomer = async (id) => {
    if (!window.confirm('हा Customer Delete करायचा आहे का?')) return

    try {
      await deleteDoc(doc(db, 'customers', id))
      setMessage('Customer deleted successfully.')
    } catch (error) {
      console.error(error)
      setMessage('Customer delete failed.')
    }
  }

  // POLICY FORM
  const handlePolicySubmit = async (e) => {
    e.preventDefault()

    try {
      await addDoc(collection(db, 'policies'), {
        ...policyForm,
        premium: Number(policyForm.premium),
        commission: Number(policyForm.commission),
        createdBy: user.uid,
        createdAt: serverTimestamp()
      })

      setPolicyForm({
        customerName: '',
        mobile: '',
        company: '',
        type: '',
        policyNumber: '',
        premium: '',
        commission: '',
        startDate: '',
        expiryDate: ''
      })

      setShowPolicyForm(false)
      setMessage('Policy added successfully.')
    } catch (error) {
      console.error(error)
      setMessage('Policy save failed. Firestore Rules तपासा.')
    }
  }

  const removePolicy = async (id) => {
    if (!window.confirm('ही Policy Delete करायची आहे का?')) return

    try {
      await deleteDoc(doc(db, 'policies', id))
      setMessage('Policy deleted successfully.')
    } catch (error) {
      console.error(error)
      setMessage('Policy delete failed.')
    }
  }

  const filteredCustomers = customers.filter((customer) => {
    const text = search.toLowerCase()

    return (
      (customer.fullName || '').toLowerCase().includes(text) ||
      (customer.mobile || '').includes(text) ||
      (customer.email || '').toLowerCase().includes(text)
    )
  })

  const money = (amount) =>
    '₹' + Number(amount || 0).toLocaleString('en-IN')

  // LOADING
  if (loading) {
    return <div className="login-page">Loading Sanvi Insurance...</div>
  }

  // LOGIN SCREEN
  if (!user) {
    return (
      <div className="login-page">
        <form className="login-card" onSubmit={handleLogin}>
          <ShieldCheck size={48} color="#123b68" />
          <h1>Sanvi Insurance</h1>
          <p>Consultancy Management System</p>

          <label>Email Address</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter email"
            required
          />

          <label>Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password"
            required
          />

          {loginError && <p className="error">{loginError}</p>}

          <button type="submit">Login</button>
        </form>
      </div>
    )
  }

  // MAIN APPLICATION
  return (
    <div className="app-shell">

      <aside className="sidebar">
        <div className="brand">
          <ShieldCheck size={28} />
          <div>
            <b>Sanvi Insurance</b>
            <small>Consultancy</small>
          </div>
        </div>

        <nav className="nav-menu">
          <button
            className={activeView === 'dashboard' ? 'active' : ''}
            onClick={() => setActiveView('dashboard')}
          >
            <LayoutDashboard size={18} /> Dashboard
          </button>

          <button
            className={activeView === 'customers' ? 'active' : ''}
            onClick={() => setActiveView('customers')}
          >
            <Users size={18} /> Customers
          </button>

          <button
            className={activeView === 'policies' ? 'active' : ''}
            onClick={() => setActiveView('policies')}
          >
            <FileText size={18} /> Policies
          </button>
        </nav>

        <div className="side-note">
          Signed in as <b>{role}</b>
        </div>

        <button className="logout" onClick={() => signOut(auth)}>
          <LogOut size={17} /> Logout
        </button>
      </aside>

      <main className="main">

        <header className="topbar">
          <div>
            <h1>
              {activeView === 'dashboard'
                ? 'Dashboard'
                : activeView === 'customers'
                ? 'Customers'
                : 'Policies'}
            </h1>
            
          </div>
        </header>
        {/* DASHBOARD WELCOME BANNER */}
{/* DASHBOARD WELCOME BANNER */}
{activeView === 'dashboard' && (
  <section className="dashboard-welcome-banner">
  </section>
)}

        {message && (
          <div className="notice">
            {message}
            <button onClick={() => setMessage('')}>
              <X size={16} />
            </button>
          </div>
        )}

        {/* DASHBOARD */}
        {activeView === 'dashboard' && (
          <>
            <section className="stats-grid">
              <div className="stat-card">
                <Users size={25} />
                <p>Total Customers</p>
                <h2>{customers.length}</h2>
              </div>

              <div className="stat-card">
                <FileText size={25} />
                <p>Total Policies</p>
                <h2>{policies.length}</h2>
              </div>

              <div className="stat-card">
                <IndianRupee size={25} />
                <p>Total Premium</p>
                <h2>{money(totalPremium)}</h2>
              </div>

              <div className="stat-card">
                <IndianRupee size={25} />
                <p>Total Commission</p>
                <h2>{money(totalCommission)}</h2>
              </div>
            </section>

            <section className="content-card">
              <div className="section-heading">
                <h2>Recent Policies</h2>
                <button onClick={() => setActiveView('policies')}>
                  View All
                </button>
              </div>

              {policies.length === 0 ? (
                <p className="customer-empty">No policies available.</p>
              ) : (
                policies.slice(0, 5).map((policy) => (
                  <div className="customer-card" key={policy.id}>
                    <h3>{policy.customerName || 'Customer'}</h3>
                    <p>
                      {policy.type} | {policy.policyNumber}
                    </p>
                    <p>Company: {policy.company}</p>
                    <p>Premium: {money(policy.premium)}</p>
                    <p>Expiry: {policy.expiryDate || '-'}</p>
                  </div>
                ))
              )}
            </section>
          </>
        )}

        {/* CUSTOMERS */}
        {activeView === 'customers' && (
          <>
            <div className="customer-actions">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search customer name or mobile..."
              />

              <button onClick={() => {
                resetCustomerForm()
                setShowCustomerForm(true)
              }}>
                <Plus size={18} /> Add Customer
              </button>
            </div>

            {showCustomerForm && (
              <form className="customer-form" onSubmit={handleCustomerSubmit}>
                <h2>
                  {editingCustomer ? 'Edit Customer' : 'New Customer'}
                </h2>

                <div className="customer-grid">
                  <label>
                    Full Name *
                    <input
                      value={customerForm.fullName}
                      onChange={(e) => setCustomerForm({
                        ...customerForm,
                        fullName: e.target.value
                      })}
                      required
                    />
                  </label>

                  <label>
                    Mobile Number *
                    <input
                      value={customerForm.mobile}
                      onChange={(e) => setCustomerForm({
                        ...customerForm,
                        mobile: e.target.value
                      })}
                      required
                    />
                  </label>

                  <label>
                    Email
                    <input
                      type="email"
                      value={customerForm.email}
                      onChange={(e) => setCustomerForm({
                        ...customerForm,
                        email: e.target.value
                      })}
                    />
                  </label>

                  <label>
                    Date of Birth
                    <input
                      type="date"
                      value={customerForm.dob}
                      onChange={(e) => setCustomerForm({
                        ...customerForm,
                        dob: e.target.value
                      })}
                    />
                  </label>

                  <label>
                    City
                    <input
                      value={customerForm.city}
                      onChange={(e) => setCustomerForm({
                        ...customerForm,
                        city: e.target.value
                      })}
                    />
                  </label>

                  <label>
                    Address
                    <input
                      value={customerForm.address}
                      onChange={(e) => setCustomerForm({
                        ...customerForm,
                        address: e.target.value
                      })}
                    />
                  </label>
                </div>

                <label>
                  Notes
                  <textarea
                    value={customerForm.notes}
                    onChange={(e) => setCustomerForm({
                      ...customerForm,
                      notes: e.target.value
                    })}
                  />
                </label>

                <div className="customer-actions">
                  <button type="submit">
                    {editingCustomer ? 'Update Customer' : 'Save Customer'}
                  </button>

                  <button type="button" onClick={resetCustomerForm}>
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {filteredCustomers.length === 0 ? (
              <div className="customer-empty">
                No customers found.
              </div>
            ) : (
              filteredCustomers.map((customer) => (
                <div className="customer-card" key={customer.id}>
                  <h3>{customer.fullName}</h3>
                  <p>Mobile: {customer.mobile}</p>
                  <p>Email: {customer.email || '-'}</p>
                  <p>City: {customer.city || '-'}</p>

                  <div className="customer-actions">
                    <button onClick={() => editCustomer(customer)}>
                      <Pencil size={16} /> Edit
                    </button>

                    <button onClick={() => removeCustomer(customer.id)}>
                      <Trash2 size={16} /> Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </>
        )}

        {/* POLICIES */}
        {activeView === 'policies' && (
          <>
            <div className="customer-actions">
              <h2>Policy Management</h2>

              <button onClick={() => setShowPolicyForm(!showPolicyForm)}>
                <Plus size={18} /> Add Policy
              </button>
            </div>

            {showPolicyForm && (
              <form className="customer-form" onSubmit={handlePolicySubmit}>
                <h2>New Insurance Policy</h2>

                <div className="customer-grid">
                  {[
                    ['customerName', 'Customer Name'],
                    ['mobile', 'Mobile Number'],
                    ['company', 'Insurance Company'],
                    ['type', 'Policy Type'],
                    ['policyNumber', 'Policy Number'],
                    ['premium', 'Premium'],
                    ['commission', 'Commission']
                  ].map(([field, label]) => (
                    <label key={field}>
                      {label}
                      <input
                        value={policyForm[field]}
                        onChange={(e) => setPolicyForm({
                          ...policyForm,
                          [field]: e.target.value
                        })}
                        required={['customerName', 'mobile', 'policyNumber'].includes(field)}
                        type={['premium', 'commission'].includes(field) ? 'number' : 'text'}
                      />
                    </label>
                  ))}

                  <label>
                    Start Date
                    <input
                      type="date"
                      value={policyForm.startDate}
                      onChange={(e) => setPolicyForm({
                        ...policyForm,
                        startDate: e.target.value
                      })}
                    />
                  </label>

                  <label>
                    Expiry Date
                    <input
                      type="date"
                      value={policyForm.expiryDate}
                      onChange={(e) => setPolicyForm({
                        ...policyForm,
                        expiryDate: e.target.value
                      })}
                    />
                  </label>
                </div>

                <div className="customer-actions">
                  <button type="submit">Save Policy</button>
                  <button type="button" onClick={() => setShowPolicyForm(false)}>
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {policies.length === 0 ? (
              <div className="customer-empty">No policies available.</div>
            ) : (
              policies.map((policy) => (
                <div className="customer-card" key={policy.id}>
                  <h3>{policy.customerName || 'Customer'}</h3>
                  <p>Mobile: {policy.mobile}</p>
                  <p>Policy: {policy.type} - {policy.policyNumber}</p>
                  <p>Company: {policy.company}</p>
                  <p>Premium: {money(policy.premium)}</p>
                  <p>Commission: {money(policy.commission)}</p>
                  <p>Expiry: {policy.expiryDate || '-'}</p>

                  <button onClick={() => removePolicy(policy.id)}>
                    <Trash2 size={16} /> Delete Policy
                  </button>
                </div>
              ))
            )}
          </>
        )}

      </main>
    </div>
  )
}
