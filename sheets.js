/**
 * Vercel Serverless Function: /api/sheets
 *
 * Proxies Google Sheets API calls so the Service Account key
 * is never exposed to the frontend.
 *
 * Environment variables required (set in Vercel dashboard):
 *   GOOGLE_SERVICE_ACCOUNT_EMAIL
 *   GOOGLE_PRIVATE_KEY  (paste the full private key with \n newlines)
 *   (the sheet ID is passed as a query param from the frontend)
 *
 * Usage: GET /api/sheets?sheetId=<SHEET_ID>&range=Sheet1
 */

const { google } = require('googleapis')

module.exports = async function handler(req, res) {
  // CORS for local dev
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS')
  if (req.method === 'OPTIONS') return res.status(200).end()
  if (req.method !== 'GET')    return res.status(405).json({ error: 'Method not allowed' })

  const { sheetId, range = 'Sheet1' } = req.query
  if (!sheetId) return res.status(400).json({ error: 'Missing sheetId parameter' })

  const serviceAccountEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL
  const privateKey = (process.env.GOOGLE_PRIVATE_KEY || '').replace(/\\n/g, '\n')

  if (!serviceAccountEmail || !privateKey) {
    return res.status(500).json({ error: 'Google credentials not configured on server' })
  }

  try {
    const auth = new google.auth.JWT({
      email: serviceAccountEmail,
      key: privateKey,
      scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly'],
    })

    const sheets = google.sheets({ version: 'v4', auth })
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: sheetId,
      range,
    })

    // Cache for 5 minutes
    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600')
    return res.status(200).json({ values: response.data.values || [] })
  } catch (err) {
    console.error('Sheets API error:', err.message)
    return res.status(500).json({ error: 'Failed to fetch sheet data', detail: err.message })
  }
}
