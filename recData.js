// Per-recommendation metadata.
// These fields are intended to feed into Data Cloud engagement event payloads
// (mirroring the vacation-website pattern where each tile click carried a
// hardcoded set of attributes describing the offering).
const REC_DATA = {
    'insurance': {
        rec_id: 'REC_INS_01',
        title: 'Travel Protection Plan',
        category: 'travel-addon',
        sub_category: 'insurance',
        price: 3500,
        currency: 'JPY',
        flight_id: 'JAL066',
        route: 'NRT-SEA',
        traveler_segment: 'first-time-international',
        season: 'Summer',
        spend_tier: 'Tier 1'
    },
    'extra-baggage': {
        rec_id: 'REC_BAG_01',
        title: 'Extra Baggage Allowance',
        category: 'travel-addon',
        sub_category: 'baggage',
        price: 4200,
        currency: 'JPY',
        flight_id: 'JAL066',
        route: 'NRT-SEA',
        traveler_segment: 'first-time-international',
        season: 'Summer',
        spend_tier: 'Tier 1'
    },
    'wifi': {
        rec_id: 'REC_WIFI_01',
        title: 'Unlimited Wi-Fi Package',
        category: 'travel-addon',
        sub_category: 'connectivity',
        price: 2800,
        currency: 'JPY',
        flight_id: 'JAL066',
        route: 'NRT-SEA',
        traveler_segment: 'first-time-international',
        season: 'Summer',
        spend_tier: 'Tier 1'
    },
    'welcome-package': {
        rec_id: 'REC_DEST_WELCOME_01',
        title: 'First-Timer Welcome Package',
        category: 'destination-package',
        sub_category: 'concierge',
        price: 12500,
        currency: 'JPY',
        flight_id: 'JAL066',
        route: 'NRT-SEA',
        destination: 'Seattle',
        traveler_segment: 'first-time-visitor',
        season: 'Summer',
        spend_tier: 'Tier 2'
    },
    'mustsee-pass': {
        rec_id: 'REC_DEST_PASS_01',
        title: 'Must-See Seattle Pass (2-Day)',
        category: 'destination-package',
        sub_category: 'attractions',
        price: 16800,
        currency: 'JPY',
        flight_id: 'JAL066',
        route: 'NRT-SEA',
        destination: 'Seattle',
        traveler_segment: 'first-time-visitor',
        season: 'Summer',
        spend_tier: 'Tier 3'
    },
    'student-essentials': {
        rec_id: 'REC_DEST_STU_01',
        title: 'Student Essentials Bundle',
        category: 'destination-package',
        sub_category: 'student',
        price: 9800,
        currency: 'JPY',
        flight_id: 'JAL066',
        route: 'NRT-SEA',
        destination: 'Seattle',
        traveler_segment: 'student-long-stay',
        season: 'Summer',
        spend_tier: 'Tier 2'
    }
};

const FLIGHT_DATA = {
    'JAL066': {
        flight_id: 'JAL066',
        carrier: 'JAL',
        origin: 'NRT',
        destination: 'SEA',
        depart_date: '2026-06-15',
        depart_time: '14:30',
        arrive_time: '08:00',
        duration_minutes: 570,
        cabin: 'Economy',
        base_price: 89800,
        currency: 'JPY'
    }
};

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { REC_DATA, FLIGHT_DATA };
}
