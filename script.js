// ============================================
// CONFIGURATION & STATE
// ============================================
//
// API_ENDPOINT, USER_ID, SESSION_ID, DEVICE_ID intentionally hardcoded so future
// engagement events can be pumped into Salesforce Data Cloud the same way as
// the vacation-website project (consistent identifier across the session).

const CONFIG = {
    API_ENDPOINT: 'https://mjsg0nbsmyyt1mdgmy2g8mbxh0.pc-rnd.c360a.salesforce.com/web/events/c751adcb-e122-4df1-a071-e3150b5f5df5',
    USER_ID: 'U_JAL_0001',
    SESSION_ID: '50c7d7894d516fc7',
    DEVICE_ID: '50c7d7894d516fc7',
    BASE_PRICE: 89800
};

const appState = {
    selectedFlightId: null,
    selectedUpgrades: {} // recId -> { price, name, category }
};

// ============================================
// UTILITIES
// ============================================

function generateEventId() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
        const r = Math.random() * 16 | 0;
        const v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}

function logEvent(name, data) {
    console.log(`[${new Date().toISOString()}] ${name}:`, data);
}

// ============================================
// ENGAGEMENT EVENTS — Data Cloud Web SDK
// ============================================
//
// Hardcoded payloads mirror the vacation-website pattern: only the eventId
// is regenerated per request; all other fields stay constant so they
// reliably trigger downstream Data Cloud rules.

async function postEventEnvelope(envelope) {
    logEvent('ENGAGEMENT_EVENT', envelope);

    if (!CONFIG.API_ENDPOINT) return;

    try {
        const formData = new URLSearchParams();
        formData.append('event', btoa(JSON.stringify(envelope)));
        const response = await fetch(CONFIG.API_ENDPOINT, {
            method: 'POST',
            headers: {
                'accept': 'application/json, text/javascript, */*; q=0.01',
                'content-type': 'application/x-www-form-urlencoded'
            },
            body: formData.toString()
        });
        logEvent('ENGAGEMENT_API_RESPONSE', { status: response.status, ok: response.ok });
    } catch (err) {
        logEvent('ENGAGEMENT_API_ERROR', { error: err.message });
    }
}

// Generic event (used by all events except FlightView)
async function sendEngagementEvent(interactionName, payload) {
    const event = {
        eventId: generateEventId(),
        dateTime: new Date().toISOString(),
        sessionId: CONFIG.SESSION_ID,
        deviceId: CONFIG.DEVICE_ID,
        interactionName,
        category: 'Engagement',
        eventType: 'jal_engagement',
        user_id: CONFIG.USER_ID,
        ...payload
    };
    return postEventEnvelope({ events: [event] });
}

// Flight-view event — exact hardcoded payload per user spec.
// Only eventId is regenerated on every fire. All other fields are intentionally
// kept verbatim (including the Tanishq URLs and SKU values) to trigger the
// configured Data Cloud activation rules.
async function sendFlightViewEvent() {
    const event = {
        eventId: generateEventId(),
        dateTime: '2026-06-03T10:45:12.000Z',
        sessionId: '50c7d7894d516fc7',
        deviceId: '50c7d7894d516fc7',
        interactionName: 'View Product',
        sourceUrl: 'https://stg.tanishq.co.in/shop/rings/diamond-solitaire',
        sourceUrlReferrer: 'https://stg.tanishq.co.in/shop/rings',
        sourceChannel: 'Web',
        sourcePageType: 'Product Detail Page',
        sourceLocale: 'en-IN',
        category: 'Engagement',
        eventType: 'catalog',
        type: 'ProductView',
        id: 'SKU-987654321',
        attributeName: 'Diamond Solitaire Ring',
        attributePrice: 1250.00,
        pageView: 1
    };
    return postEventEnvelope({ events: [event] });
}

// ============================================
// STEPPER
// ============================================

function updateStep(stepId, status) {
    const step = document.getElementById(`step-${stepId}`);
    if (!step) return;
    step.classList.remove('active', 'completed');
    if (status) step.classList.add(status);
}

// ============================================
// FLOW: SEARCH → RESULTS → SELECT FLIGHT → RECS → SUMMARY
// ============================================

function searchFlights() {
    document.getElementById('searchSection').style.display = 'none';
    document.getElementById('flightResults').classList.add('show');
    updateStep('search', 'completed');
    updateStep('select', 'active');

    sendEngagementEvent('FlightSearch', {
        origin: 'NRT',
        destination: 'SEA',
        depart_date: '2026-06-15'
    });
}

function selectFlight(card) {
    const flightId = card.dataset.flightId;
    appState.selectedFlightId = flightId;

    document.querySelectorAll('.flight-card').forEach(c => c.classList.add('selected'));

    sendFlightViewEvent();

    setTimeout(() => {
        document.getElementById('aiRecommendations').classList.add('show');
        document.getElementById('aiAssistant').classList.add('show');
        updateStep('select', 'completed');
        updateStep('customize', 'active');
        document.getElementById('aiRecommendations').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 500);
}

function toggleRecommendation(card) {
    const recId = card.dataset.recId;
    const price = parseInt(card.dataset.recPrice, 10);
    const category = card.dataset.recCategory;
    const title = card.querySelector('.rec-title').textContent;

    if (appState.selectedUpgrades[recId]) {
        delete appState.selectedUpgrades[recId];
        card.classList.remove('selected');
        sendEngagementEvent('RecommendationDeselected', buildRecPayload(recId));
    } else {
        appState.selectedUpgrades[recId] = { price, name: title, category };
        card.classList.add('selected');
        sendEngagementEvent('RecommendationSelected', buildRecPayload(recId));
    }
}

function buildRecPayload(recId) {
    const meta = (typeof REC_DATA !== 'undefined' && REC_DATA[recId]) || {};
    return { ...meta };
}

function showSummary() {
    document.getElementById('flightResults').style.display = 'none';
    document.getElementById('aiRecommendations').style.display = 'none';
    document.getElementById('bookingSummary').classList.add('show');
    updateStep('customize', 'completed');
    updateStep('review', 'active');

    const travelAddonsList = document.getElementById('travelAddonsList');
    const travelAddonsSection = document.getElementById('travelAddonsSection');
    const destinationPackagesList = document.getElementById('destinationPackagesList');
    const destinationPackagesSection = document.getElementById('destinationPackagesSection');

    travelAddonsList.replaceChildren();
    destinationPackagesList.replaceChildren();

    let hasAddons = false;
    let hasPackages = false;

    for (const [id, data] of Object.entries(appState.selectedUpgrades)) {
        const item = document.createElement('div');
        item.className = 'summary-item';

        const nameSpan = document.createElement('span');
        nameSpan.textContent = data.name;
        const priceSpan = document.createElement('span');
        priceSpan.textContent = `+¥${data.price.toLocaleString()}`;
        item.appendChild(nameSpan);
        item.appendChild(priceSpan);

        if (data.category === 'travel-addon') {
            hasAddons = true;
            travelAddonsList.appendChild(item);
        } else if (data.category === 'destination-package') {
            hasPackages = true;
            destinationPackagesList.appendChild(item);
        }
    }

    travelAddonsSection.style.display = hasAddons ? 'block' : 'none';
    destinationPackagesSection.style.display = hasPackages ? 'block' : 'none';

    const total = CONFIG.BASE_PRICE + Object.values(appState.selectedUpgrades).reduce((sum, d) => sum + d.price, 0);
    document.getElementById('totalPrice').textContent = `¥${total.toLocaleString()}`;
    document.getElementById('enhancedTotal').textContent = `¥${total.toLocaleString()}`;
    const uplift = ((total - CONFIG.BASE_PRICE) / CONFIG.BASE_PRICE * 100).toFixed(1);
    document.getElementById('upliftAmount').textContent = `${uplift}%`;

    sendEngagementEvent('BookingReview', {
        flight_id: appState.selectedFlightId,
        base_price: CONFIG.BASE_PRICE,
        total_price: total,
        uplift_pct: parseFloat(uplift),
        selected_recs: Object.keys(appState.selectedUpgrades)
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ============================================
// AI ASSISTANT CHAT
// ============================================

const AI_RESPONSES = {
    baggage: `Great question! The Extra Baggage Allowance (¥4,200) includes:

✓ Additional 23kg checked bag (saves ¥8,000 vs airport)
✓ Priority baggage handling — bags arrive first on the carousel
✓ Flexibility for souvenirs on your return journey

Since you're new to JAL, this is a popular choice for first-time international travelers. Want me to add it?`,

    upgrade: `You have several upgrade options:

Now (during booking):
• Premium Economy — ¥28,000 (best price, locks in availability)
• 50% more legroom, premium meals, priority boarding

After booking:
• Available before check-in but typically ¥35,000–¥42,000 depending on inventory

Booking now saves ¥7,000+ over upgrading later.`,

    insurance: `The Travel Protection Plan (¥3,500) covers:

✓ Medical emergencies up to ¥5,000,000
✓ Trip cancellation/interruption — full refund
✓ Lost or delayed baggage — ¥150,000 coverage
✓ 24/7 multilingual support (Japanese & English)

Highly recommended for first-time international trips.`,

    wifi: `The Wi-Fi Package (¥2,800) includes:

📶 High-speed internet for the full 9h 30m flight
💻 Unlimited data — stream, browse, work
📱 Connect phone + laptop simultaneously

For a long-haul to Seattle, most passengers find this essential.`,

    policy: `JAL international Economy baggage (included in your ¥89,800 ticket):

✓ 2 checked bags (23kg each)
✓ 1 carry-on (10kg)
✓ 1 personal item

The Extra Baggage add-on gives you a 3rd checked bag plus priority handling.`,

    recommendation: `Why I suggested these specific items:

1. Travel Insurance — first-time JAL customer on an international flight; 87% choose this for peace of mind.
2. Extra Baggage — long-haul flight, flexibility for return journey. Saves ¥3,800 vs airport.
3. Wi-Fi Package — 9h 30m is long. Stay connected or entertained.

Recommendations are based on your profile, flight characteristics, and patterns from similar customers.`,

    fallback: `I can help with:

• Baggage policies and extra baggage details
• Upgrade options for Premium Economy
• Travel Insurance coverage and benefits
• Wi-Fi package speeds and data
• Why I recommended specific items

What would you like to know more about?`
};

function getAIResponse(message) {
    const m = message.toLowerCase();
    if (/(baggage|bag|luggage)/.test(m)) return AI_RESPONSES.baggage;
    if (/(upgrade|premium economy|later)/.test(m)) return AI_RESPONSES.upgrade;
    if (/(insurance|coverage|protect)/.test(m)) return AI_RESPONSES.insurance;
    if (/(wifi|internet|speed|data)/.test(m)) return AI_RESPONSES.wifi;
    if (/(policy|allowed|standard)/.test(m)) return AI_RESPONSES.policy;
    if (/(why|recommend|suggest)/.test(m)) return AI_RESPONSES.recommendation;
    return AI_RESPONSES.fallback;
}

function addChatMessage(text, sender) {
    const container = document.getElementById('chatContainer');
    const msg = document.createElement('div');
    msg.className = 'chat-message';

    const avatar = document.createElement('div');
    avatar.className = `chat-avatar ${sender}`;
    avatar.textContent = sender === 'user' ? '👤' : '🤖';

    const bubble = document.createElement('div');
    bubble.className = `chat-bubble ${sender}`;
    bubble.textContent = text;

    msg.appendChild(avatar);
    msg.appendChild(bubble);
    container.appendChild(msg);
    container.scrollTop = container.scrollHeight;
}

function sendChatMessage() {
    const input = document.getElementById('chatInput');
    const message = input.value.trim();
    if (!message) return;

    addChatMessage(message, 'user');
    input.value = '';

    document.getElementById('chatSuggestions').style.display = 'none';
    sendEngagementEvent('ChatMessageSent', { message });

    const typing = document.getElementById('typingIndicator');
    typing.classList.add('show');

    setTimeout(() => {
        typing.classList.remove('show');
        addChatMessage(getAIResponse(message), 'agent');
    }, 1500 + Math.random() * 1000);
}

function askQuestion(question) {
    const input = document.getElementById('chatInput');
    input.value = question;
    sendChatMessage();
}

// ============================================
// INIT
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    logEvent('APP_INIT', { sessionId: CONFIG.SESSION_ID, userId: CONFIG.USER_ID });

    document.getElementById('searchBtn').addEventListener('click', searchFlights);

    document.querySelectorAll('.flight-card').forEach(card => {
        card.addEventListener('click', () => selectFlight(card));
    });

    document.querySelectorAll('.recommendation-card').forEach(card => {
        card.addEventListener('click', () => toggleRecommendation(card));
    });

    document.getElementById('continueBtn').addEventListener('click', showSummary);

    document.getElementById('chatSendBtn').addEventListener('click', sendChatMessage);
    document.getElementById('chatInput').addEventListener('keypress', e => {
        if (e.key === 'Enter') sendChatMessage();
    });
    document.querySelectorAll('.suggestion-chip').forEach(chip => {
        chip.addEventListener('click', () => askQuestion(chip.dataset.question));
    });

    document.getElementById('payBtn').addEventListener('click', () => {
        sendEngagementEvent('ProceedToPayment', {
            flight_id: appState.selectedFlightId,
            selected_recs: Object.keys(appState.selectedUpgrades)
        });
        alert('Demo Complete! ✅\n\nThis demo showed:\n✓ AI-powered personalization\n✓ Contextual recommendations\n✓ Real-time decisioning\n✓ Booking value optimization');
    });

    console.log('🛫 JAL Demo Initialized');
    console.log('🔑 Session:', CONFIG.SESSION_ID, '| User:', CONFIG.USER_ID);
});
