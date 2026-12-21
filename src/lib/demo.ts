import 'server-only';
/**
 * DEMO DATA — shown in the admin dashboard ONLY while no database is connected.
 * Every record is labelled "DEMO" and none represents a real patient, referral or review.
 */
const day = (d: number, h = 11) => new Date(Date.now() - d * 864e5 + (h - 12) * 3600e3).toISOString();
const SRC = ['google_organic', 'google_maps', 'whatsapp', 'website_chat', 'direct', 'instagram', 'doctor_referral', 'voice_assistant'];
const SPEC = ['Cataract Surgery', 'General eye check-up', 'Diabetic Retinopathy', 'LASIK', 'Glaucoma', "Children's Eye Checkup", 'Dry Eye Syndrome'];
const ST = ['new', 'contacted', 'appointment_scheduled', 'visited', 'treatment_advised', 'new', 'contacted', 'follow_up'];

const leads = Array.from({ length: 24 }, (_, i) => ({
  id: `demo-${i}`, ref: `DEMO-${String(i + 1).padStart(3, '0')}`, kind: i % 9 === 0 ? 'insurance' : 'appointment',
  name: `DEMO Patient ${i + 1}`, mobile: '910000000000', speciality: SPEC[i % SPEC.length], source: SRC[i % SRC.length],
  status: ST[i % ST.length], appointment_status: ST[i % ST.length] === 'appointment_scheduled' ? 'confirmed' : 'requested',
  preferred_date: null, preferred_session: i % 2 ? 'Evening (5:30 – 8:30 pm)' : 'Morning (10 am – 2 pm)',
  landing_page: ['/eye-treatments/cataract-surgery', '/', '/symptoms/blurred-vision', '/eye-treatments/lasik', '/locations/harni'][i % 5],
  consent_contact: true, consent_marketing: i % 3 === 0, created_at: day(Math.floor(i / 2), 10 + (i % 8)), notes: null, follow_up_at: null,
}));

export function demo(res: string) {
  switch (res) {
    case 'leads': return { leads };
    case 'stats': return {
      today: { newLeads: 3, appointmentsToday: 5, pendingCalls: 6, pendingWhatsApp: 2, referrals: 1, missed: 1, followUpsDue: 4 },
      crm: {
        total30: 24, booked30: 9, visited30: 6, conversion30: 25,
        bySource: SRC.map((s, i) => [s, 6 - (i % 5)]), bySpeciality: SPEC.map((s, i) => [s, 7 - i]),
        pipeline: [['new', 6], ['contacted', 6], ['appointment_scheduled', 3], ['visited', 3], ['treatment_advised', 3], ['follow_up', 3]],
        monthly: [...Array(6)].map((_, i) => { const d = new Date(); d.setMonth(d.getMonth() - (5 - i)); return [d.toISOString().slice(0, 7), [8, 11, 14, 13, 19, 24][i]]; }),
        referrals30: 4,
      },
      growth: { whatsappClicks: 61, callClicks: 44, formSubmits: 24, topPagesByActions: [['/eye-treatments/cataract-surgery', 22], ['/', 19], ['/emergency-eye-care', 9]], appointmentPages: [['/eye-treatments/cataract-surgery', 4], ['/', 3]], organicClicks: 0, organicImpressions: 0, topQueries: [] },
      content: { pendingReview: 2, published: 0 },
    };
    case 'referrals': return { referrals: [
      { id: 'demo-r1', code: 'DEMO-REF-1', patient_name: 'DEMO Patient A', category: 'Diabetic retinopathy', urgency: 'routine', status: 'received', consent_feedback: true, created_at: day(1), referrers: { name: 'DEMO Referring Doctor', clinic_name: 'DEMO Clinic', mobile: '910000000000' }, referral_files: [] },
      { id: 'demo-r2', code: 'DEMO-REF-2', patient_name: 'DEMO Patient B', category: 'Cataract', urgency: 'soon', status: 'scheduled', consent_feedback: false, created_at: day(3), referrers: { name: 'DEMO Optometrist', clinic_name: 'DEMO Optics', mobile: '910000000000' }, referral_files: [] },
    ] };
    case 'posts': return { posts: [
      { id: 'demo-p1', title: 'DEMO: Is it time for cataract surgery? Signs to watch for', category: 'Cataract Awareness', status: 'in_review', ai_generated: true, updated_at: day(1) },
      { id: 'demo-p2', title: 'DEMO: Diabetic retina check-ups — how often?', category: 'Diabetic Eye Care', status: 'draft', ai_generated: true, updated_at: day(2) },
    ] };
    case 'ideas': return { ideas: [
      { id: 'demo-i1', title: 'DEMO: Monsoon eye infections in Vadodara — prevention tips', category: 'Seasonal Eye Care', search_intent: 'informational', primary_keyword: 'eye infection monsoon', secondary_keywords: ['conjunctivitis', 'eye flu'], local_relevance: 'Seasonal spikes locally', status: 'idea', planned_date: null },
      { id: 'demo-i2', title: 'DEMO: Screen time and children’s eyes during exams', category: "Children's Eye Health", search_intent: 'informational', primary_keyword: 'screen time kids eyes', secondary_keywords: ['myopia children'], local_relevance: '', status: 'idea', planned_date: null },
    ] };
    case 'tasks': return { tasks: [{ id: 'demo-t1', title: 'DEMO: Missed appointment — call DEMO Patient 4', due_at: day(0), leads: { ref: 'DEMO-004', name: 'DEMO Patient 4' } }] };
    case 'automations': return { automations: [
      'lead_crm_entry', 'reception_email', 'wa_enquiry_ack', 'wa_appointment_confirmation', 'wa_appointment_reminder', 'missed_appointment_task', 'unanswered_lead_alert', 'referral_notification', 'blog_publish_scheduled', 'blog_social_drafts', 'daily_enquiry_report', 'weekly_content_calendar', 'monthly_seo_report', 'gsc_sync',
    ].map((k) => ({ key: k, label: k.replace(/_/g, ' '), enabled: true, last_run_at: null })), logs: [] };
    case 'templates': return { templates: [] };
    case 'staff': return { staff: [] };
    default: return {};
  }
}
