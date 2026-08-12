const cds = require('@sap/cds');
const multer = require('multer');
const axios = require('axios');
const FormData = require('form-data');
const express = require('express');
const { getDestination } = require('@sap-cloud-sdk/connectivity');

const upload = multer({ storage: multer.memoryStorage() });

module.exports = cds.service.impl(async function () {
  const app = cds.app;
  app.use(express.json());

  app.post('/transcribe', upload.single('audio'), async (req, res) => {
    if (!req.file) {
      return res.status(400).json({ error: 'No audio file provided' });
    }

    try {
      const destination = await getDestination({ destinationName: 'eleven_labs' });

      const apiKey = destination?.originalProperties?.['xi-api-key'];

      if (!apiKey) {
        throw new Error('ElevenLabs API key not found in destination');
      }

      const formData = new FormData();
      formData.append('file', req.file.buffer, {
        filename: 'audio.webm',
        contentType: req.file.mimetype,
      });
      formData.append('model_id', 'scribe_v1');

      const response = await axios.post(
        'https://api.elevenlabs.io/v1/speech-to-text',
        formData,
        {
          headers: {
            ...formData.getHeaders(),
            'xi-api-key': apiKey,
          },
        }
      );

      res.json({ text: response.data.text });
    } catch (err) {
      console.error(err.response?.data || err.message);
      res.status(500).json({ error: err.message });
    }
  });
});