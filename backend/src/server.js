const express = require('express');
const cors = require('cors');
const axios = require('axios');

const app = express();
const PORT = 8001;
const PYTHON_SERVICE_URL = 'http://localhost:5000';

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'healthy', service: 'node-api-gateway' });
});

app.get('/api/materials', async (req, res) => {
  try {
    const response = await axios.get(`${PYTHON_SERVICE_URL}/materials`);
    res.json(response.data);
  } catch (error) {
    console.error('Error fetching materials:', error.message);
    res.status(500).json({ error: 'Failed to fetch materials' });
  }
});

app.post('/api/calculate', async (req, res) => {
  try {
    const { matrix, reinforcement, volumeRatio } = req.body;
    
    if (!matrix || !reinforcement || volumeRatio === undefined) {
      return res.status(400).json({
        error: 'Missing required parameters: matrix, reinforcement, volumeRatio'
      });
    }

    const response = await axios.post(`${PYTHON_SERVICE_URL}/calculate`, {
      matrix,
      reinforcement,
      volumeRatio
    });

    res.json(response.data);
  } catch (error) {
    console.error('Error calculating properties:', error.message);
    if (error.response) {
      res.status(error.response.status).json(error.response.data);
    } else {
      res.status(500).json({ error: 'Calculation service unavailable' });
    }
  }
});

app.listen(PORT, () => {
  console.log(`Node.js API Gateway running on http://localhost:${PORT}`);
  console.log(`Python service expected at ${PYTHON_SERVICE_URL}`);
});
