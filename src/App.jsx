
import { useEffect, useMemo, useState } from 'react'

import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail
} from 'firebase/auth'

import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  updateDoc,
  setDoc,
  where
} from 'firebase/firestore'

import { auth, db } from './firebase'
import * as XLSX from 'xlsx'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import {
  ResponsiveContainer,
  Area,
  AreaChart,
  LabelList,
  Label,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts'
import {
  ShieldCheck,
  ShieldPlus,
  LayoutDashboard,
  Users,
  UserPlus,
  FileText,
  CreditCard,
  LogOut,
  Plus,
  Search,
  Pencil,
  Trash2,
  ArrowLeft,
  IndianRupee,
  Handshake,
  CheckCircle,
  AlertTriangle,
  Database,
  Settings,
  Zap,
  BarChart3,
Bell,
CalendarDays,
ArrowRight,
UserRound,
ChevronDown,
Award,
Trophy,
Home,
} from 'lucide-react'

const emptyCustomer = {
  name: '',
  mobile: '',
  email: '',
  address: ''
}

const emptyPolicy = {
  customerName: '',
  policyNumber: '',
  company: '',
  type: '',
  premium: '',
  commission: '',
  startDate: '',
  endDate: ''
}

const emptyEmployee = {
  name: '',
  mobile: '',
  email: '',
  password: ''
}

export default function App() {
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);

const [editEmployeeForm, setEditEmployeeForm] = useState({
  name: '',
  mobile: ''
});
  const [profileData, setProfileData] = useState({});
 const [companyData, setCompanyData] = useState({
  name: 'Sanvi Insurance Consultancy',
  mobile: '',
  email: '',
  address: ''
});

useEffect(() => {
  const loadCompanySettings = async () => {
    try {
      const companyDoc = await getDoc(doc(db, 'settings', 'company'));

      if (companyDoc.exists()) {
        const data = companyDoc.data();

        setCompanyData(prev => ({
          ...prev,
          ...data
        }));
      }
    } catch (err) {
      console.error('Company Settings Error:', err);
    }
  };

  loadCompanySettings();
}, []);

const [isEditingCompany, setIsEditingCompany] = useState(false);
const [receiptFooter, setReceiptFooter] = useState(
  'Thank you for your business!'
);

useEffect(() => {
  const loadReceiptSettings = async () => {
    try {
      const receiptDoc = await getDoc(doc(db, 'settings', 'company'));

      if (receiptDoc.exists()) {
        setReceiptFooter(
          receiptDoc.data().receiptFooter ||
          'Thank you for your business!'
        );
      }
    } catch (err) {
      console.error('Receipt Settings Error:', err);
    }
  };

  loadReceiptSettings();
}, []);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editedProfileName, setEditedProfileName] = useState('');
  const [user, setUser] = useState(null)
  const downloadExcelReport = () => {
    const data = reportPolicies.map(policy => ({
      Customer: policy.customerName,
      PolicyNumber: policy.policyNumber,
      Company: policy.company,
      Premium: Number(policy.premium || 0),
      Commission: Number(policy.commission || 0),
      StartDate: policy.startDate || ''
    }))

    const worksheet = XLSX.utils.json_to_sheet(data)
    const workbook = XLSX.utils.book_new()

    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      'Premium Report'
    )

    XLSX.writeFile(workbook, 'Sanvi_Premium_Report.xlsx')
  }
  const downloadPDFReport = async () => {
  const pdf = new jsPDF()

  // Premium Background
  pdf.setFillColor(242, 247, 255)
  pdf.rect(0, 0, 210, 297, 'F')

  // Premium Border
  pdf.setDrawColor(20, 65, 120)
  pdf.setLineWidth(1.2)
  pdf.rect(7, 7, 196, 283)

  pdf.setDrawColor(180, 200, 225)
  pdf.setLineWidth(0.4)
  pdf.rect(10, 10, 190, 277)

  // Load Logo
  const logo = new Image()
  alert('Logo Loading Started')

  const logoLoaded = new Promise(resolve => {
    logo.onload = resolve
    logo.onerror = resolve
  })

  logo.src = '/sanvi-branding.webp'
  await logoLoaded

  if (logo.complete && logo.naturalWidth > 0) {
    const canvas = document.createElement('canvas')
    canvas.width = logo.naturalWidth
    canvas.height = logo.naturalHeight

    const ctx = canvas.getContext('2d')
    ctx.drawImage(logo, 0, 0)

    pdf.addImage(
      canvas.toDataURL('image/png'),
      'PNG',
      12,
      10,
      40,
      32
    )
  }

  
  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(17)
  pdf.setTextColor(15, 45, 85)

  pdf.text(
    'SANVI INSURANCE CONSULTANCY',
    130,
    25,
    { align: 'center' }
  )

  pdf.setFontSize(14)
  pdf.text(
    'PREMIUM & COMMISSION REPORT',
    105,
    55,
    { align: 'center' }
  )

  // Report Table
  autoTable(pdf, {
    startY: 68,
    margin: {
      left: 15,
      right: 15,
      bottom: 25
    },

    head: [[
      'Customer',
      'Policy No',
      'Company',
      'Premium',
      'Commission'
    ]],

    body: reportPolicies.map(policy => [
      policy.customerName || '',
      policy.policyNumber || '',
      policy.company || '',
      'Rs. ' + Number(policy.premium || 0).toLocaleString('en-IN'),
      'Rs. ' + Number(policy.commission || 0).toLocaleString('en-IN')
    ]),

    theme: 'grid',

    styles: {
      fontSize: 8,
      cellPadding: 4,
      textColor: [35, 45, 60],
      lineColor: [190, 210, 235],
      lineWidth: 0.2
    },

    headStyles: {
      fillColor: [20, 65, 120],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      halign: 'center'
    },

    alternateRowStyles: {
      fillColor: [230, 240, 252]
    },

    columnStyles: {
      3: { halign: 'right' },
      4: { halign: 'right' }
    },

    didDrawPage: function () {
      const pageHeight = pdf.internal.pageSize.height

      pdf.setDrawColor(20, 65, 120)
      pdf.line(15, pageHeight - 18, 195, pageHeight - 18)

      pdf.setFontSize(8)
      pdf.setTextColor(60, 75, 95)

      pdf.text(
        'Sanvi Insurance Consultancy | Premium Report',
        105,
        pageHeight - 11,
        { align: 'center' }
      )
    }
  })

  pdf.save('Sanvi_Premium_Report.pdf')
}
// EMPLOYEE WISE EXCEL EXPORT
const handleEmployeeExcelExport = (emp) => {
  const empPolicies = policies.filter(
    policy => policy.assignedTo === emp.uid
  )

  const excelData = empPolicies.map((policy, index) => ({
    'Sr No': index + 1,
    'Employee Name': emp.name,
    'Customer Name': policy.customerName || '',
    'Policy Number': policy.policyNumber || '',
    'Company': policy.company || '',
    'Start Date': policy.startDate || '',
    'Premium': Number(policy.premium || 0),
    'Commission': Number(policy.commission || 0)
  }))

  const worksheet = XLSX.utils.json_to_sheet(excelData)
  const workbook = XLSX.utils.book_new()

  XLSX.utils.book_append_sheet(workbook, worksheet, 'Employee Report')

  XLSX.writeFile(
    workbook,
    `${emp.name}_Insurance_Report.xlsx`
  )
}
// INDIVIDUAL EMPLOYEE PDF EXPORT
const handleEmployeePDFExport = (emp) => {
  const pdf = new jsPDF()

  const empPolicies = policies.filter(
    policy => policy.assignedTo === emp.uid
  )

  pdf.setFillColor(242, 247, 255)
  pdf.rect(0, 0, 210, 297, 'F')

  pdf.setDrawColor(20, 65, 120)
  pdf.rect(7, 7, 196, 283)

  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(17)
  pdf.setTextColor(15, 45, 85)
  pdf.text('SANVI INSURANCE CONSULTANCY', 105, 22, {
    align: 'center'
  })

  pdf.setFontSize(14)
  pdf.text('EMPLOYEE PERFORMANCE REPORT', 105, 34, {
    align: 'center'
  })

  pdf.setFontSize(11)
  pdf.text(`Employee Name: ${emp.name}`, 15, 48)

  pdf.setFont('helvetica', 'normal')
  pdf.setFontSize(10)

  pdf.text(`Total Customers: ${emp.customers}`, 15, 60)
  pdf.text(`Total Policies: ${emp.policies}`, 15, 68)
  pdf.text(`Total Premium: Rs. ${Number(emp.premium || 0).toLocaleString('en-IN')}`, 15, 76)
  pdf.text(`Total Commission: Rs. ${Number(emp.commission || 0).toLocaleString('en-IN')}`, 15, 84)

  pdf.text(`Monthly Target: Rs. ${Number(emp.monthlyTarget || 0).toLocaleString('en-IN')}`, 110, 60)
  pdf.text(`Monthly Achieved: Rs. ${Number(emp.monthlyPremium || 0).toLocaleString('en-IN')}`, 110, 68)
  pdf.text(`Achievement: ${Number(emp.achievement || 0).toFixed(1)}%`, 110, 76)
  pdf.text(`Remaining: Rs. ${Number(emp.remainingTarget || 0).toLocaleString('en-IN')}`, 110, 84)

  autoTable(pdf, {
    startY: 95,
    head: [[
      'Customer',
      'Policy No',
      'Company',
      'Premium',
      'Commission'
    ]],
    body: empPolicies.map(policy => [
      policy.customerName || '',
      policy.policyNumber || '',
      policy.company || '',
      'Rs. ' + Number(policy.premium || 0).toLocaleString('en-IN'),
      'Rs. ' + Number(policy.commission || 0).toLocaleString('en-IN')
    ]),
    theme: 'grid',
    styles: { fontSize: 8, cellPadding: 3 },
    headStyles: {
      fillColor: [20, 65, 120],
      textColor: [255, 255, 255]
    }
  })

  const fileName = String(emp.name || 'Employee').replace(/[^a-z0-9]/gi, '_')
  pdf.save(`${fileName}_Performance_Report.pdf`)
}
// COMMON ALL EMPLOYEES EXCEL EXPORT
// COMMON ALL EMPLOYEES PDF EXPORT
const handleAllEmployeesPDFExport = () => {
  const pdf = new jsPDF()

  pdf.setFillColor(242, 247, 255)
  pdf.rect(0, 0, 210, 297, 'F')

  pdf.setDrawColor(20, 65, 120)
  pdf.rect(7, 7, 196, 283)

  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(17)
  pdf.setTextColor(15, 45, 85)
  pdf.text('SANVI INSURANCE CONSULTANCY', 105, 22, {
    align: 'center'
  })

  pdf.setFontSize(14)
  pdf.text('ALL EMPLOYEES REPORT', 105, 34, {
    align: 'center'
  })

  autoTable(pdf, {
    startY: 45,
    head: [[
      'Employee',
      'Customers',
      'Policies',
      'Premium',
      'Commission'
    ]],
    body: employeeReportRows.map(emp => [
      emp.name || '',
      emp.customers || 0,
      emp.policies || 0,
      'Rs. ' + Number(emp.premium || 0).toLocaleString('en-IN'),
      'Rs. ' + Number(emp.commission || 0).toLocaleString('en-IN')
    ]),
    theme: 'grid',
    styles: {
      fontSize: 8,
      cellPadding: 3
    },
    headStyles: {
      fillColor: [20, 65, 120],
      textColor: [255, 255, 255]
    }
  })

  autoTable(pdf, {
    startY: pdf.lastAutoTable.finalY + 12,
    head: [[
      'Employee',
      'Target',
      'Achieved',
      'Achievement'
    ]],
    body: employeeReportRows.map(emp => [
      emp.name || '',
      'Rs. ' + Number(emp.monthlyTarget || 0).toLocaleString('en-IN'),
      'Rs. ' + Number(emp.monthlyPremium || 0).toLocaleString('en-IN'),
      Number(emp.achievement || 0).toFixed(1) + '%'
    ]),
    theme: 'grid',
    styles: {
      fontSize: 8,
      cellPadding: 3
    },
    headStyles: {
      fillColor: [20, 65, 120],
      textColor: [255, 255, 255]
    }
  })

  pdf.save('Sanvi_All_Employees_Report.pdf')
}
const handleAllEmployeesExcelExport = () => {
  const summaryData = employeeReportRows.map(emp => ({
    'Employee Name': emp.name,
    'Total Customers': emp.customers,
    'Total Policies': emp.policies,
    'Total Premium': emp.premium,
    'Total Commission': emp.commission,
    'Monthly Target': emp.monthlyTarget,
    'Monthly Achieved': emp.monthlyPremium,
    'Achievement (%)': Number(emp.achievement || 0).toFixed(1),
    'Remaining Target': emp.remainingTarget
  }))

  const policyData = policies.map((policy, index) => {
    const employee = employees.find(
      emp => emp.uid === policy.assignedTo
    )

    return {
      'Sr No': index + 1,
      'Employee Name': employee?.name || 'Unassigned',
      'Customer Name': policy.customerName || '',
      'Policy Number': policy.policyNumber || '',
      'Company': policy.company || '',
      'Start Date': policy.startDate || '',
      'Premium': Number(policy.premium || 0),
      'Commission': Number(policy.commission || 0)
    }
  })

  const workbook = XLSX.utils.book_new()

  const summarySheet = XLSX.utils.json_to_sheet(summaryData)
  const policySheet = XLSX.utils.json_to_sheet(policyData)

  XLSX.utils.book_append_sheet(workbook, summarySheet, 'Employee Summary')
  XLSX.utils.book_append_sheet(workbook, policySheet, 'All Policies')

  XLSX.writeFile(workbook, 'Sanvi_All_Employees_Report.xlsx')
}
  const [role, setRole] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [backupMessage, setBackupMessage] = useState('')
  const [backupFiles, setBackupFiles] = useState([])
  const [restoreMessage, setRestoreMessage] = useState('')
  const [selectedBackup, setSelectedBackup] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [activeView, setActiveView] = useState('dashboard')

  const [customers, setCustomers] = useState([])
const [policies, setPolicies] = useState([])
const [payments, setPayments] = useState([])
const [paymentSearch, setPaymentSearch] = useState('')
const [paymentDateFilter, setPaymentDateFilter] = useState('')
const [employees, setEmployees] = useState([])
const [targetInputs, setTargetInputs] = useState({})

const [customerForm, setCustomerForm] = useState(emptyCustomer)
const [policyForm, setPolicyForm] = useState(emptyPolicy)
const [employeeForm, setEmployeeForm] = useState(emptyEmployee)

const [editingCustomer, setEditingCustomer] = useState(null)
const [selectedCustomer, setSelectedCustomer] = useState(null)

const [paymentForm, setPaymentForm] = useState({
  amount: '',
  paymentDate: '',
  paymentMode: 'Cash',
  notes: ''
})

const [lastPaymentReceipt, setLastPaymentReceipt] = useState(null)

const [showCustomerForm, setShowCustomerForm] = useState(false)
const [showPaymentForm, setShowPaymentForm] = useState(true)
const [showPolicyForm, setShowPolicyForm] = useState(false)
const [editingPolicyId, setEditingPolicyId] = useState(null)
const [showEmployeeForm, setShowEmployeeForm] = useState(false)

const [searchText, setSearchText] = useState('')

  // Authentication
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async currentUser => {
      setUser(currentUser)
      setError('')

      if (!currentUser) {
        setRole('')
        setLoading(false)
        return
      }

      try {
        
        const userDoc = await getDoc(
          doc(db, 'users', currentUser.uid)
        )

        if (!userDoc.exists()) {
          await signOut(auth)
          setError('User profile not found')
          setLoading(false)
          return
        }

        const userData = userDoc.data()
        setProfileData({
  ...userData,
  name: userData.name || (
  userData.role === 'owner'
    ? 'VISHAL PATIL'
    : currentUser.displayName || currentUser.email?.split('@')[0] || 'User'
),
  email: currentUser.email || ''
})

        if (userData.active === false) {
          await signOut(auth)
          setError('Your account is inactive. Contact Owner.')
          setLoading(false)
          return
        }

        setRole(userData.role || '')
      } catch (err) {
        setError(err.message)
        await signOut(auth)
      }

      setLoading(false)
    })

    return unsubscribe
  }, [])

  // Login
  const handleLogin = async e => {
    e.preventDefault()

    try {
      setLoading(true)
      setError('')

      await signInWithEmailAndPassword(auth, email, password)

    } catch (err) {
      setError('Login failed: ' + err.message)
      setLoading(false)
    }
  }
  // Forgot Password
  const handleForgotPassword = async () => {
    if (!email) {
      alert('Please enter your email address first.')
      return
    }

    try {
      await sendPasswordResetEmail(auth, email)
      alert('Password reset link sent to your email.')
    } catch (err) {
      alert('Error: ' + err.message)
    }
  }
  // Logout
  const handleLogout = async () => {
    await signOut(auth)
    setRole('')
    setCustomers([])
    setPolicies([])
    setEmployees([])
    setActiveView('dashboard')
  }

  // Load Customers
useEffect(() => {
  if (!user || !role) {
    setCustomers([])
    return
  }

  const customersRef = collection(db, 'customers')

  const customersQuery =
    role === 'owner'
      ? customersRef
      : query(
          customersRef,
          where('assignedTo', '==', user.uid)
        )

  return onSnapshot(
    customersQuery,
    snap => {
      const customerData = snap.docs.map(d => ({
        id: d.id,
        ...d.data()
      }))

      console.log('CUSTOMERS FROM FIREBASE:', customerData)

      setCustomers(customerData)
    },
    err => setError('Customers Error: ' + err.message)
  )
}, [user, role])

  // Load Policies
  useEffect(() => {
    if (!user || !role) {
      setPolicies([])
      return
    }

    const policiesRef = collection(db, 'policies')

    const policiesQuery =
      role === 'owner'
        ? policiesRef
        : query(
          policiesRef,
          where('assignedTo', '==', user.uid)
        )

    return onSnapshot(
      policiesQuery,
      snap => {
        setPolicies(
          snap.docs.map(d => ({
            id: d.id,
            ...d.data()
          }))
        )
      },
      err => setError('Policies Error: ' + err.message)
    )
  }, [user, role])
  // Load Payments
  useEffect(() => {
    if (!user || !role) {
      setPayments([])
      return
    }

    const paymentsRef = collection(db, 'payments')

    const paymentsQuery =
      role === 'owner'
        ? paymentsRef
        : query(
          paymentsRef,
          where('assignedTo', '==', user.uid)
        )

    return onSnapshot(
      paymentsQuery,
      snap => {
        setPayments(
          snap.docs.map(d => ({
            id: d.id,
            ...d.data()
          }))
        )
      },
      err => setError('Payments Error: ' + err.message)
    )
  }, [user, role])
  // Load Employees - Owner only
  useEffect(() => {
    if (!user || role !== 'owner') {
      setEmployees([])
      return
    }

    const loadEmployees = async () => {
      try {
        const token = await auth.currentUser.getIdToken()
console.log('EMPLOYEE TOKEN:', token ? 'TOKEN FOUND' : 'TOKEN MISSING')
        const response = await fetch(
          'https://sanvi-insurance-consultancy.onrender.com/api/employees',
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.error || 'Employee loading failed')
        }

        setEmployees(data.employees || [])
      } catch (err) {
        setError('Employee Error: ' + err.message)
      }
    }

    loadEmployees()
  }, [user, role])

  // Save Customer
  const saveCustomer = async e => {
    e.preventDefault()

    if (!user) return

    try {
      setSaving(true)
      setError('')

      if (editingCustomer) {
        await updateDoc(
          doc(db, 'customers', editingCustomer.id),
          {
            ...customerForm,
            updatedAt: serverTimestamp()
          }
        )
      } else {
        await addDoc(collection(db, 'customers'), {
          ...customerForm,
          createdAt: serverTimestamp(),
          createdBy: user.uid,
          assignedTo: user.uid
        })
      }

      setCustomerForm(emptyCustomer)
      setEditingCustomer(null)
      setShowCustomerForm(false)

      alert('Customer saved successfully!')
    } catch (err) {
      setError(err.message)
      alert(err.message)
    } finally {
      setSaving(false)
    }
  }

  // Edit Customer
  const editCustomer = customer => {
    setEditingCustomer(customer)

    setCustomerForm({
      name: customer.name || '',
      mobile: customer.mobile || '',
      email: customer.email || '',
      address: customer.address || ''
    })

    setShowCustomerForm(true)
  }

  // Delete Customer - Owner only
  const removeCustomer = async id => {
    if (role !== 'owner') return

    if (!window.confirm('Delete this customer?')) return

    try {
      await deleteDoc(doc(db, 'customers', id))
      alert('Customer deleted successfully')
    } catch (err) {
      alert(err.message)
    }
  }
 // Save Customer Payment
const savePayment = async e => {
  e.preventDefault()

  if (!user || !selectedCustomer) return

  if (Number(paymentForm.amount) <= 0) {
    alert('Please enter a valid payment amount.')
    return
  }

  try {
    setSaving(true)

    const paymentRef = doc(collection(db, 'payments'))
    const counterRef = doc(db, 'settings', 'receiptCounter')

    const receiptNumber = await runTransaction(db, async transaction => {
      const counterSnap = await transaction.get(counterRef)

      const nextNumber =
        (counterSnap.exists()
          ? Number(counterSnap.data().lastNumber || 0)
          : 0) + 1

      transaction.set(
        counterRef,
        { lastNumber: nextNumber },
        { merge: true }
      )

      transaction.set(paymentRef, {
        customerId: selectedCustomer.id,
        customerName: selectedCustomer.name,
        amount: Number(paymentForm.amount),
        paymentDate: paymentForm.paymentDate,
        paymentMode: paymentForm.paymentMode,
        notes: paymentForm.notes,
        receiptNumber: nextNumber,
        createdAt: serverTimestamp(),
        createdBy: user.uid,
        assignedTo: selectedCustomer.assignedTo || user.uid
      })

      return nextNumber
    })

    setLastPaymentReceipt({
      receiptId: paymentRef.id,
      receiptNumber,
      customerName: selectedCustomer.name,
      mobile: selectedCustomer.mobile || '',
      amount: Number(paymentForm.amount),
      paymentDate: paymentForm.paymentDate,
      paymentMode: paymentForm.paymentMode,
      notes: paymentForm.notes
    })

    setPaymentForm({
      amount: '',
      paymentDate: '',
      paymentMode: 'Cash',
      notes: ''
    })

    alert('Payment saved successfully!')
  } catch (err) {
    alert('Payment Error: ' + err.message)
  } finally {
    setSaving(false)
  }
}

  
// Download Payment Receipt PDF
const handleDownloadReceipt = async (payment = lastPaymentReceipt) => {
  if (!payment) return
  

  const pdf = new jsPDF()

  // Load Logo
  const logo = new Image()

  const logoLoaded = new Promise(resolve => {
    logo.onload = resolve
    logo.onerror = resolve
  })

  logo.src = '/sanvi-branding.webp'
  await logoLoaded

  if (logo.complete && logo.naturalWidth > 0) {
    const canvas = document.createElement('canvas')
    canvas.width = logo.naturalWidth
    canvas.height = logo.naturalHeight

    const ctx = canvas.getContext('2d')
    ctx.drawImage(logo, 0, 0)

    pdf.addImage(
      canvas.toDataURL('image/png'),
      'PNG',
      12,
      8,
      40,
      32
    )
  }

   pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(18)
  pdf.setTextColor(15, 45, 85)

  pdf.text(
    companyData.name || 'SANVI INSURANCE CONSULTANCY',
    110,
    25,
    { align: 'center' }
  )
  // Company Details - Separate Lines
  pdf.setFont('helvetica', 'normal')
  pdf.setFontSize(8)
  pdf.setTextColor(70, 80, 95)

  pdf.text(`Mobile: ${companyData.mobile || '-'}`, 105, 34, { align: 'center' })

pdf.text(`Email: ${companyData.email || '-'}`, 105, 39, { align: 'center' })

pdf.text(`Address: ${companyData.address || '-'}`, 105, 44, { align: 'center' })



  // PAYMENT RECEIPT - Blue Box
  pdf.setFillColor(15, 55, 105)
  pdf.roundedRect(50, 48, 110, 14, 3, 3, 'F')

  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(13)
  pdf.setTextColor(255, 255, 255)

  pdf.text('PAYMENT RECEIPT', 105, 57, {
    align: 'center'
  })
  

  pdf.setFont('helvetica', 'normal')
  pdf.setTextColor(0, 0, 0)
  pdf.setFontSize(11)

  // Customer Details
  pdf.setFillColor(255, 255, 255)
  pdf.roundedRect(15, 80, 180, 85, 4, 4, 'F')

  pdf.setDrawColor(190, 210, 235)
  pdf.roundedRect(15, 80, 180, 85, 4, 4, 'S')
  // Receipt Number
  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(10)
  pdf.setTextColor(15, 55, 105)

  pdf.text(
    `RECEIPT NO: SIC-${String(payment.receiptNumber || 0).padStart(3, '0')}`,
    22,
    86
  )
  pdf.setFont('helvetica', 'bold')
  pdf.setTextColor(15, 55, 105)
  pdf.text('CUSTOMER DETAILS', 22, 92)

  pdf.setFont('helvetica', 'normal')
  pdf.setTextColor(35, 45, 60)

  pdf.text(`Customer: ${payment.customerName || '-'}`, 22, 102)
  pdf.text(`Mobile: ${payment.mobile || '-'}`, 22, 119)
  pdf.text(`Amount: Rs. ${payment.amount || 0}`, 22, 132)
  pdf.text(`Payment Date: ${payment.paymentDate || '-'}`, 22, 145)
  pdf.text(`Payment Mode: ${payment.paymentMode || '-'}`, 22, 158)

  // Thank You Section
  pdf.setFillColor(220, 235, 255)
  pdf.roundedRect(20, 175, 170, 18, 3, 3, 'F')

  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(12)
  pdf.setTextColor(15, 55, 105)

  pdf.setFontSize(10)

const footerLines = pdf.splitTextToSize(
  receiptFooter || 'Thank you for your business!',
  155
)

pdf.text(footerLines, 105, 184, {
  align: 'center'
})

  // Signature
  pdf.setDrawColor(15, 55, 105)
  pdf.setLineWidth(0.6)
  pdf.line(135, 220, 190, 220)

  pdf.setFont('helvetica', 'normal')
  pdf.setFontSize(10)
  pdf.setTextColor(40, 50, 65)

  pdf.text('Authorized Signature', 162, 227, {
    align: 'center'
  })

  pdf.setFontSize(9)
  pdf.text('Sanvi Insurance Consultancy', 162, 233, {
    align: 'center'
  })

  pdf.save(
    `Receipt_SIC-${String(payment.receiptNumber || 0).padStart(3, '0')}.pdf`
  )
}

// EDIT POLICY
const editPolicy = policy => {
  setEditingPolicyId(policy.id)
  setPolicyForm({
    customerName: policy.customerName || '',
    policyNumber: policy.policyNumber || '',
    company: policy.company || '',
    type: policy.type || '',
    premium: policy.premium || '',
    commission: policy.commission || '',
    startDate: policy.startDate || '',
    endDate: policy.endDate || ''
  })

  setShowPolicyForm(true)
}
  // Save Policy
  const savePolicy = async e => {
    e.preventDefault()

    if (!user) return

    try {
      setSaving(true)

      if (editingPolicyId) {
  await updateDoc(doc(db, 'policies', editingPolicyId), {
    ...policyForm,
    premium: Number(policyForm.premium || 0),
    commission: Number(policyForm.commission || 0)
  })
} else {
  await addDoc(collection(db, 'policies'), {
    ...policyForm,
    premium: Number(policyForm.premium || 0),
    commission: Number(policyForm.commission || 0),
    createdAt: serverTimestamp(),
    createdBy: user.uid,
    assignedTo: user.uid
  })
}

      setPolicyForm(emptyPolicy)
      setEditingPolicyId(null)
      setShowPolicyForm(false)

      alert('Policy saved successfully!')
    } catch (err) {
      alert(err.message)
    } finally {
      setSaving(false)
    }
  }

  // Delete Policy - Owner only
  const removePolicy = async id => {
    if (role !== 'owner') return

    if (!window.confirm('Delete this policy?')) return

    try {
      await deleteDoc(doc(db, 'policies', id))
      alert('Policy deleted successfully')
    } catch (err) {
      alert(err.message)
    }
  }

  // Add Employee
  const handleAddEmployee = async e => {
    e.preventDefault()

    if (employees.length >= 10) {
      alert('Maximum 10 employees allowed')
      return
    }

    const missingFields = []

if (!employeeForm.name?.trim()) {
  missingFields.push('Employee Name')
}

if (!employeeForm.email?.trim()) {
  missingFields.push('Email Address')
}

if (!employeeForm.mobile?.trim()) {
  missingFields.push('Mobile Number')
}

if (!employeeForm.password) {
  missingFields.push('Password')
}

if (missingFields.length > 0) {
  alert('Please fill: ' + missingFields.join(', '))
  return
}

    try {
      setSaving(true)

      const currentUser = auth.currentUser

      if (!currentUser) {
        throw new Error('Please login again')
      }

      const token = await currentUser.getIdToken()

      const response = await fetch(
        'https://sanvi-insurance-consultancy.onrender.com/api/employees',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(employeeForm)
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Employee creation failed')
      }

      setEmployeeForm(emptyEmployee)
      setShowEmployeeForm(false)

      const refreshResponse = await fetch(
        'https://sanvi-insurance-consultancy.onrender.com/api/employees',
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const refreshData = await refreshResponse.json()

      if (refreshResponse.ok) {
        setEmployees(refreshData.employees || [])
      }

      alert('Employee created successfully!')
    } catch (err) {
      alert(err.message)
    } finally {
      setSaving(false)
    }
  }

  // Activate / Deactivate Employee
  // Activate / Deactivate Employee
const handleEmployeeStatus = async emp => {
  
  try {
    const currentUser = auth.currentUser

    if (!currentUser) {
      throw new Error('Please login again')
    }

    const token = await currentUser.getIdToken()
    const newStatus = !emp.active

    const response = await fetch(
      `https://sanvi-insurance-consultancy.onrender.com/api/employees/${emp.uid}/status`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ active: newStatus })
      }
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || 'Status update failed')
    }

    setEmployees(prev =>
      prev.map(item =>
        item.uid === emp.uid
          ? { ...item, active: newStatus }
          : item
      )
    )

    alert(data.message)

  } catch (err) {
    alert(err.message)
  }
}
  const handleUpdateEmployeeTarget = async emp => {
  try {
    const monthlyTarget = Number(
      targetInputs[emp.uid] ?? emp.monthlyTarget ?? 100000
    )

    if (!Number.isFinite(monthlyTarget) || monthlyTarget <= 0) {
      alert('Please enter a valid monthly target')
      return
    }

    const currentUser = auth.currentUser
    if (!currentUser) throw new Error('Please login again')

    const token = await currentUser.getIdToken()

    const response = await fetch(
      `https://sanvi-insurance-consultancy.onrender.com/api/employees/${emp.uid}/target`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ monthlyTarget })
      }
    )

    const data = await response.json()
    if (!response.ok) throw new Error(data.error || 'Target update failed')

    setEmployees(prev =>
      prev.map(item =>
        item.uid === emp.uid ? { ...item, monthlyTarget } : item
      )
    )

    alert('Employee target updated successfully!')
  } catch (err) {
    alert(err.message)
  }
}
// CHANGE / RESET EMPLOYEE PASSWORD
const handleEmployeePassword = async (emp, mode) => {
  try {
    let newPassword = ''

    if (mode === 'change') {
      newPassword = prompt(`Enter new password for ${emp.name}`)

      if (newPassword === null) return
    } else {
      newPassword = 'Sanvi@' + Math.random().toString(36).slice(-8)
    }

    if (newPassword.length < 6) {
      alert('Password must be at least 6 characters')
      return
    }

    const currentUser = auth.currentUser
    if (!currentUser) throw new Error('Please login again')

    const token = await currentUser.getIdToken()

    const response = await fetch(
      `https://sanvi-insurance-consultancy.onrender.com/api/employees/${emp.uid}/password`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ newPassword })
      }
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || 'Password update failed')
    }

    if (mode === 'reset') {
      alert(`Password Reset Successful!\nNew Password: ${newPassword}`)
    } else {
      alert('Employee password changed successfully!')
    }

  } catch (err) {
    alert(err.message)
  }
}
// EDIT EMPLOYEE DETAILS
const handleEditEmployee = emp => {
  setEditingEmployee(emp.uid);

  setEditEmployeeForm({
    name: emp.name || '',
    mobile: emp.mobile || ''
  });
};

    // SAVE EDITED EMPLOYEE DETAILS
const handleSaveEmployeeEdit = async emp => {
  try {
    const name = editEmployeeForm.name.trim();
    const mobile = editEmployeeForm.mobile.trim();

    if (!name) {
      alert('Employee name is required');
      return;
    }

    const currentUser = auth.currentUser;
    if (!currentUser) throw new Error('Please login again');

    const token = await currentUser.getIdToken();

    const response = await fetch(
      `https://sanvi-insurance-consultancy.onrender.com/api/employees/${emp.uid}`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ name, mobile })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Employee update failed');
    }

    setEmployees(prev =>
      prev.map(item =>
        item.uid === emp.uid
          ? { ...item, name, mobile }
          : item
      )
    );

    setEditingEmployee(null);
    alert('Employee details updated successfully!');

  } catch (err) {
    alert(err.message);
  }
};

// DELETE EMPLOYEE
const handleDeleteEmployee = async emp => {
  const confirmed = window.confirm(
    `Are you sure you want to delete ${emp.name}?\n\nTheir old customer, policy and payment records will be preserved.`
  )

  if (!confirmed) return

  try {
    const currentUser = auth.currentUser
    if (!currentUser) throw new Error('Please login again')

    const token = await currentUser.getIdToken()

    const response = await fetch(
      `https://sanvi-insurance-consultancy.onrender.com/api/employees/${emp.uid}`,
      {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || 'Employee delete failed')
    }

    setEmployees(prev =>
      prev.filter(item => item.uid !== emp.uid)
    )

    alert('Employee deleted successfully!')

  } catch (err) {
    alert(err.message)
  }
}
  // Dashboard calculations
  const totalPremium = useMemo(
    () => policies.reduce(
      (sum, p) => sum + Number(p.premium || 0),
      0
    ),
    [policies]
  )

  const totalCommission = useMemo(
    () => policies.reduce(
      (sum, p) => sum + Number(p.commission || 0),
      0
    ),
    [policies]
  )
  const [premiumGrowthPeriod, setPremiumGrowthPeriod] = useState(6)
  // PREMIUM GROWTH CHART DATA
  const premiumGrowthData = useMemo(() => {
    const today = new Date()

    const months = Array.from({ length: premiumGrowthPeriod }, (_, index) => {
      const date = new Date(
        today.getFullYear(),
        today.getMonth() - (premiumGrowthPeriod - 1 - index),
        1
      )

      return {
        month: date.toLocaleString('en-IN', { month: 'short' }),
        year: date.getFullYear(),
        premium: 0
      }
    })

    policies.forEach(policy => {
      if (!policy.startDate) return

      const date = new Date(policy.startDate)

      if (isNaN(date.getTime())) return

      const monthData = months.find(
        item =>
          item.month === date.toLocaleString('en-IN', { month: 'short' }) &&
          item.year === date.getFullYear()
      )

      if (monthData) {
        monthData.premium += Number(policy.premium || 0)
      }
    })

    return months.map(item => ({
      month: item.month,
      premium: item.premium
    }))
  }, [policies, premiumGrowthPeriod])
  // MONTHLY PERFORMANCE COMPARISON DATA
const monthlyPerformanceData = useMemo(() => {
  const today = new Date()

  const months = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(
      today.getFullYear(),
      today.getMonth() - (5 - index),
      1
    )

    return {
      month: date.toLocaleString('en-IN', { month: 'short' }),
      year: date.getFullYear(),
      premium: 0,
      commission: 0
    }
  })

  policies.forEach(policy => {
    if (!policy.startDate) return

    const date = new Date(policy.startDate)
    if (isNaN(date.getTime())) return

    const monthData = months.find(
      item =>
        item.month === date.toLocaleString('en-IN', { month: 'short' }) &&
        item.year === date.getFullYear()
    )

    if (monthData) {
      monthData.premium += Number(policy.premium || 0)
      monthData.commission += Number(policy.commission || 0)
    }
  })

  return months
}, [policies])
 // POLICY DISTRIBUTION CHART DATA
const policyDistributionData = useMemo(() => {
  const distribution = {}

  const normalizePolicyType = value => {
    const type = String(value || '')
      .trim()
      .toLowerCase()
      .replace(/[_-]+/g, ' ')
      .replace(/\s+/g, ' ')

    if (!type || type === 'other') {
      return 'Other'
    }

    if (type.includes('life')) {
      return 'Life Insurance'
    }

    if (
      type.includes('health') ||
      type.includes('medical')
    ) {
      return 'Health Insurance'
    }

    if (
      /\b(motor|vehicle|car|auto|automobile)\b/.test(type) ||
      type.includes('two wheeler') ||
      type.includes('2 wheeler')
    ) {
      return 'Motor Insurance'
    }

    if (
      type.includes('general') ||
      type.includes('accident') ||
      type.includes('travel') ||
      type.includes('home') ||
      type.includes('commercial') ||
      type.includes('fire') ||
      type.includes('marine')
    ) {
      return 'General Insurance'
    }

    return 'Other'
  }

  policies.forEach(policy => {
    const type = normalizePolicyType(policy.type)

    distribution[type] = (distribution[type] || 0) + 1
  })

  const categoryOrder = [
    'Life Insurance',
    'Health Insurance',
    'Motor Insurance',
    'General Insurance',
    'Other'
  ]

  return categoryOrder
    .filter(name => distribution[name] > 0)
    .map(name => ({
      name,
      value: distribution[name]
    }))
}, [policies])
  // Employee Performance Report
  const employeeReports = useMemo(() => {
    return employees.map(emp => {
      const empCustomers = customers.filter(
        c => c.assignedTo === emp.uid
      )

      const empPolicies = policies.filter(
        p => p.assignedTo === emp.uid
      )
      const currentMonthPolicies = empPolicies.filter(p => {
        if (!p.startDate) return false

        const date = new Date(p.startDate)
        const today = new Date()

        return (
          date.getMonth() === today.getMonth() &&
          date.getFullYear() === today.getFullYear()
        )
      })

      const monthlyPremium = currentMonthPolicies.reduce(
        (sum, p) => sum + Number(p.premium || 0),
        0
      )

      const monthlyTarget = Number(emp.monthlyTarget || 100000)

      const achievement = Math.min(
        (monthlyPremium / monthlyTarget) * 100,
        100
      )

      const remainingTarget = Math.max(
        monthlyTarget - monthlyPremium,
        0
      )
      return {
        uid: emp.uid,
        name: emp.name,
        customers: empCustomers.length,
        policies: empPolicies.length,

        premium: empPolicies.reduce(
          (sum, p) => sum + Number(p.premium || 0),
          0
        ),

        commission: empPolicies.reduce(
          (sum, p) => sum + Number(p.commission || 0),
          0
        ),

        monthlyTarget: monthlyTarget,
        monthlyPremium: monthlyPremium,
        achievement: achievement,
        remainingTarget: remainingTarget
      }
    })
  }, [employees, customers, policies])
    // EMPLOYEE GRAPH DATA
  const [dashboardDateFilter, setDashboardDateFilter] = useState('thisMonth')
const [dashboardStartDate, setDashboardStartDate] = useState('')
const [dashboardEndDate, setDashboardEndDate] = useState('')
    // DASHBOARD FILTERED POLICIES
const today = new Date()
let startDate = new Date()
let endDate = new Date()    
const dashboardFilteredPolicies = useMemo(() => {
 

  if (dashboardDateFilter === 'thisMonth') {
    startDate = new Date(today.getFullYear(), today.getMonth(), 1)
    endDate = new Date(today.getFullYear(), today.getMonth() + 1, 0)
  } else if (dashboardDateFilter === 'lastMonth') {
    startDate = new Date(today.getFullYear(), today.getMonth() - 1, 1)
    endDate = new Date(today.getFullYear(), today.getMonth(), 0)
  } else if (dashboardDateFilter === 'thisYear') {
    startDate = new Date(today.getFullYear(), 0, 1)
    endDate = new Date(today.getFullYear(), 11, 31)
  } else if (dashboardDateFilter === 'custom') {
    if (!dashboardStartDate || !dashboardEndDate) return []

    startDate = new Date(dashboardStartDate)
    endDate = new Date(dashboardEndDate)
  }

  endDate.setHours(23, 59, 59, 999)

  return policies.filter(policy => {
    if (!policy.startDate) return false

    const date = new Date(policy.startDate)

    return (
      !isNaN(date.getTime()) &&
      date >= startDate &&
      date <= endDate
    )
  })
}, [
  policies,
  dashboardDateFilter,
  dashboardStartDate,
  dashboardEndDate
])
    const employeePremiumChartData = employeeReports.map(emp => ({
    name: emp.name,
    premium: emp.premium,
    commission: emp.commission
  }))

  const employeeTargetChartData = employeeReports.map(emp => ({
    name: emp.name,
    target: emp.monthlyTarget,
    achieved: emp.monthlyPremium
  }))
  // MONTHLY REPORT
 

const [reportType, setReportType] = useState('monthly')
// DASHBOARD DATE FILTER
  const [reportMonth, setReportMonth] = useState(
    new Date().getMonth() + 1
  )

  const [reportYear, setReportYear] = useState(
    new Date().getFullYear()
  )

  const [customStartDate, setCustomStartDate] = useState('')
  const [customEndDate, setCustomEndDate] = useState('')

  const reportPolicies = policies.filter(policy => {
    if (!policy.startDate) return false

    const date = new Date(policy.startDate)

    if (isNaN(date.getTime())) return false

    if (reportType === 'monthly') {
      return (
        date.getMonth() + 1 === Number(reportMonth) &&
        date.getFullYear() === Number(reportYear)
      )
    }

    if (reportType === 'yearly') {
      return date.getFullYear() === Number(reportYear)
    }

    if (reportType === 'custom') {
      if (!customStartDate || !customEndDate) return false

      return (
        policy.startDate >= customStartDate &&
        policy.startDate <= customEndDate
      )
    }

    return false
  })
// EMPLOYEE MONTH-WISE PERFORMANCE

const employeeReportRows = employeeReports.map(emp => {
  const parsePolicyDate = value => {
    if (!value) return null

    if (/^\d{2}-\d{2}-\d{4}$/.test(value)) {
      const [day, month, year] = value.split('-').map(Number)
      return new Date(year, month - 1, day)
    }

    const date = new Date(value)
    return isNaN(date.getTime()) ? null : date
  }

  const selectedPeriodPolicies = policies.filter(p => {
    if (p.assignedTo !== emp.uid || !p.startDate) return false

    const date = parsePolicyDate(p.startDate)
    if (!date) return false

    if (reportType === 'monthly') {
      return (
        date.getMonth() + 1 === Number(reportMonth) &&
        date.getFullYear() === Number(reportYear)
      )
    }

    if (reportType === 'yearly') {
      return date.getFullYear() === Number(reportYear)
    }

    if (reportType === 'custom') {
      return (
        (!customStartDate || date >= new Date(customStartDate + 'T00:00:00')) &&
        (!customEndDate || date <= new Date(customEndDate + 'T23:59:59'))
      )
    }

    return false
  })

  const periodPremium = selectedPeriodPolicies.reduce(
    (sum, p) => sum + Number(p.premium || 0),
    0
  )

  const monthlyTarget = Number(emp.monthlyTarget || 100000)

  let periodTarget = monthlyTarget

  if (reportType === 'yearly') {
    periodTarget = monthlyTarget * 12
  }

  if (reportType === 'custom' && customStartDate && customEndDate) {
    const start = new Date(customStartDate + 'T00:00:00')
    const end = new Date(customEndDate + 'T00:00:00')

    const months =
      (end.getFullYear() - start.getFullYear()) * 12 +
      end.getMonth() - start.getMonth() + 1

    periodTarget = monthlyTarget * Math.max(months, 1)
  }

  const achievement = periodTarget > 0
    ? (periodPremium / periodTarget) * 100
    : 0

  return {
    ...emp,
    monthlyPremium: periodPremium,
    monthlyTarget: periodTarget,
    periodPremium,
    periodTarget,
    achievement,
    remainingTarget: Math.max(periodTarget - periodPremium, 0)
  }
})


  

  
  const reportPremium = reportPolicies.reduce(
    (sum, p) => sum + Number(p.premium || 0), 0
  )

  const reportCommission = reportPolicies.reduce(
    (sum, p) => sum + Number(p.commission || 0), 0
  )
  // EXPORT REPORT TO EXCEL
const handleExportExcel = () => {
  const excelData = reportPolicies.map((policy, index) => ({
    'Sr No': index + 1,
    'Customer Name': policy.customerName || '',
    'Policy Number': policy.policyNumber || '',
    'Company': policy.company || '',
    'Start Date': policy.startDate || '',
    'Premium': Number(policy.premium || 0),
    'Commission': Number(policy.commission || 0)
  }))

  const worksheet = XLSX.utils.json_to_sheet(excelData)
  const workbook = XLSX.utils.book_new()

  XLSX.utils.book_append_sheet(workbook, worksheet, 'Insurance Report')

  XLSX.writeFile(workbook, 'Sanvi_Insurance_Report.xlsx')
}
  const handleCreateBackup = async () => {
    try {
      setBackupMessage('Backup creating...')
      const token = await user.getIdToken()

      const response = await fetch('https://sanvi-insurance-consultancy.onrender.com/api/backup', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Backup failed')

      setBackupMessage('Backup created successfully!')
    } catch (err) {
      setBackupMessage('Backup Error: ' + err.message)
    }
  }

  const handleLoadBackups = async () => {
    try {
      setRestoreMessage('Loading backup files...')
      const token = await user.getIdToken()

      const response = await fetch('https://sanvi-insurance-consultancy.onrender.com/api/backups', {
        headers: { Authorization: `Bearer ${token}` }
      })

      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Loading backups failed')

      setBackupFiles(data.backups || [])
      setRestoreMessage('Backup files loaded successfully!')
    } catch (err) {
      setRestoreMessage('Backup Error: ' + err.message)
    }
  }

  const handleRestoreBackup = async () => {
    if (!selectedBackup) {
      alert('Please select a backup file')
      return
    }

    const confirmed = window.confirm(
      'Are you sure you want to restore this backup? Existing records will not be overwritten.'
    )

    if (!confirmed) return

    try {
      setRestoreMessage('Restoring backup...')
      const token = await user.getIdToken()

      const response = await fetch('https://sanvi-insurance-consultancy.onrender.com/api/restore', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ fileName: selectedBackup })
      })

      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Restore failed')

      setRestoreMessage(
        `Restore successful! Customers: ${data.restoredCustomers}, Policies: ${data.restoredPolicies}, Employees: ${data.restoredEmployees}`
      )
    } catch (err) {
      setRestoreMessage('Restore Error: ' + err.message)
    }
  }
  const filteredCustomers = customers.filter(customer =>
    `${customer.name} ${customer.mobile} ${customer.email}`
      .toLowerCase()
      .includes(searchText.toLowerCase())
  )

  const filteredPolicies = policies.filter(policy =>
    `${policy.customerName} ${policy.policyNumber} ${policy.company}`
      .toLowerCase()
      .includes(searchText.toLowerCase())
  )

  if (loading) {
    return (
      <div className="login-page">
        <h2>Loading Sanvi Insurance...</h2>
      </div>
    )
  }

  // Login Screen
  if (!user) {
    return (
      <div className="login-page login-page-premium">
        <div className="login-shell">

          {/* LEFT BRANDING PANEL */}
          <div className="login-brand-panel">
            <img
              src="/sanvi-branding.webp"
              alt="Sanvi Insurance Consultancy"
              className="login-brand-image"
            />
          </div>

          {/* RIGHT LOGIN PANEL */}
          <form
            className="login-card login-card-premium"
            onSubmit={handleLogin}
          >
            <h1>Login to Your Account</h1>
            <p>Access your dashboard and manage your policies</p>

            <div className="login-divider">
              <span>✦</span>
            </div>

            {error && <p className="error">{error}</p>}

            <Field
  label="Email Address"
  type="email"
  value={email}
  onChange={setEmail}
  required
/>

<div className="password-field">
  <label>Password</label>

  <div className="password-input-wrap">
    <input
      type={showPassword ? 'text' : 'password'}
      value={password}
      onChange={e => setPassword(e.target.value)}
      required
    />

    <button
      type="button"
      className="password-toggle"
      onClick={() => setShowPassword(!showPassword)}
    >
      {showPassword ? 'Hide' : 'Show'}
    </button>
  </div>
</div>
            

            
<button className="primary" disabled={loading}>
  {loading ? 'Please wait...' : 'Login'}
</button>

</form>

{/* FOOTER */}
<div className="login-footer">
  © 2026 Sanvi Insurance Consultancy. All rights reserved.
  <span>Together for a Better Future</span>
</div>


        </div>
      </div>
    )
  }

  if (!role) {
    return (
      <div className="login-page">
        <p>Account role not found. Please contact Owner.</p>
        <button onClick={handleLogout}>Logout</button>
      </div>
    )
  }

  return (
    <div className="app-layout">

      {/* SIDEBAR */}
      <aside className="sidebar">

        <div className="brand">
  <img
    src="/Sanvi_Sidebar_Logo.png"
    alt="Sanvi Logo"
    className="sidebar-brand-logo"
  />
  <div className="brand-text">
    <b>Sanvi</b>
    <small>Insurance Consultancy</small>
    <span>
  Secure Tomorrow...<br />
  Together...
</span>
  </div>
</div>

        <nav className="nav-menu">

          <button
            className={activeView === 'dashboard' ? 'active' : ''}
            onClick={() => setActiveView('dashboard')}
          >
            <Home size={18} />
            Dashboard
          </button>

          <button
            className={activeView === 'customers' ? 'active' : ''}
            onClick={() => setActiveView('customers')}
          >
            <Users size={18} />
            Customers
          </button>

          <button
            className={activeView === 'policies' ? 'active' : ''}
            onClick={() => setActiveView('policies')}
          >
            <ShieldPlus size={18} /> Policies
          </button>
                    <button
            className={activeView === 'payments' ? 'active' : ''}
            onClick={() => setActiveView('payments')}
          >
            <CreditCard size={18} />
            Payments
          </button>

          {role === 'owner' && (
            <button
              className={activeView === 'employees' ? 'active' : ''}
              onClick={() => setActiveView('employees')}
            >
              <Users size={18} />
              Employees
            </button>
          )}
                    {role === 'owner' && (
            <button
              className={activeView === 'reports' ? 'active' : ''}
              onClick={() => setActiveView('reports')}
            >
              <BarChart3 size={18} />
              Reports
            </button>
          )}
          <button
  className={activeView === 'settings' ? 'active' : ''}
  onClick={() => setActiveView('settings')}
>
  <Settings size={18} />
  Settings
</button>
{role === 'owner' && (
  <button
    className={activeView === 'backup' ? 'active' : ''}
    onClick={() => setActiveView('backup')}
  >
    <Database size={18} />
    Backup & Restore
  </button>
)}
        </nav>

        <div className="sidebar-bottom">
  <button onClick={handleLogout}>
    <LogOut size={17} />
    Logout
  </button>
</div>

      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">

        <header className="topbar">
  <h2>Sanvi Insurance Consultancy</h2>
{activeView === 'dashboard' && (
  <div className="topbar-dashboard-title">
    <CalendarDays size={20} />
    <select
      value={dashboardDateFilter}
      onChange={e => setDashboardDateFilter(e.target.value)}
    >
      <option value="thisMonth">This Month</option>
      <option value="lastMonth">Last Month</option>
      <option value="thisYear">This Year</option>
      <option value="custom">Custom Date</option>
    </select>
  </div>
)}
  <div className="topbar-profile">
    <div className="topbar-profile-icon">
      <UserRound size={22} />
    </div>

    <div className="topbar-profile-info">
      <strong>
  {profileData.name || 'User'}
</strong>
      <small>
        {role === 'owner' ? 'Owner' : 'Employee'}
      </small>
    </div>

    <button
  className="profile-dropdown-toggle"
  onClick={() => setShowProfileMenu(!showProfileMenu)}
>
  <ChevronDown size={18} />
</button>
{showProfileMenu && (
  <div className="profile-dropdown-menu">
    <button onClick={() => {
      setShowProfileMenu(false);
      setActiveView('profile');
    }}>
      My Profile
    </button>
    {isEditingProfile && (
  <div className="profile-edit-form">
    <label>Full Name</label>
    <input
      type="text"
      value={editedProfileName}
      onChange={e => setEditedProfileName(e.target.value)}
      placeholder="Enter your full name"
    />

    <button
      className="secondary"
      onClick={() => setIsEditingProfile(false)}
    >
      Cancel
    </button>
    <button
  className="primary"
  onClick={async () => {
    const newName = editedProfileName.trim();

    if (!newName) {
      alert('Please enter your name.');
      return;
    }

    try {
      await updateDoc(doc(db, 'users', user.uid), {
        name: newName
      });

      setProfileData(prev => ({
        ...prev,
        name: newName
      }));

      setIsEditingProfile(false);
      alert('Profile updated successfully!');
    } catch (err) {
      alert('Profile Update Error: ' + err.message);
    }
  }}
>
  Save Changes
</button>
  </div>
)}

    <button onClick={() => {
      setShowProfileMenu(false);
      handleLogout();
    }}>
      Logout
    </button>
  </div>
)}
  </div>
</header>

        {error && (
          <div className="error-message">
            <AlertTriangle size={18} />
            {error}
          </div>
        )}
{/* MY PROFILE */}
{activeView === 'profile' && (
  <section className="sanvi-dashboard">
    <div className="content-card profile-page-card">
      <div className="profile-avatar-large">
  <UserRound size={42} />
</div>
      <h2>My Profile</h2>
      <p>Account Information</p>
<button
  className="primary"
  onClick={() => {
    setEditedProfileName(profileData.name || '');
    setIsEditingProfile(true);
  }}
>
  <Pencil size={16} />
  Edit Profile
</button>
{isEditingProfile && (
  <div className="profile-edit-form">
    <label>Full Name</label>

    <input
      type="text"
      value={editedProfileName}
      onChange={e => setEditedProfileName(e.target.value)}
      placeholder="Enter your full name"
    />

    <div style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
      <button
        className="primary"
        onClick={async () => {
          const newName = editedProfileName.trim();

          if (!newName) {
            alert('Please enter your name.');
            return;
          }

          try {
            await updateDoc(doc(db, 'users', user.uid), {
              name: newName
            });

            setProfileData(prev => ({
              ...prev,
              name: newName
            }));

            setIsEditingProfile(false);
            alert('Profile updated successfully!');
          } catch (err) {
            alert('Profile Update Error: ' + err.message);
          }
        }}
      >
        Save Changes
      </button>

      <button
        className="secondary"
        onClick={() => setIsEditingProfile(false)}
      >
        Cancel
      </button>
    </div>
  </div>
)}
      <div className="form-grid">
        <p><b>Name:</b> {profileData.name || '-'}</p>
        <p><b>Email:</b> {profileData.email || '-'}</p>
        <p>
          <b>Role:</b>{' '}
          {profileData.role === 'owner' ? 'Owner' : 'Employee'}
        </p>
        <p>
          <b>Account Status:</b>{' '}
          {profileData.active === false ? 'Inactive' : 'Active'}
        </p>
      </div>

      <button
        className="secondary"
        onClick={() => setActiveView('dashboard')}
      >
        Back to Dashboard
      </button>
    </div>
  </section>
)}
       {/* SETTINGS PAGE */}
{activeView === 'settings' && (
  <section className="sanvi-dashboard settings-page">
    <div className="content-card">
      <h2>Settings</h2>
      <p>Manage your Sanvi Insurance Consultancy settings.</p>

      <div className="form-grid">
        <div className="content-card">
  <h3>Company Settings</h3>

  <button
    className="primary"
    onClick={() => setIsEditingCompany(!isEditingCompany)}
  >
    <Pencil size={16} />
    {isEditingCompany ? 'Cancel Edit' : 'Edit Company'}
  </button>

  {isEditingCompany && (
    <div className="form-grid">
      <label>Company Name</label>
      <input
        value={companyData.name}
        onChange={e => setCompanyData({...companyData, name: e.target.value})}
      />

      <label>Mobile Number</label>
      <input
        value={companyData.mobile}
        onChange={e => setCompanyData({...companyData, mobile: e.target.value})}
      />

      <label>Email</label>
      <input
        value={companyData.email}
        onChange={e => setCompanyData({...companyData, email: e.target.value})}
      />

      <label>Address</label>
      <textarea
        value={companyData.address}
        onChange={e => setCompanyData({...companyData, address: e.target.value})}
      />

      <button
        className="primary"
        onClick={async () => {
          try {
            await setDoc(doc(db, 'settings', 'company'), companyData);
            setIsEditingCompany(false);
            alert('Company Settings Saved Successfully!');
          } catch (err) {
            alert('Save Error: ' + err.message);
          }
        }}
      >
        Save Changes
      </button>
    </div>
  )}

  {!isEditingCompany && (
    <div className="form-grid">
      <p><b>Company Name:</b> {companyData.name}</p>
      <p><b>Mobile:</b> {companyData.mobile || '-'}</p>
      <p><b>Email:</b> {companyData.email || '-'}</p>
      <p><b>Address:</b> {companyData.address || '-'}</p>
    </div>
  )}
</div>

        <div className="content-card">
  <h3>Profile Settings</h3>
  <p>Manage your personal account information.</p>

  <button
    className="primary"
    onClick={() => setActiveView('profile')}
  >
    <UserRound size={16} />
    Edit My Profile
  </button>
</div>
<div className="content-card">
  <h3>Receipt Settings</h3>
  <p>Customize your payment receipt footer message.</p>

  <label>Receipt Footer Message</label>

  <textarea
    value={receiptFooter}
    onChange={e => setReceiptFooter(e.target.value)}
    placeholder="Enter receipt footer message"
  />

  <button
    className="primary"
    onClick={async () => {
      try {
        await setDoc(
          doc(db, 'settings', 'company'),
          { receiptFooter },
          { merge: true }
        );

        alert('Receipt Settings Saved Successfully!');
      } catch (err) {
        alert('Save Error: ' + err.message);
      }
    }}
  >
    Save Receipt Settings
  </button>
</div>

        
      </div>
    </div>
  </section>
)}
       {/* DASHBOARD */}
{activeView === 'dashboard' && (
  <section className="sanvi-dashboard">

    

    {dashboardDateFilter === 'custom' && (
      <div className="dashboard-custom-dates">
        <Field
          label="Start Date"
          type="date"
          value={dashboardStartDate}
          onChange={setDashboardStartDate}
        />
        <Field
          label="End Date"
          type="date"
          value={dashboardEndDate}
          onChange={setDashboardEndDate}
        />
      </div>
    )}

    {/* WELCOME BANNER */}
    <div className="dashboard-welcome-banner"></div>

    {/* SUMMARY CARDS */}
    <div className="stats-grid dashboard-summary-grid">
      <Stat
        icon={<Users />}
        label="Total Customers"
        value={customers.length}
        onClick={() => setActiveView('customers')}
      />

      <Stat
        icon={<ShieldCheck />}
        label="Total Policies"
        value={policies.length}
        onClick={() => setActiveView('policies')}
      />

      <Stat
        icon={<IndianRupee />}
        label="Total Premium"
        value={'₹' + totalPremium.toLocaleString('en-IN')}
        onClick={() => setActiveView('reports')}
      />

      <Stat
        icon={<Handshake />}
        label="Total Commission"
        value={'₹' + totalCommission.toLocaleString('en-IN')}
        onClick={() => setActiveView('reports')}
      />
    </div>

    {/* MAIN DASHBOARD THREE COLUMNS */}
    <div className="dashboard-main-grid">

      {/* PREMIUM GROWTH */}
      <div className="content-card chart-card dashboard-premium-card">
        <div className="dashboard-card-heading">
          <div>
            <h3>Premium Growth</h3>
            <p>Last 6 Months Performance</p>
            <div className="premium-chart-heading">
  <div className="premium-chart-title">
    <BarChart3 size={22} />
    <div>
      <h3>Premium Growth</h3>
      <p>Last 6 Months Premium Performance</p>
    </div>
  </div>

  <select
  className="premium-chart-period"
  value={premiumGrowthPeriod}
  onChange={e => setPremiumGrowthPeriod(Number(e.target.value))}
>
  <option value={3}>Last 3 Months</option>
  <option value={6}>Last 6 Months</option>
  <option value={12}>Last 12 Months</option>
</select>
</div>
          </div>
        </div>

        <ResponsiveContainer width="100%" height={255}>
          <AreaChart data={premiumGrowthData}>
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#E7EDF3"
            />
            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
            />
            <YAxis
  orientation="left"
  width={65}
  axisLine={false}
  tickLine={false}
  domain={[0, 'auto']}
  tickCount={6}
  interval={0}
  tick={{
    fill: '#102A43',
    fontSize: 12,
    fontWeight: 600
  }}
  tickFormatter={value =>
    `${Math.round(value / 1000)}K`
  }
/>
            
            <Tooltip
              formatter={value =>
                '₹' + Number(value).toLocaleString('en-IN')
              }
            />
           <Area
  type="monotone"
  dataKey="premium"
  stroke="#2878D0"
  strokeWidth={3}
  fill="#8EC5FF"
  fillOpacity={0.35}
  dot={{ r: 5, fill: '#2878D0', stroke: '#FFFFFF', strokeWidth: 2 }}
>
  <LabelList
    dataKey="premium"
    position="top"
    formatter={value => `${Math.round(Number(value) / 1000)}K`}
    fill="#102A43"
    fontSize={12}
    fontWeight={700}
    />
</Area>
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* POLICY DISTRIBUTION */}
      <div className="content-card chart-card dashboard-policy-card">
        <div className="dashboard-card-heading">
          <div>
            <h3>Policy Distribution</h3>
            <p>Policies by Insurance Type</p>
          </div>
        </div>

        {policyDistributionData.length > 0 ? (
          <ResponsiveContainer width="100%" height={255}>
            <PieChart>
              <Pie
                data={policyDistributionData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="48%"
                outerRadius={82}
                innerRadius={48}
                paddingAngle={3}
              >
                {policyDistributionData.map((entry, index) => (
                  <Cell
                    key={entry.name}
                   fill={{
  'Life Insurance': '#2878D0',
  'Health Insurance': '#20A464',
  'Motor Insurance': '#E5A23B',
  'General Insurance': '#7656A5',
  'Other': '#8A94A6'
}[entry.name] || '#8A94A6'}
                  />
                ))}

                            <Label
                content={({ viewBox }) => {
                  const { cx, cy } = viewBox

                  return (
                    <text
                      x={cx}
                      y={cy}
                      textAnchor="middle"
                      dominantBaseline="middle"
                    >
                      <tspan
                        x={cx}
                        dy="-8"
                        fontSize="23"
                        fontWeight="800"
                        fill="#102A43"
                      >
                        {policies.length}
                      </tspan>

                      <tspan
                        x={cx}
                        dy="22"
                        fontSize="12"
                        fill="#718096"
                      >
                        Policies
                      </tspan>
                    </text>
                  )
                }}
              />
              </Pie>
              <Tooltip />
              <Legend
  verticalAlign="bottom"
  height={55}
  formatter={(value) => {
    const item = policyDistributionData.find(
      entry => entry.name === value
    )

    const total = policyDistributionData.reduce(
      (sum, entry) => sum + Number(entry.value || 0),
      0
    )

    const count = Number(item?.value || 0)

    const percentage = total > 0
      ? Math.round((count / total) * 100)
      : 0

    return `${value} (${count}) - ${percentage}%`
  }}
/>
              
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <div className="dashboard-empty-chart">
            No policy data available.
          </div>
        )}
      </div>

      {/* QUICK ACTIONS */}
      <div className="content-card quick-actions-card dashboard-quick-card">
        <div className="dashboard-card-heading">
          <div>
            <h3 className="quick-actions-title">
  <Zap size={20} />
  Quick Actions
</h3>
            <p>Manage your business quickly</p>
          </div>
        </div>

        <div className="quick-actions-grid">
          <button
            className="primary dashboard-action-blue"
            onClick={() => {
              setActiveView('customers')
              setShowCustomerForm(true)
              setEditingCustomer(null)
              setCustomerForm(emptyCustomer)
            }}
          >
            <Users size={19} />
            <span>Add Customer</span>
          </button>

          <button
            className="primary dashboard-action-green"
            onClick={() => {
              setActiveView('policies')
              setShowPolicyForm(true)
              setEditingPolicyId(null)
              setPolicyForm(emptyPolicy)
            }}
          >
            <ShieldPlus size={19} />
            <span>Add Policy</span>
          </button>

          <button
            className="primary dashboard-action-purple"
            onClick={() => setActiveView('payments')}
          >
            <CreditCard size={19} />
            <span>Add Payment</span>
          </button>

          <button
            className="primary dashboard-action-gold"
            onClick={() => setActiveView('reports')}
          >
            <BarChart3 size={19} />
            <span>View Reports</span>
          </button>
        </div>
      </div>
    </div>

    {/* BOTTOM DASHBOARD ROW */}
    <div className="dashboard-bottom-grid">

      {/* PENDING FOLLOW-UPS */}
      <div className="content-card dashboard-bottom-card">
        <div className="dashboard-card-heading">
          <div>
            <div className="followups-heading">
  <h2>
    <Bell size={21} />
    Pending Renewal Follow-ups
  </h2>

  <button
    className="followups-view-all"
    onClick={() => setActiveView('policies')}
  >
    View All <ArrowRight size={16} />
  </button>
</div>
            
          </div>
        </div>

       <div className="followup-summary">

  {/* OVERDUE FOLLOW-UPS */}
  <div className="followup-overdue">
    <div className="followup-icon">
      <CalendarDays size={24} />
    </div>

    <div>
      <span>Overdue Follow-ups</span>
      <strong>
        {policies.filter(policy =>
          policy.nextFollowUpDate &&
          policy.nextFollowUpDate <
            new Date().toISOString().slice(0, 10) &&
          policy.renewalFollowUpStatus !== 'Renewed' &&
          policy.renewalFollowUpStatus !== 'Not Interested'
        ).length}
      </strong>
    </div>
  </div>

  {/* THIS MONTH */}
  <div className="followup-month">
    <div className="followup-icon">
      <CalendarDays size={24} />
    </div>

    <div>
      <span>This Month</span>
      <strong>
        {policies.filter(policy => {
          if (!policy.nextFollowUpDate) return false

          const date = new Date(policy.nextFollowUpDate)
          const today = new Date()

          return (
            !isNaN(date.getTime()) &&
            date.getMonth() === today.getMonth() &&
            date.getFullYear() === today.getFullYear() &&
            policy.renewalFollowUpStatus !== 'Renewed' &&
            policy.renewalFollowUpStatus !== 'Not Interested'
          )
        }).length}
      </strong>
    </div>
  </div>

</div>

        <div className="dashboard-followup-list">
          {policies
            .filter(policy =>
              policy.nextFollowUpDate &&
              policy.renewalFollowUpStatus !== 'Renewed' &&
              policy.renewalFollowUpStatus !== 'Not Interested'
            )
            .sort((a, b) =>
              (a.nextFollowUpDate || '').localeCompare(
                b.nextFollowUpDate || ''
              )
            )
            .slice(0, 4)
            .map(policy => (
              <div className="dashboard-followup-item" key={policy.id}>
                <div>
                  <strong>{policy.customerName}</strong>
                  <small>
                    Policy: {policy.policyNumber || '-'}
                  </small>
                </div>
                <div className="dashboard-followup-date">
                  {policy.nextFollowUpDate}
                </div>
              </div>
            ))}

          {policies.filter(policy =>
            policy.nextFollowUpDate &&
            policy.renewalFollowUpStatus !== 'Renewed' &&
            policy.renewalFollowUpStatus !== 'Not Interested'
          ).length === 0 && (
            <p className="dashboard-empty-text">
              No pending follow-ups.
            </p>
          )}
        </div>
      </div>

      {/* TOP EMPLOYEE */}
<div className="content-card dashboard-bottom-card dashboard-top-employee">

  <div className="dashboard-card-heading top-employee-heading">
    <h3>
      <Trophy size={22} />
      Top Performing Employee
    </h3>

    <button
      className="top-employee-view-details"
      onClick={() => setActiveView('employees')}
    >
      View Details <ArrowRight size={16} />
    </button>
  </div>

  {role === 'owner' && employeeReports.length > 0 ? (
    (() => {
      const topEmployee = [...employeeReports].sort(
        (a, b) =>
          Number(b.achievement || 0) -
          Number(a.achievement || 0)
      )[0]

      return (
        <div className="top-employee-content">

          <div className="employee-avatar">
            <UserRound size={32} />
          </div>

          <div className="employee-details">
            <h3>{topEmployee.name}</h3>

            <div className="employee-achievement-info">
  <span>Achievement</span>

  <strong>
    {Number(topEmployee.achievement || 0).toFixed(1)}%
  </strong>
</div>
          </div>

         <img
  src="/trophy-mockup-wide.png"
  alt="Top Performing Trophy"
  className="employee-trophy-image"
/>
        </div>
      )
    })()
  ) : (
    <p className="dashboard-empty-text">
      No employee data available.
    </p>
  )}

</div>
    {/* BUSINESS PROMOTION BANNER */}
<div className="dashboard-business-banner">
  <img
    src="/Sanvi_Banner_Exact_Mockup_Full.png"
    alt="Grow Your Business with Sanvi Insurance Consultancy"
  />
</div>
</div>

{/* EXTRA FEATURES - KEEP EXISTING FUNCTIONALITY */}

    {/* EXTRA FEATURES - KEEP EXISTING FUNCTIONALITY */}
    <details className="dashboard-extra-details">
      <summary>
        More Dashboard Details – Renewals & Employee Reports
      </summary>

      {/* POLICY RENEWAL REMINDERS */}
      <div className="content-card pending-followup-card">
        <h3>Policy Renewal Reminders</h3>

        <div className="stats-grid pending-followup-grid">
          <Stat
            icon={<CalendarDays />}
            label="Expired Policies"
            value={policies.filter(policy => {
              if (!policy.endDate) return false
              const d = new Date(policy.endDate)
              return !isNaN(d.getTime()) &&
                d < new Date(new Date().toDateString())
            }).length}
          />

          <Stat
            icon={<FileText />}
            label="Upcoming Renewals (Next 90 Days)"
            value={policies.filter(policy => {
              if (!policy.endDate) return false
              const d = new Date(policy.endDate)
              if (isNaN(d.getTime())) return false

              const today = new Date()
              today.setHours(0, 0, 0, 0)

              const days = Math.ceil((d - today) / 86400000)
              return days >= 0 && days <= 90
            }).length}
          />

          <Stat
            icon={<FileText />}
            label="Renewal Due Within 30 Days"
            value={policies.filter(policy => {
              if (!policy.endDate) return false
              const d = new Date(policy.endDate)
              if (isNaN(d.getTime())) return false

              const today = new Date()
              today.setHours(0, 0, 0, 0)

              const days = Math.ceil((d - today) / 86400000)
              return days >= 0 && days <= 30
            }).length}
          />
        </div>

        {policies.map(policy => {
          if (!policy.endDate) return null

          let endDate

          if (/^\d{2}-\d{2}-\d{4}$/.test(policy.endDate)) {
            const [day, month, year] =
              policy.endDate.split('-').map(Number)
            endDate = new Date(year, month - 1, day)
          } else {
            endDate = new Date(policy.endDate)
          }

          if (isNaN(endDate.getTime())) return null

          const today = new Date()
          today.setHours(0, 0, 0, 0)

          const daysLeft = Math.ceil(
            (endDate - today) / 86400000
          )

          if (daysLeft > 90) return null

          const status = daysLeft < 0
            ? 'Expired'
            : daysLeft <= 7
              ? 'Due Within 7 Days'
              : daysLeft <= 15
                ? 'Due Within 15 Days'
                : 'Due Within 90 Days'

          return (
            <div className="customer-card" key={policy.id}>
              <h3>{policy.customerName}</h3>
              <p>Policy No: {policy.policyNumber}</p>
              <p>Company: {policy.company}</p>
              <p>End Date: {policy.endDate}</p>

              <label>Renewal Follow-up</label>
              <select
                value={policy.renewalFollowUpStatus || 'Pending'}
                onChange={async e => {
                  try {
                    await updateDoc(
                      doc(db, 'policies', policy.id),
                      { renewalFollowUpStatus: e.target.value }
                    )
                    alert('Renewal Follow-up Status Updated')
                  } catch (error) {
                    alert('Error: ' + error.message)
                  }
                }}
              >
                <option value="Pending">Pending</option>
                <option value="Contacted">Contacted</option>
                <option value="Interested">Interested</option>
                <option value="Renewed">Renewed</option>
                <option value="Not Interested">Not Interested</option>
              </select>

              <label>Next Follow-up Date</label>
              <input
                type="date"
                value={policy.nextFollowUpDate || ''}
                onChange={async e => {
                  try {
                    await updateDoc(
                      doc(db, 'policies', policy.id),
                      { nextFollowUpDate: e.target.value }
                    )
                    alert('Next Follow-up Date Saved')
                  } catch (error) {
                    alert('Error: ' + error.message)
                  }
                }}
              />

              <button
                className="primary"
                onClick={() => {
                  const customer = customers.find(
                    c => c.name === policy.customerName
                  )

                  let phone = String(
                    customer?.mobile || ''
                  ).replace(/\D/g, '')

                  if (phone.length === 10) {
                    phone = '91' + phone
                  }

                  if (phone.length < 10) {
                    alert('Customer mobile number not found')
                    return
                  }

                  const message =
                    `नमस्कार ${policy.customerName},\n\n` +
                    `आपल्या Insurance Policy Renewal ची तारीख जवळ आली आहे.\n\n` +
                    `Policy Number: ${policy.policyNumber}\n` +
                    `Company: ${policy.company}\n` +
                    `Policy End Date: ${policy.endDate}\n\n` +
                    `कृपया वेळेत Policy Renew करून घ्यावी.\n\n` +
                    `Sanvi Insurance Consultancy`

                  window.open(
                    `https://wa.me/${phone}?text=${encodeURIComponent(message)}`,
                    '_blank'
                  )
                }}
              >
                WhatsApp Reminder
              </button>

              <p><b>Status:</b> {status}</p>
              <p>
                <b>
                  {daysLeft < 0
                    ? `Expired ${Math.abs(daysLeft)} days ago`
                    : `${daysLeft} days remaining`}
                </b>
              </p>
            </div>
          )
        })}
      </div>

      {/* EMPLOYEE PERFORMANCE CHARTS */}
      {role === 'owner' && (
        <div className="charts-grid">

          <div className="content-card chart-card">
            <h3>Employee-wise Premium</h3>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={employeePremiumChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip
                  formatter={value =>
                    '₹' + Number(value).toLocaleString('en-IN')
                  }
                />
                <Legend />
                <Bar
                  dataKey="premium"
                  name="Total Premium"
                  fill="#087E8B"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="content-card chart-card">
            <h3>Monthly Target vs Achievement</h3>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={employeeTargetChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip
                  formatter={value =>
                    '₹' + Number(value).toLocaleString('en-IN')
                  }
                />
                <Legend />
                <Bar
                  dataKey="target"
                  name="Monthly Target"
                  fill="#D4A84F"
                />
                <Bar
                  dataKey="achieved"
                  name="Achieved Premium"
                  fill="#087E8B"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="content-card chart-card">
            <h3>Employee Commission</h3>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={employeePremiumChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip
                  formatter={value =>
                    '₹' + Number(value).toLocaleString('en-IN')
                  }
                />
                <Legend />
                <Bar
                  dataKey="commission"
                  name="Total Commission"
                  fill="#D4A84F"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* RECENT CUSTOMERS */}
      <div className="content-card pending-followup-card">
        <h3>Recent Customers</h3>

        {customers.slice(0, 5).map(customer => (
          <div className="list-row" key={customer.id}>
            <div>
              <b>{customer.name}</b>
              <p>{customer.mobile}</p>
            </div>
            <CheckCircle color="green" />
          </div>
        ))}

        {customers.length === 0 && (
          <p>No customers available.</p>
        )}
      </div>
    </details>

  </section>
)}
{/* PAYMENTS */}
{activeView === 'payments' && (
  <section className="content-card">

    <div className="section-heading">
      <div>
        <h2>Payment Management</h2>
        <p>Record customer payments and generate receipts</p>
      </div>
    </div>

    <div className="customer-form">

      <h3>Add Customer Payment</h3>

      <form onSubmit={savePayment}>

        <div className="form-grid">

          <label>
            Select Customer
            <select
              value={selectedCustomer?.id || ''}
              onChange={e => {
                const customer = customers.find(
                  c => c.id === e.target.value
                )
                setSelectedCustomer(customer || null)
              }}
              required
            >
              <option value="">Select Customer</option>

              {customers.map(customer => (
                <option key={customer.id} value={customer.id}>
                  {customer.name} - {customer.mobile}
                </option>
              ))}
            </select>
          </label>

          <Field
            label="Payment Amount (₹)"
            type="number"
            value={paymentForm.amount}
            onChange={v => setPaymentForm({
              ...paymentForm,
              amount: v
            })}
            required
          />

          <Field
            label="Payment Date"
            type="date"
            value={paymentForm.paymentDate}
            onChange={v => setPaymentForm({
              ...paymentForm,
              paymentDate: v
            })}
            required
          />

          <label>
            Payment Mode
            <select
              value={paymentForm.paymentMode}
              onChange={e => setPaymentForm({
                ...paymentForm,
                paymentMode: e.target.value
              })}
            >
              <option value="Cash">Cash</option>
              <option value="UPI">UPI</option>
              <option value="Bank Transfer">Bank Transfer</option>
              <option value="Cheque">Cheque</option>
            </select>
          </label>

          <Field
            label="Notes"
            value={paymentForm.notes}
            onChange={v => setPaymentForm({
              ...paymentForm,
              notes: v
            })}
          />

        </div>

        <button
          type="submit"
          className="primary"
          disabled={saving || !selectedCustomer}
        >
          {saving ? 'Saving Payment...' : 'Save Payment'}
        </button>

      </form>

      {lastPaymentReceipt && (
        <div className="receipt-success">
          <h3>Payment Saved Successfully!</h3>

          <p>
            Receipt No: SIC-
            {String(lastPaymentReceipt.receiptNumber).padStart(3, '0')}
          </p>

          <button
            className="primary"
            onClick={handleDownloadReceipt}
          >
            Download Payment Receipt
          </button>
        </div>
      )}

    </div>
    <div className="content-card pending-followup-card">
  <h3>Payment History</h3>
  <div className="form-grid payment-filter">

  <Field
    label="Search Customer"
    value={paymentSearch}
    onChange={v => setPaymentSearch(v)}
    placeholder="Enter customer name"
  />

  <Field
    label="Filter by Payment Date"
    type="date"
    value={paymentDateFilter}
    onChange={v => setPaymentDateFilter(v)}
  />

</div>
<div className="payment-history-table">
  <table>
  <thead>
    <tr>
      <th>Customer Name</th>
      <th>Amount</th>
      <th>Payment Date</th>
      <th>Payment Mode</th>
      <th>Notes</th>
      <th>Receipt Number</th>
      <th>Download Receipt</th>
    </tr>
  </thead>

  <tbody>
    {[...payments]
      .filter(payment => {
        const matchesName = (payment.customerName || '')
          .toLowerCase()
          .includes(paymentSearch.toLowerCase())

        const matchesDate = !paymentDateFilter ||
          payment.paymentDate === paymentDateFilter

        return matchesName && matchesDate
      })
      .sort((a, b) =>
        (b.paymentDate || '').localeCompare(a.paymentDate || '')
      )
      .slice(0, 10)
      .map(payment => (
        <tr key={payment.id}>
          <td>{payment.customerName || '-'}</td>

          <td>
            ₹{Number(payment.amount || 0).toLocaleString('en-IN')}
          </td>

          <td>{payment.paymentDate || '-'}</td>

          <td>{payment.paymentMode || '-'}</td>

          <td>{payment.notes || '-'}</td>

          <td>
            {payment.receiptNumber
              ? `SIC-${String(payment.receiptNumber).padStart(3, '0')}`
              : 'Not Available'}
          </td>

          <td>
            <button
              type="button"
              className="primary"
              disabled={!payment.receiptNumber}
              onClick={() => handleDownloadReceipt(payment)}
            >
              Download Receipt
            </button>
          </td>
        </tr>
      ))}
  </tbody>
  </table>
</div>


</div>

  </section>
)}
        {/* CUSTOMERS */}
        {activeView === 'customers' && (
          <section className="content-card">

            <div className="section-heading">
              <div>
                <h2>Customer Management</h2>
                <p>Manage your customers</p>
              </div>

              <button
                className="primary"
                onClick={() => {
                  setEditingCustomer(null)
                  setCustomerForm(emptyCustomer)
                  setShowCustomerForm(!showCustomerForm)
                }}
              >
                <Plus size={17} />
                Add Customer
              </button>
            </div>

            {showCustomerForm && (
              <form className="customer-form" onSubmit={saveCustomer}>

                <h3>
                  {editingCustomer ? 'Edit Customer' : 'New Customer'}
                </h3>

                <div className="form-grid">

                  <Field
                    label="Customer Name"
                    value={customerForm.name}
                    onChange={v => setCustomerForm({
                      ...customerForm,
                      name: v
                    })}
                    required
                  />

                  <Field
                    label="Mobile Number"
                    value={customerForm.mobile}
                    onChange={v => setCustomerForm({
                      ...customerForm,
                      mobile: v
                    })}
                    required
                  />

                  <Field
                    label="Email"
                    type="email"
                    value={customerForm.email}
                    onChange={v => setCustomerForm({
                      ...customerForm,
                      email: v
                    })}
                  />

                  <Field
                    label="Address"
                    value={customerForm.address}
                    onChange={v => setCustomerForm({
                      ...customerForm,
                      address: v
                    })}
                  />

                </div>

                <button className="primary" disabled={saving}>
                  {saving ? 'Saving...' : 'Save Customer'}
                </button>

                <button
                  type="button"
                  className="secondary"
                  onClick={() => {
                    setShowCustomerForm(false)
                    setEditingCustomer(null)
                  }}
                >
                  Cancel
                </button>

              </form>
            )}

            <SearchBox
              value={searchText}
              onChange={setSearchText}
              placeholder="Search customer..."
            />

            <div className="card-grid">

              {filteredCustomers.map(customer => (
                <div className="customer-card" key={customer.id}>

                  <h3>{customer.name}</h3>
                  <p>Mobile: {customer.mobile}</p>
                  <p>Email: {customer.email || '-'}</p>
                  <p>Address: {customer.address || '-'}</p>

                  <div className="action-row">

                    <button
                      type="button"
                      onClick={() => editCustomer(customer)}
                    >
                      <Pencil size={16} />
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => {
  setSelectedCustomer(customer)
  setActiveView('policies')
}}
                      style={{
                        background: '#b8860b',
                        color: '#fff',
                        padding: '10px 16px',
                        borderRadius: '6px',
                        border: 'none',
                        cursor: 'pointer'
                      }}
                    >
                      View Profile
                    </button>

                    {role === 'owner' && (
                      <button
                        type="button"
                        className="danger"
                        onClick={() => removeCustomer(customer.id)}
                      >
                        <Trash2 size={16} />
                        Delete
                      </button>
                    )}

                  </div>

                </div>
              ))}

            </div>

            {filteredCustomers.length === 0 && (
              <p>No customers found.</p>
            )}

          </section>
        )}

        {/* POLICIES */}
        {activeView === 'policies' && (
          <section className="content-card">

            <div className="section-heading">
              <div>
                <h2>Policy Management</h2>
                <p>Manage insurance policies</p>
              </div>

              <button
                className="primary"
                onClick={() => setShowPolicyForm(!showPolicyForm)}
              >
                <Plus size={17} />
                Add Policy
              </button>
            </div>

            {showPolicyForm && (
              <form className="policy-form" onSubmit={savePolicy}>

                <h3>New Insurance Policy</h3>

                <div className="form-grid">

                  <label>
                    Customer Name
                    <select
                      value={policyForm.customerName}
                      onChange={e => setPolicyForm({
                        ...policyForm,
                        customerName: e.target.value
                      })}
                      required
                    >
                      <option value="">Select Customer</option>
                      {customers.map(c => (
                        <option key={c.id} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </label>

                  <Field
                    label="Policy Number"
                    value={policyForm.policyNumber}
                    onChange={v => setPolicyForm({
                      ...policyForm,
                      policyNumber: v
                    })}
                    required
                  />

                  <div className="form-group">
  <label>Insurance Company</label>
  <input
    list="insuranceCompanies"
    placeholder="Select or type company name"
    value={policyForm.company}
    onChange={e => setPolicyForm({
      ...policyForm,
      company: e.target.value
    })}
  />

  <datalist id="insuranceCompanies">
    <option value="ICICI Lombard" />
    <option value="HDFC ERGO" />
    <option value="Bajaj Allianz General Insurance" />
    <option value="Tata AIG" />
    <option value="SBI General Insurance" />
    <option value="Reliance General Insurance" />
    <option value="Chola MS" />
    <option value="ACKO" />
    <option value="Go Digit" />
    <option value="New India Assurance" />
    <option value="United India Insurance" />
    <option value="National Insurance" />
    <option value="Oriental Insurance" />
    <option value="Star Health" />
    <option value="Care Health" />
    <option value="Niva Bupa" />
    <option value="Aditya Birla Health" />
    <option value="LIC" />
    <option value="HDFC Life" />
    <option value="ICICI Prudential Life" />
    <option value="SBI Life" />
    <option value="Max Life" />
    <option value="Tata AIA" />
    <option value="Kotak Life" />
  </datalist>
</div>

                 <div className="form-group">
  <label>Policy Type</label>
  <input
    list="insuranceTypes"
    placeholder="Select or type policy type"
    value={policyForm.type}
    onChange={e => setPolicyForm({
      ...policyForm,
      type: e.target.value
    })}
  />

  <datalist id="insuranceTypes">
    <option value="Motor Insurance" />
    <option value="Health Insurance" />
    <option value="Term Life Insurance" />
    <option value="Life Insurance" />
    <option value="Personal Accident Insurance" />
    <option value="Travel Insurance" />
    <option value="Home Insurance" />
    <option value="Commercial Insurance" />
    <option value="Two Wheeler Insurance" />
    <option value="Car Insurance" />
    <option value="Fire Insurance" />
    <option value="Marine Insurance" />
    <option value="Group Health Insurance" />
    <option value="Other" />
  </datalist>
</div>

                  <Field
                    label="Premium Amount"
                    type="number"
                    value={policyForm.premium}
                    onChange={v => setPolicyForm({
                      ...policyForm,
                      premium: v
                    })}
                    required
                  />

                  <Field
                    label="Commission Amount"
                    type="number"
                    value={policyForm.commission}
                    onChange={v => setPolicyForm({
                      ...policyForm,
                      commission: v
                    })}
                  />

                  <Field
                    label="Start Date"
                    type="date"
                    value={policyForm.startDate}
                    onChange={v => setPolicyForm({
                      ...policyForm,
                      startDate: v
                    })}
                  />

                  <Field
                    label="End Date"
                    type="date"
                    value={policyForm.endDate}
                    onChange={v => setPolicyForm({
                      ...policyForm,
                      endDate: v
                    })}
                  />

                </div>

                <button className="primary" disabled={saving}>
                  {saving ? 'Saving...' : 'Save Policy'}
                </button>

                <button
                  type="button"
                  className="secondary"
                  onClick={() => setShowPolicyForm(false)}
                >
                  Cancel
                </button>

              </form>
            )}

            <SearchBox
              value={searchText}
              onChange={setSearchText}
              placeholder="Search policy..."
            />
            {selectedCustomer && (
              <div className="content-card pending-followup-card payment-history-section">
                <div className="section-heading">
                  <div>
                    <h2>Customer Profile</h2>
                    <p>{selectedCustomer.name}</p>
                  </div>

                  <button
                    className="secondary"
                    onClick={() => setSelectedCustomer(null)}
                  >
                    Back to Customers
                  </button>
                </div>

                <div className="form-grid">
                  <p><b>Name:</b> {selectedCustomer.name}</p>
                  <p><b>Mobile:</b> {selectedCustomer.mobile}</p>
                  <p><b>Email:</b> {selectedCustomer.email || '-'}</p>
                  <p><b>Address:</b> {selectedCustomer.address || '-'}</p>
                  <hr />

                  <h3>Insurance Policies</h3>

                  {policies
                    .filter(policy =>
                      policy.customerName === selectedCustomer.name
                    )
                    .map(policy => (
                      <div className="customer-card" key={policy.id}>
                        <p><b>Policy Number:</b> {policy.policyNumber}</p>
                        <p><b>Company:</b> {policy.company}</p>
                        <p><b>Type:</b> {policy.type}</p>
                        <p><b>Premium:</b> ₹{policy.premium}</p>
                        <p><b>Commission:</b> ₹{policy.commission}</p>
<p><b>Policy Start Date:</b> {policy.startDate || 'Not Available'}</p>
<p><b>Policy End Date:</b> {policy.endDate || 'Not Available'}</p>
<button
  className="primary"
  onClick={() => {
    let phone = String(selectedCustomer.mobile || '').replace(/\D/g, '')

    if (phone.length === 10) {
      phone = '91' + phone
    }

    if (phone.length < 10) {
      alert('Customer mobile number is not valid')
      return
    }

    const message =
      `नमस्कार ${selectedCustomer.name},\n\n` +
      `आपल्या Insurance Policy Renewal ची तारीख जवळ आली आहे.\n\n` +
      `Policy Number: ${policy.policyNumber}\n` +
      `Company: ${policy.company}\n` +
      `Policy End Date: ${policy.endDate || '-'}\n\n` +
      `कृपया आपली Policy वेळेत Renew करून घ्यावी.\n\n` +
      `Sanvi Insurance Consultancy`

    window.open(
      `https://wa.me/${phone}?text=${encodeURIComponent(message)}`,
      '_blank'
    )
  }}
>
  WhatsApp Renewal Reminder
</button>
                      </div>
                    ))}

                  {policies.filter(policy =>
                    policy.customerName === selectedCustomer.name
                  ).length === 0 && (
                      <p>No policies found for this customer.</p>
                    )}
                  <hr />

                  <h3>Add Customer Payment</h3>

                  <form onSubmit={savePayment} className="policy-form">
                    <div className="form-grid">
                      <Field
                        label="Payment Amount (₹)"
                        type="number"
                        value={paymentForm.amount}
                        onChange={v => setPaymentForm({
                          ...paymentForm,
                          amount: v
                        })}
                        required
                      />

                      <Field
                        label="Payment Date"
                        type="date"
                        value={paymentForm.paymentDate}
                        onChange={v => setPaymentForm({
                          ...paymentForm,
                          paymentDate: v
                        })}
                        required
                      />

                      <label>
                        Payment Mode
                        <select
                          value={paymentForm.paymentMode}
                          onChange={e => setPaymentForm({
                            ...paymentForm,
                            paymentMode: e.target.value
                          })}
                        >
                          <option value="Cash">Cash</option>
                          <option value="UPI">UPI</option>
                          <option value="Bank Transfer">Bank Transfer</option>
                          <option value="Cheque">Cheque</option>
                        </select>
                      </label>

                      <Field
                        label="Notes"
                        value={paymentForm.notes}
                        onChange={v => setPaymentForm({
                          ...paymentForm,
                          notes: v
                        })}
                      />
                    </div>

                    <button className="primary" disabled={saving}>
                      {saving ? 'Saving...' : 'Save Payment'}
                    </button>
                  </form>

{lastPaymentReceipt && (
  <button
    className="primary"
    type="button"
    onClick={() => handleDownloadReceipt()}
  >
    Download Payment Receipt PDF
  </button>
)}

<hr />

<h3>Payment History</h3>

<h3>
  Total Paid: ₹
  {payments
    .filter(p => String(p.customerId) === String(selectedCustomer.id))
    .reduce((total, p) => total + Number(p.amount || 0), 0)
    .toLocaleString('en-IN')}
</h3>

{payments
  .filter(p => String(p.customerId) === String(selectedCustomer.id))
  .sort((a, b) =>
    (b.paymentDate || '').localeCompare(a.paymentDate || '')
  )
  .map(payment => (
    <div className="customer-card" key={payment.id}>

      <p><b>Receipt Number:</b> 
        {payment.receiptNumber
          ? `SIC-${String(payment.receiptNumber).padStart(3, '0')}`
          : 'Not Available'}
      </p>

      <p><b>Amount:</b> ₹{payment.amount}</p>

      <p><b>Date:</b> {payment.paymentDate || '-'}</p>

      <p><b>Mode:</b> {payment.paymentMode || '-'}</p>

      <p><b>Notes:</b> {payment.notes || '-'}</p>

      <button
        type="button"
        className="primary"
        disabled={!payment.receiptNumber}
        onClick={() => handleDownloadReceipt(payment)}
      >
        Download Receipt PDF
      </button>

    </div>
  ))}

{payments.filter(
  p => String(p.customerId) === String(selectedCustomer.id)
).length === 0 && (
  <p>No payment history found.</p>
)}

                </div>
              </div>
            )}
            <div className="card-grid">

              {filteredPolicies.map(policy => (
                <div className="customer-card" key={policy.id}>

                  <h3>{policy.customerName}</h3>
                  <p>Policy No: {policy.policyNumber}</p>
                  <p>Company: {policy.company}</p>
                  <p>Type: {policy.type}</p>
                  <p>Premium: ₹{Number(policy.premium || 0).toLocaleString('en-IN')}</p>
                  <p>Commission: ₹{Number(policy.commission || 0).toLocaleString('en-IN')}</p>
                  <p>Expiry: {policy.endDate || '-'}</p>

                  {role === 'owner' && (
  <>
    <button
      className="primary"
      onClick={() => editPolicy(policy)}
    >
      Edit Policy
    </button>

    <button
      className="danger"
      onClick={() => removePolicy(policy.id)}
    >
      <Trash2 size={16} />
      Delete Policy
    </button>
  </>
)}

                </div>
              ))}

            </div>

            {filteredPolicies.length === 0 && (
              <p>No policies found.</p>
            )}

          </section>
        )}

        {/* EMPLOYEES */}
{activeView === 'reports' && role === 'owner' && (
  <section className="content-section">
    <div className="content-card reports-card">
      <h2>Premium & Commission Report</h2>
{role === 'owner' && (
  <div
  className="content-card dashboard-filter-card"
  style={{
    background: '#ffffff',
    border: '2px solid #d4a84f',
    borderTop: '5px solid #d4a84f',
    borderRadius: '16px'
  }}
>
    <h3>Employee Performance Report</h3>

        <div className="table-responsive">
    <table>
      <thead>
        <tr>
          <th>Employee</th>
          <th>Customers</th>
          <th>Policies</th>
          <th>Premium</th>
          <th>Commission</th>
          <th>
  {reportType === 'yearly'
    ? 'Yearly Premium'
    : reportType === 'custom'
      ? 'Period Premium'
      : 'Monthly Premium'}
</th>
<th>
  {reportType === 'yearly'
    ? 'Yearly Target'
    : reportType === 'custom'
      ? 'Period Target'
      : 'Monthly Target'}
</th>
          <th>Achievement</th>
        </tr>
      </thead>

      <tbody>
        {employeeReportRows.map(emp => (
          <tr key={emp.uid}>
            <td>{emp.name}</td>
            <td>{emp.customers}</td>
            <td>{emp.policies}</td>
            <td>₹{emp.premium.toLocaleString('en-IN')}</td>
            <td>₹{emp.commission.toLocaleString('en-IN')}</td>
            <td>₹{emp.periodPremium.toLocaleString('en-IN')}</td>
<td>₹{emp.periodTarget.toLocaleString('en-IN')}</td>
            <td>
              <div className="achievement-info">
                <strong>{emp.achievement.toFixed(1)}%</strong>
                <div className="achievement-track">
                  <div
                    className="achievement-fill"
                    style={{ width: `${emp.achievement}%` }}
                  />
                </div>
              </div>
            </td>
          </tr>
        ))}
      </tbody>
        </table>
    </div>
  </div>
)}
      <div className="report-filters">
        <label>Report Type</label>
        <select
          value={reportType}
          onChange={e => setReportType(e.target.value)}
        >
          <option value="monthly">Monthly</option>
          <option value="yearly">Yearly</option>
          <option value="custom">Custom Date</option>
        </select>

        {reportType === 'monthly' && (
          <>
            <label>Month</label>
            <select
              value={reportMonth}
              onChange={e => setReportMonth(Number(e.target.value))}
            >
              {Array.from({ length: 12 }, (_, i) => (
                <option key={i + 1} value={i + 1}>
                  {new Date(2000, i, 1).toLocaleString('en-IN', { month: 'long' })}
                </option>
              ))}
            </select>
          </>
        )}

        {reportType !== 'custom' && (
          <>
            <label>Year</label>
            <select
              value={reportYear}
              onChange={e => setReportYear(Number(e.target.value))}
            >
              {Array.from({ length: 7 }, (_, i) => new Date().getFullYear() - 5 + i).map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </>
        )}

        {reportType === 'custom' && (
          <>
            <label>Start Date</label>
            <input
              type="date"
              value={customStartDate}
              onChange={e => setCustomStartDate(e.target.value)}
            />

            <label>End Date</label>
            <input
              type="date"
              value={customEndDate}
              onChange={e => setCustomEndDate(e.target.value)}
            />
          </>
        )}
      </div>

<div className="report-summary">

  <div className="report-mini-stat">
    <FileText size={22} />
    <span>Total Policies</span>
    <strong>{reportPolicies.length}</strong>
  </div>

  <div className="report-mini-stat">
    <IndianRupee size={22} />
    <span>Total Premium</span>
    <strong>₹{Number(reportPremium || 0).toLocaleString('en-IN')}</strong>
  </div>

  <div className="report-mini-stat">
    <IndianRupee size={22} />
    <span>Total Commission</span>
    <strong>₹{Number(reportCommission || 0).toLocaleString('en-IN')}</strong>
  </div>

</div>

      <hr />
      <hr />

      
      <h2>Employee-wise Detailed Report</h2>

      {employeeReportRows.map(emp => (
        <div key={emp.uid} className="content-card">
          <h3>{emp.name}</h3>

          
<div className="report-mini-stats">

  <div className="report-mini-stat">
    <Users size={18} />
    <span>Total Customers</span>
    <strong>{emp.customers}</strong>
  </div>

</div>


<div className="report-mini-stats">

  <div className="report-mini-stat">
    <ShieldPlus size={18} />
    <span>Total Policies</span>
    <strong>{emp.policies}</strong>
  </div>

  <div className="report-mini-stat">
    <IndianRupee size={18} />
    <span>Total Premium</span>
    <strong>₹{emp.premium.toLocaleString('en-IN')}</strong>
  </div>

  <div className="report-mini-stat">
    <IndianRupee size={18} />
    <span>Total Commission</span>
    <strong>₹{emp.commission.toLocaleString('en-IN')}</strong>
  </div>

</div>



<h4>
  {reportType === 'yearly'
    ? 'Yearly Sales Target'
    : reportType === 'custom'
      ? 'Custom Period Sales Target'
      : 'Monthly Sales Target'}
</h4>

<p>Target: ₹{emp.periodTarget.toLocaleString('en-IN')}</p>
<p>Achieved: ₹{emp.periodPremium.toLocaleString('en-IN')}</p>
<p>Achievement: {emp.achievement.toFixed(1)}%</p>
<p>Remaining: ₹{emp.remainingTarget.toLocaleString('en-IN')}</p>

<h4>
  Status: {emp.periodPremium >= emp.periodTarget
    ? 'Target Achieved'
    : 'Target Pending'}
</h4>

{/* EMPLOYEE MONTH-WISE PERFORMANCE */}
<h4>Month-wise Performance ({reportYear})</h4>

<div className="table-container">
  <table>
    <thead>
      <tr>
        <th>Month</th>
        <th>Premium</th>
        <th>Target</th>
        <th>Achievement</th>
        <th>Status</th>
      </tr>
    </thead>

    <tbody>
      {Array.from({ length: 12 }, (_, monthIndex) => {
        const monthNames = [
          'January', 'February', 'March',
          'April', 'May', 'June',
          'July', 'August', 'September',
          'October', 'November', 'December'
        ]

        const monthPolicies = policies.filter(policy => {
          if (policy.assignedTo !== emp.uid || !policy.startDate) {
            return false
          }

          let date

          if (/^\d{2}-\d{2}-\d{4}$/.test(policy.startDate)) {
            const [day, month, year] = policy.startDate.split('-').map(Number)
            date = new Date(year, month - 1, day)
          } else {
            date = new Date(policy.startDate)
          }

          return (
            !isNaN(date.getTime()) &&
            date.getMonth() === monthIndex &&
            date.getFullYear() === Number(reportYear)
          )
        })

        const premium = monthPolicies.reduce(
          (sum, policy) => sum + Number(policy.premium || 0),
          0
        )

        const target = Number(
          employeeReports.find(item => item.uid === emp.uid)?.monthlyTarget || 100000
        )

        const achievement = target > 0
          ? (premium / target) * 100
          : 0

        return (
          <tr key={monthIndex}>
            <td>{monthNames[monthIndex]}</td>
            <td>₹{premium.toLocaleString('en-IN')}</td>
            <td>₹{target.toLocaleString('en-IN')}</td>
            <td>{achievement.toFixed(1)}%</td>
            <td>
              {premium >= target ? 'Target Achieved' : 'Pending'}
            </td>
          </tr>
        )
      })}
    </tbody>
  </table>
</div>
          <h4>Policy Details</h4>

          {policies
            .filter(policy => policy.assignedTo === emp.uid)
            .map(policy => (
              <div className="list-row" key={policy.id}>
                <div>
                  <b>{policy.customerName}</b>
                  <p>Policy No: {policy.policyNumber}</p>
                  <p>Company: {policy.company}</p>
                  <p>Start Date: {policy.startDate || '-'}</p>
                  <p>End Date: {policy.endDate || '-'}</p>
                </div>

                <div>
                  <p>Premium: ₹{Number(policy.premium || 0).toLocaleString('en-IN')}</p>
                  <p>Commission: ₹{Number(policy.commission || 0).toLocaleString('en-IN')}</p>
                </div>
              </div>
            ))}

          {emp.policies === 0 && (
            <p>No policies available.</p>
          )}
                    <div className="report-actions">
            <button
              className="primary"
              onClick={() => handleEmployeeExcelExport(emp)}
            >
              Export Excel
            </button>

            <button
              className="primary"
              onClick={() => handleEmployeePDFExport(emp)}
            >
              Download PDF
            </button>
          </div>
        </div>
      ))}
      <div className="report-actions">
  <button
    className="primary"
    onClick={handleAllEmployeesExcelExport}
  >
    Export All Employees Excel
  </button>

  <button
    className="primary"
    onClick={handleAllEmployeesPDFExport}
  >
    Download All Employees PDF
  </button>
</div>

    </div>
  </section>
)}
        {activeView === 'backup' && role === 'owner' && (
  <section className="content-section">
    <div className="content-card dashboard-followups-card">
      <h2>Backup & Restore</h2>

      <h3>Create Backup</h3>
      <button className="primary" onClick={handleCreateBackup}>
        Create Backup
      </button>
      {backupMessage && <p>{backupMessage}</p>}

      <hr />

      <h3>Restore Backup</h3>
      <button className="primary" onClick={handleLoadBackups}>
        Load Backup Files
      </button>

      <select
        value={selectedBackup}
        onChange={e => setSelectedBackup(e.target.value)}
      >
        <option value="">Select Backup File</option>
        {backupFiles.map(file => (
          <option key={file} value={file}>{file}</option>
        ))}
      </select>

      <button
        className="danger"
        onClick={handleRestoreBackup}
        disabled={!selectedBackup}
      >
        Restore Backup
      </button>

      {restoreMessage && <p>{restoreMessage}</p>}
    </div>
  </section>
)}
        {activeView === 'employees' && role === 'owner' && (
          <section className="content-card">

            <div className="section-heading">
              <div>
                <h2>Employee Management</h2>
                <p>Maximum 10 employees allowed</p>
              </div>
              <button
  type="button"
  className="employee-back-btn"
  onClick={() => setActiveView('dashboard')}
>
  <ArrowLeft size={17} />
  Back to Dashboard
</button>

              <button
                className="primary"
                onClick={() => setShowEmployeeForm(!showEmployeeForm)}
                disabled={employees.length >= 10}
              >
                <Plus size={17} />
                Add Employee
              </button>
            </div>

            {showEmployeeForm && (
              <form
                className="policy-form"
                onSubmit={handleAddEmployee}
              >

                <h3>New Employee</h3>

                <div className="form-grid">

                  <Field
                    label="Employee Name"
                    value={employeeForm.name}
                    onChange={v => setEmployeeForm({
                      ...employeeForm,
                      name: v
                    })}
                    required
                  />

                  <Field
  label="Mobile Number"
  value={employeeForm.mobile}
  onChange={v => setEmployeeForm({
    ...employeeForm,
    mobile: v
  })}
/>

                  <Field
                    label="Email Address"
                    type="email"
                    value={employeeForm.email}
                    onChange={v => setEmployeeForm({
                      ...employeeForm,
                      email: v
                    })}
                    required
                  />
<Field
  label="Password"
  type="password"
  value={employeeForm.password}
  onChange={v => setEmployeeForm({
    ...employeeForm,
    password: v
  })}
  required
/>


                </div>

                <button className="primary" disabled={saving}>
                  {saving ? 'Creating...' : 'Create Employee'}
                </button>

              </form>
            )}

            <div className="card-grid">

              {employees.map((emp, index) => (
                <div className="customer-card" key={emp.uid || index}>

                  <h3>{emp.name || 'Employee'}</h3>
                  <p>Email: {emp.email}</p>
                  <div className="employee-action-buttons">

  <button
    type="button"
    className="employee-edit-btn"
    onClick={() => handleEditEmployee(emp)}
  >
    <Pencil size={16} />
    Edit Employee
  </button>

  <button
    type="button"
    className="employee-delete-btn"
    onClick={() => handleDeleteEmployee(emp)}
  >
    <Trash2 size={16} />
    Delete Employee
  </button>

</div>
                  <p>Mobile: {emp.mobile || '-'}</p>
                  {editingEmployee === emp.uid && (
  <div className="employee-edit-form">
    <h4>Edit Employee Details</h4>

    <Field
      label="Employee Name"
      value={editEmployeeForm.name}
      onChange={v =>
        setEditEmployeeForm(prev => ({
          ...prev,
          name: v
        }))
      }
      required
    />

    <Field
      label="Mobile Number"
      value={editEmployeeForm.mobile}
      onChange={v =>
        setEditEmployeeForm(prev => ({
          ...prev,
          mobile: v
        }))
      }
    />

    <div className="employee-action-buttons">
      <button
        type="button"
        className="employee-edit-btn"
        onClick={() => handleSaveEmployeeEdit(emp)}
      >
        Save Changes
      </button>

      <button
        type="button"
        className="employee-delete-btn"
        onClick={() => setEditingEmployee(null)}
      >
        Cancel
      </button>
    </div>
  </div>
)}

                  <p>
                    Status: {emp.active ? 'Active' : 'Inactive'}
                  </p>
<p>
  Monthly Target: ₹{Number(emp.monthlyTarget || 100000).toLocaleString('en-IN')}
</p>

<Field
  label="Change Monthly Target (₹)"
  type="number"
  value={targetInputs[emp.uid] ?? String(emp.monthlyTarget || 100000)}
  onChange={v =>
    setTargetInputs(prev => ({
      ...prev,
      [emp.uid]: v
    }))
  }
/>

<button
  className="primary"
  onClick={() => handleUpdateEmployeeTarget(emp)}
>
  Save Target
</button>
<div className="employee-password-actions">

  <button
    className="primary"
    onClick={() => handleEmployeePassword(emp, 'change')}
  >
    Change Password
  </button>

  <button
    className="danger"
    onClick={() => handleEmployeePassword(emp, 'reset')}
  >
    Reset Password
  </button>

</div>
                  <button
                    className={emp.active ? 'danger' : 'primary'}
                    onClick={() => handleEmployeeStatus(emp)}
                  >
                    {emp.active ? 'Deactivate' : 'Activate'}
                  </button>

                </div>
              ))}

            </div>

            {employees.length === 0 && (
              <p>No employees available.</p>
            )}

          </section>
        )}

        <footer>
          Sanvi Insurance Consultancy · Secure workspace
        </footer>

      </main>
    </div>
  )
}

// STAT CARD
function Stat({ icon, label, value, onClick }) {
  return (
    <div className="stat-card">
      <div className="stat-icon">{icon}</div>

      <div>
        <p>{label}</p>
        <strong>{value}</strong>
      </div>

      {onClick && (
        <button
          type="button"
          className="stat-card-arrow"
          onClick={onClick}
          aria-label={`Open ${label}`}
        >
          ›
        </button>
      )}
    </div>
  )
}

// INPUT FIELD
function Field({
  label,
  value,
  onChange,
  type = 'text',
  required = false
}) {
  return (
    <label>
      {label}

      <input
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        required={required}
      />
    </label>
  )
}

// SEARCH BOX
function SearchBox({ value, onChange, placeholder }) {
  return (
    <div className="search">
      <Search size={17} />
      <input
        placeholder={placeholder}
        value={value}
        onChange={e => onChange(e.target.value)}
      />
    </div>
  )
}
