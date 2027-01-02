const express = require('express')
const cors = require('cors')
require('dotenv').config()
const fs = require('fs')
const path = require('path')
const cron = require('node-cron')
const { initializeApp, cert } = require('firebase-admin/app')
const { getFirestore, Timestamp } = require('firebase-admin/firestore')
const { getAuth } = require('firebase-admin/auth')

const serviceAccount = require(
  process.env.FIREBASE_SERVICE_ACCOUNT_PATH || './serviceAccountKey.json.json'
)

initializeApp({
  credential: cert(serviceAccount)
})

const db = getFirestore()
const auth = getAuth()
// FIRESTORE TIMESTAMP RESTORE FUNCTION

function convertTimestamps(value) {
  if (Array.isArray(value)) {
    return value.map(item => convertTimestamps(item))
  }

  if (value && typeof value === 'object') {
    if (
      Number.isInteger(value._seconds) &&
      Number.isInteger(value._nanoseconds)
    ) {
      return new Timestamp(
        value._seconds,
        value._nanoseconds
      )
    }

    const converted = {}

    for (const key in value) {
      converted[key] = convertTimestamps(value[key])
    }

    return converted
  }

  return value
}
// AUTOMATIC BACKUP FUNCTION

async function createBackup() {
  try {
    const customersSnapshot = await db.collection('customers').get()
    const policiesSnapshot = await db.collection('policies').get()
    const employeesSnapshot = await db.collection('users')
      .where('role', '==', 'employee')
      .get()
console.log('Employees found for backup:', employeesSnapshot.size)
    const backupData = {
      backupDate: new Date().toISOString(),

      customers: customersSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })),

      policies: policiesSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })),

      employees: employeesSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }))
    }

    const backupFolder = path.join(__dirname, 'backups')

    if (!fs.existsSync(backupFolder)) {
      fs.mkdirSync(backupFolder, { recursive: true })
    }

    const fileName = `Sanvi_Backup_${new Date()
      .toISOString()
      .replace(/[:.]/g, '-')}.json`

    const filePath = path.join(backupFolder, fileName)

    fs.writeFileSync(
      filePath,
      JSON.stringify(backupData, null, 2)
    )

    console.log('Backup created successfully:', fileName)

  } catch (error) {
    console.error('Backup failed:', error)
  }
}
// DAILY BACKUP AT 2:00 AM


const app = express()
const BACKUP_FOLDER = path.join(__dirname, 'backups')
const corsOptions = {
  origin: [
    'http://localhost:5175',
    'http://127.0.0.1:5175',
    'http://localhost:5174',
    'http://127.0.0.1:5174',
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://192.168.1.9:5173',
    'https://sanvi-insurance-consultancy.vercel.app'
  ],
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  optionsSuccessStatus: 204
}

app.use(cors(corsOptions))
app.options(/.*/, cors(corsOptions))

app.use(express.json())
async function verifyOwner(req, res, next) {
  try {
    const header = req.headers.authorization

    if (!header || !header.startsWith('Bearer ')) {
      return res.status(401).json({
        error: 'Login required'
      })
    }

    const token = header.split(' ')[1]
    const decoded = await auth.verifyIdToken(token)

    const userDoc = await db.collection('users')
      .doc(decoded.uid)
      .get()

    if (!userDoc.exists ||
        userDoc.data().role !== 'owner' ||
        userDoc.data().active !== true) {
      return res.status(403).json({
        error: 'Owner access denied'
      })
    }

    req.owner = decoded
    next()

  } catch (error) {
    return res.status(401).json({
      error: 'Invalid login token'
    })
  }
}
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Sanvi Insurance Consultancy API is running'
  })
})
app.get('/api/owner-check', verifyOwner, (req, res) => {
  res.json({
    success: true,
    message: 'Owner verified successfully'
  })
})
let employeeCreationRunning = false

app.post('/api/employees', verifyOwner, async (req, res) => {
  if (employeeCreationRunning) {
    return res.status(409).json({
      error: 'Please try again shortly'
    })
  }

  employeeCreationRunning = true
  let newUser = null

  try {
    const { name, email, mobile, password } = req.body

    if (
      typeof name !== 'string' ||
      typeof email !== 'string' ||
      typeof mobile !== 'string' ||
      typeof password !== 'string' ||
      !name.trim() ||
      !email.trim() ||
      !/^[0-9]{10}$/.test(mobile) ||
      password.length < 8
    ) {
      return res.status(400).json({
        error: 'Valid name, email, 10-digit mobile and 8-character password required'
      })
    }

    const employeesSnapshot = await db.collection('users')
      .where('role', '==', 'employee')
      .get()

    const activeEmployees = employeesSnapshot.size

    if (activeEmployees >= 10) {
      return res.status(400).json({
        error: 'Maximum 10 employees allowed'
      })
    }

    newUser = await auth.createUser({
      email: email.trim().toLowerCase(),
      password,
      displayName: name.trim(),
      disabled: false
    })

    await db.collection('users').doc(newUser.uid).set({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      mobile,
      role: 'employee',
      active: true,
      createdAt: require('firebase-admin/firestore').FieldValue.serverTimestamp()
    })

    res.status(201).json({
      success: true,
      message: 'Employee created successfully',
      employee: {
        uid: newUser.uid,
        name: name.trim(),
        email: email.trim().toLowerCase()
      }
    })

  } catch (error) {
    if (newUser) {
      await auth.deleteUser(newUser.uid).catch(() => {})
    }

    console.error('Employee creation error:', error.message)

    res.status(400).json({
      error: error.message
    })

  } finally {
    employeeCreationRunning = false
  }
})
app.post('/api/backup', verifyOwner, async (req, res) => {
  try {
    await createBackup()

    res.json({
      success: true,
      message: 'Backup completed successfully'
    })
  } catch (error) {
    res.status(500).json({
      error: 'Backup failed'
    })
  }
})  
// SAFE BACKUP RESTORE API
// LIST AVAILABLE BACKUP FILES

app.get('/api/backups', verifyOwner, (req, res) => {
  try {
    if (!fs.existsSync(BACKUP_FOLDER)) {
      return res.json({ backups: [] })
    }

    const backups = fs.readdirSync(BACKUP_FOLDER)
      .filter(file => file.endsWith('.json'))
      .sort()
      .reverse()

    res.json({ backups })
  } catch (error) {
    console.error('Backup list error:', error)
    res.status(500).json({
      error: 'Unable to load backup files'
    })
  }
})
app.post('/api/restore', verifyOwner, async (req, res) => {
  try {
    const { fileName } = req.body

    if (
      typeof fileName !== 'string' ||
      path.basename(fileName) !== fileName ||
      !fileName.endsWith('.json')
    ) {
      return res.status(400).json({
        error: 'Invalid backup file name'
      })
    }

    const filePath = path.join(BACKUP_FOLDER, fileName)

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        error: 'Backup file not found'
      })
    }

    const backupData = JSON.parse(
      fs.readFileSync(filePath, 'utf8')
    )

    if (
      !Array.isArray(backupData.customers) ||
      !Array.isArray(backupData.policies) ||
      !Array.isArray(backupData.employees)
    ) {
      return res.status(400).json({
        error: 'Invalid backup data'
      })
    }

    let restoredCustomers = 0
    let restoredPolicies = 0
    let restoredEmployees = 0

    // RESTORE CUSTOMERS
    for (const item of backupData.customers) {
      if (!item.id) continue

      const ref = db.collection('customers').doc(item.id)
      const existing = await ref.get()

      if (!existing.exists) {
        const { id, ...data } = item
        await ref.create(convertTimestamps(data))
        restoredCustomers++
      }
    }

    // RESTORE POLICIES
    for (const item of backupData.policies) {
      if (!item.id) continue

      const ref = db.collection('policies').doc(item.id)
      const existing = await ref.get()

      if (!existing.exists) {
        const { id, ...data } = item
        await ref.create(convertTimestamps(data))
        restoredPolicies++
      }
    }

    // RESTORE EMPLOYEES
    for (const item of backupData.employees) {
      if (!item.id || item.role !== 'employee') continue

      const ref = db.collection('users').doc(item.id)
      const existing = await ref.get()

      if (!existing.exists) {
        const { id, ...data } = item
        await ref.create(convertTimestamps(data))
        restoredEmployees++
      }
    }

    res.json({
      success: true,
      restoredCustomers,
      restoredPolicies,
      restoredEmployees,
      message: 'Restore completed successfully. Existing records were not overwritten.'
    })

  } catch (error) {
    console.error('Restore error:', error)

    res.status(500).json({
      error: 'Restore failed'
    })
  }
})


const PORT = process.env.PORT || 5000
app.get('/api/employees', verifyOwner, async (req, res) => {
  try {
    const snapshot = await db.collection('users')
      .where('role', '==', 'employee')
      .get()

    const employees = snapshot.docs.map(doc => ({
  uid: doc.id,
  name: doc.data().name,
  email: doc.data().email,
  mobile: doc.data().mobile,
  active: doc.data().active,
  monthlyTarget: doc.data().monthlyTarget || 100000
}))

    res.json({
      success: true,
      employees
    })

  } catch (error) {
    console.error(error)
    res.status(500).json({
      error: 'Unable to load employees'
    })
  }
})
// Activate / Deactivate Employee API

app.patch('/api/employees/:uid/status', verifyOwner, async (req, res) => {
  try {
    const { uid } = req.params
    const { active } = req.body

    if (typeof active !== 'boolean') {
      return res.status(400).json({
        error: 'Invalid employee status'
      })
    }

    const employeeRef = db.collection('users').doc(uid)
    const employeeDoc = await employeeRef.get()

    if (!employeeDoc.exists || employeeDoc.data().role !== 'employee') {
      return res.status(404).json({
        error: 'Employee not found'
      })
    }

    await employeeRef.update({ active })

    res.json({
      success: true,
      message: active
        ? 'Employee activated successfully'
        : 'Employee deactivated successfully'
    })

  } catch (error) {
    console.error('Employee status update error:', error)

    res.status(500).json({
      error: 'Unable to update employee status'
    })
  }
})

// Update Employee Monthly Target API
app.patch('/api/employees/:uid/target', verifyOwner, async (req, res) => {
  try {
    const { uid } = req.params
    const monthlyTarget = Number(req.body.monthlyTarget)

    if (!Number.isFinite(monthlyTarget) || monthlyTarget <= 0) {
      return res.status(400).json({
        error: 'Please enter a valid monthly target'
      })
    }

    const employeeRef = db.collection('users').doc(uid)
    const employeeDoc = await employeeRef.get()

    if (!employeeDoc.exists || employeeDoc.data().role !== 'employee') {
      return res.status(404).json({
        error: 'Employee not found'
      })
    }

    await employeeRef.update({
      monthlyTarget
    })

    res.json({
      success: true,
      message: 'Employee target updated successfully',
      monthlyTarget
    })

  } catch (error) {
    console.error('Employee target update error:', error)

    res.status(500).json({
      error: 'Unable to update employee target'
    })
  }
})
// CHANGE EMPLOYEE PASSWORD
app.patch('/api/employees/:uid/password', verifyOwner, async (req, res) => {
  try {
    const { uid } = req.params
    const { newPassword } = req.body

    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({
        error: 'Password must be at least 6 characters'
      })
    }

    const employeeDoc = await db.collection('users').doc(uid).get()

    if (!employeeDoc.exists || employeeDoc.data().role !== 'employee') {
      return res.status(404).json({
        error: 'Employee not found'
      })
    }

    await auth.updateUser(uid, {
      password: newPassword
    })

    res.json({
      success: true,
      message: 'Employee password updated successfully'
    })

  } catch (error) {
    console.error('Employee password update error:', error)

    res.status(500).json({
      error: error.message || 'Unable to update employee password'
    })
  }
})
// EDIT EMPLOYEE DETAILS API
app.patch('/api/employees/:uid', verifyOwner, async (req, res) => {
  try {
    const { uid } = req.params
    const { name, mobile } = req.body

    if (!name || !name.trim()) {
      return res.status(400).json({
        error: 'Employee name is required'
      })
    }

    const employeeRef = db.collection('users').doc(uid)
    const employeeDoc = await employeeRef.get()

    if (!employeeDoc.exists || employeeDoc.data().role !== 'employee') {
      return res.status(404).json({
        error: 'Employee not found'
      })
    }

    await employeeRef.update({
      name: name.trim(),
      mobile: mobile || ''
    })

    res.json({
      success: true,
      message: 'Employee details updated successfully'
    })

  } catch (error) {
    console.error('Employee edit error:', error)

    res.status(500).json({
      error: 'Unable to update employee details'
    })
  }
})

// DELETE EMPLOYEE API
app.delete('/api/employees/:uid', verifyOwner, async (req, res) => {
  try {
    const { uid } = req.params

    const employeeRef = db.collection('users').doc(uid)
    const employeeDoc = await employeeRef.get()

    if (!employeeDoc.exists || employeeDoc.data().role !== 'employee') {
      return res.status(404).json({
        error: 'Employee not found'
      })
    }

    await auth.deleteUser(uid)
    await employeeRef.delete()

    res.json({
      success: true,
      message: 'Employee deleted successfully'
    })

  } catch (error) {
    console.error('Employee delete error:', error)

    res.status(500).json({
      error: error.message || 'Unable to delete employee'
    })
  }
})
// BACKEND HEALTH CHECK
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Sanvi Insurance Backend is running'
  })
})
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`)
})