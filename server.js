const express = require('express');
const path = require('path');

const app = express();
const PORT = 3001; // 3000 is used by vacation-website

app.use(express.json());
app.use(express.static(path.join(__dirname)));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// ============================================
// API ENDPOINT PLACEHOLDERS
// ============================================

app.post('/api/engagement', (req, res) => {
    console.log('📊 Engagement Event Received:', req.body);
    res.json({
        success: true,
        eventId: `evt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        receivedAt: new Date().toISOString()
    });
});

app.post('/api/recommendations', (req, res) => {
    console.log('🎯 Recommendations Request:', req.body);
    res.json({
        success: true,
        recommendations: [],
        generatedAt: new Date().toISOString()
    });
});

app.get('/api/health', (req, res) => {
    res.json({ status: 'healthy', service: 'JAL Demo API', uptime: process.uptime() });
});

app.listen(PORT, () => {
    console.log('\n🛫 ========================================');
    console.log('   JAL - Agentic Recs Demo is LIVE!');
    console.log('🛫 ========================================\n');
    console.log(`🌐 Open: http://localhost:${PORT}`);
    console.log(`📡 API Endpoints:`);
    console.log(`   - POST http://localhost:${PORT}/api/engagement`);
    console.log(`   - POST http://localhost:${PORT}/api/recommendations`);
    console.log(`   - GET  http://localhost:${PORT}/api/health`);
    console.log('\n========================================\n');
});

process.on('SIGINT', () => {
    console.log('\n👋 Shutting down JAL demo server...');
    process.exit(0);
});
