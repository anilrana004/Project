const express = require('express');
const multer = require('multer');
const csv = require('csv-parser');
const XLSX = require('xlsx');
const fs = require('fs');
const path = require('path');
const { adminAuth } = require('../middleware/auth');
const Agent = require('../models/Agent');
const List = require('../models/List');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'uploads/';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({
  storage: storage,
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['text/csv', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'application/vnd.ms-excel'];
    const allowedExtensions = ['.csv', '.xlsx', '.xls'];
    
    const fileExtension = path.extname(file.originalname).toLowerCase();
    
    if (allowedTypes.includes(file.mimetype) || allowedExtensions.includes(fileExtension)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only CSV, XLSX, and XLS files are allowed.'), false);
    }
  },
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  }
});

// Upload and distribute CSV/Excel file
router.post('/upload', adminAuth, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const fileName = req.file.originalname;
    const filePath = req.file.path;
    const fileExtension = path.extname(fileName).toLowerCase();

    let data = [];

    // Parse file based on extension
    if (fileExtension === '.csv') {
      data = await parseCSV(filePath);
    } else if (fileExtension === '.xlsx' || fileExtension === '.xls') {
      data = await parseExcel(filePath);
    }

    // Validate data structure
    if (!validateDataStructure(data)) {
      // Clean up uploaded file
      fs.unlinkSync(filePath);
      return res.status(400).json({ 
        message: 'Invalid file format. File must contain FirstName, Phone, and Notes columns.' 
      });
    }

    // Get active agents
    const agents = await Agent.find({ isActive: true });
    if (agents.length === 0) {
      // Clean up uploaded file
      fs.unlinkSync(filePath);
      return res.status(400).json({ message: 'No active agents found. Please add agents first.' });
    }

    // Distribute data among agents
    const distributedData = distributeDataAmongAgents(data, agents);

    // Save distributed data to database
    const savedLists = [];
    for (const agentData of distributedData) {
      for (const item of agentData.items) {
        const listItem = new List({
          firstName: item.FirstName,
          phone: item.Phone,
          notes: item.Notes || '',
          agentId: agentData.agentId,
          fileName: fileName
        });
        savedLists.push(await listItem.save());
      }
    }

    // Clean up uploaded file
    fs.unlinkSync(filePath);

    res.json({
      message: 'File uploaded and distributed successfully',
      totalItems: data.length,
      distributedTo: agents.length,
      fileName: fileName
    });

  } catch (error) {
    console.error('Upload error:', error);
    
    // Clean up uploaded file if it exists
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    
    res.status(500).json({ message: 'Error processing file: ' + error.message });
  }
});

// Get all distributed lists
router.get('/', adminAuth, async (req, res) => {
  try {
    const lists = await List.find()
      .populate('agentId', 'name email')
      .sort({ uploadDate: -1 });

    res.json(lists);
  } catch (error) {
    console.error('Get lists error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get lists by agent
router.get('/agent/:agentId', adminAuth, async (req, res) => {
  try {
    const agentId = req.params.agentId;
    
    const lists = await List.find({ agentId })
      .populate('agentId', 'name email')
      .sort({ uploadDate: -1 });

    res.json(lists);
  } catch (error) {
    console.error('Get agent lists error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get lists by file name
router.get('/file/:fileName', adminAuth, async (req, res) => {
  try {
    const fileName = req.params.fileName;
    
    const lists = await List.find({ fileName })
      .populate('agentId', 'name email')
      .sort({ uploadDate: -1 });

    res.json(lists);
  } catch (error) {
    console.error('Get file lists error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Helper function to parse CSV
async function parseCSV(filePath) {
  return new Promise((resolve, reject) => {
    const results = [];
    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (data) => results.push(data))
      .on('end', () => resolve(results))
      .on('error', reject);
  });
}

// Helper function to parse Excel
async function parseExcel(filePath) {
  try {
    const workbook = XLSX.readFile(filePath);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(worksheet);
    return data;
  } catch (error) {
    throw new Error('Error parsing Excel file: ' + error.message);
  }
}

// Helper function to validate data structure
function validateDataStructure(data) {
  if (!Array.isArray(data) || data.length === 0) {
    return false;
  }

  const firstRow = data[0];
  const requiredColumns = ['FirstName', 'Phone'];
  
  return requiredColumns.every(column => firstRow.hasOwnProperty(column));
}

// Helper function to distribute data among agents
function distributeDataAmongAgents(data, agents) {
  const distribution = [];
  const itemsPerAgent = Math.floor(data.length / agents.length);
  const remainingItems = data.length % agents.length;

  let currentIndex = 0;

  for (let i = 0; i < agents.length; i++) {
    const agentId = agents[i]._id;
    const itemCount = itemsPerAgent + (i < remainingItems ? 1 : 0);
    const items = data.slice(currentIndex, currentIndex + itemCount);

    distribution.push({
      agentId,
      items
    });

    currentIndex += itemCount;
  }

  return distribution;
}

module.exports = router;
