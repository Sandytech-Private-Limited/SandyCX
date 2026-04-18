// Complete mock data matching the SQL seed data
// Used when Supabase is not configured - enables instant demo

export const MOCK_DATA = {
  agents: [
    { id: 'a1000000-0000-0000-0000-000000000001', name: 'Sandeep K', email: 'sandeep@sandytech.com', role: 'admin', status: 'online', skills: ['claims', 'salvage', 'policy', 'technical'], active_conversations: 0, avatar_url: null },
    { id: 'a1000000-0000-0000-0000-000000000002', name: 'Priya Sharma', email: 'priya@sandytech.com', role: 'agent', status: 'online', skills: ['claims', 'policy'], active_conversations: 2, avatar_url: null },
    { id: 'a1000000-0000-0000-0000-000000000003', name: 'Rahul Verma', email: 'rahul@sandytech.com', role: 'agent', status: 'away', skills: ['salvage', 'technical'], active_conversations: 1, avatar_url: null },
  ],

  customers: [
    { id: 'c1000000-0000-0000-0000-000000000001', name: 'Amit Patel', email: 'amit.patel@email.com', phone: '+919876543210', tags: ['premium', 'motor-insurance'], first_seen_at: '2026-03-15T10:00:00Z', last_seen_at: '2026-04-18T11:30:00Z' },
    { id: 'c1000000-0000-0000-0000-000000000002', name: 'Sneha Reddy', email: 'sneha.reddy@email.com', phone: '+919876543211', tags: ['health-insurance', 'renewal-due'], first_seen_at: '2026-01-20T09:00:00Z', last_seen_at: '2026-04-18T10:45:00Z' },
    { id: 'c1000000-0000-0000-0000-000000000003', name: 'Vikram Singh', email: 'vikram.s@company.com', phone: '+919876543212', tags: ['commercial', 'salvage-inquiry'], first_seen_at: '2026-04-10T14:00:00Z', last_seen_at: '2026-04-18T13:20:00Z' },
    { id: 'c1000000-0000-0000-0000-000000000004', name: 'Meera Joshi', email: 'meera.j@email.com', phone: '+919876543213', tags: ['life-insurance', 'new-customer'], first_seen_at: '2026-04-18T09:30:00Z', last_seen_at: '2026-04-18T09:35:00Z' },
  ],

  conversations: [
    {
      id: 'd1000000-0000-0000-0000-000000000001',
      customer_id: 'c1000000-0000-0000-0000-000000000001',
      channel: 'whatsapp', status: 'assigned', priority: 'high',
      subject: 'Motor insurance claim - accident damage',
      assigned_agent_id: 'a1000000-0000-0000-0000-000000000002',
      sentiment_score: -0.35, sentiment_label: 'frustrated', ai_category: 'claim',
      created_at: '2026-04-18T09:00:00Z', updated_at: '2026-04-18T11:30:00Z',
      customer: { id: 'c1000000-0000-0000-0000-000000000001', name: 'Amit Patel', email: 'amit.patel@email.com', phone: '+919876543210', tags: ['premium', 'motor-insurance'] },
      agent: { id: 'a1000000-0000-0000-0000-000000000002', name: 'Priya Sharma', status: 'online' },
    },
    {
      id: 'd1000000-0000-0000-0000-000000000002',
      customer_id: 'c1000000-0000-0000-0000-000000000002',
      channel: 'email', status: 'open', priority: 'medium',
      subject: 'Health insurance policy renewal query',
      assigned_agent_id: null,
      sentiment_score: 0.20, sentiment_label: 'neutral', ai_category: 'policy',
      created_at: '2026-04-18T10:30:00Z', updated_at: '2026-04-18T10:45:00Z',
      customer: { id: 'c1000000-0000-0000-0000-000000000002', name: 'Sneha Reddy', email: 'sneha.reddy@email.com', phone: '+919876543211', tags: ['health-insurance', 'renewal-due'] },
      agent: null,
    },
    {
      id: 'd1000000-0000-0000-0000-000000000003',
      customer_id: 'c1000000-0000-0000-0000-000000000003',
      channel: 'chat', status: 'assigned', priority: 'medium',
      subject: 'Salvage vehicle valuation inquiry',
      assigned_agent_id: 'a1000000-0000-0000-0000-000000000003',
      sentiment_score: 0.40, sentiment_label: 'positive', ai_category: 'salvage',
      created_at: '2026-04-18T13:00:00Z', updated_at: '2026-04-18T13:20:00Z',
      customer: { id: 'c1000000-0000-0000-0000-000000000003', name: 'Vikram Singh', email: 'vikram.s@company.com', phone: '+919876543212', tags: ['commercial', 'salvage-inquiry'] },
      agent: { id: 'a1000000-0000-0000-0000-000000000003', name: 'Rahul Verma', status: 'away' },
    },
    {
      id: 'd1000000-0000-0000-0000-000000000004',
      customer_id: 'c1000000-0000-0000-0000-000000000004',
      channel: 'chat', status: 'open', priority: 'low',
      subject: 'New life insurance policy information',
      assigned_agent_id: null,
      sentiment_score: 0.50, sentiment_label: 'positive', ai_category: 'policy',
      created_at: '2026-04-18T09:30:00Z', updated_at: '2026-04-18T09:35:00Z',
      customer: { id: 'c1000000-0000-0000-0000-000000000004', name: 'Meera Joshi', email: 'meera.j@email.com', phone: '+919876543213', tags: ['life-insurance', 'new-customer'] },
      agent: null,
    },
  ],

  messages: [
    { id: 'm001', conversation_id: 'd1000000-0000-0000-0000-000000000001', sender_type: 'customer', sender_name: 'Amit Patel', content: 'Hi, I had an accident yesterday and my car is badly damaged. I need to file a claim urgently. Policy number: MP-2024-78432', channel: 'whatsapp', sentiment_score: -0.50, created_at: '2026-04-18T09:00:00Z' },
    { id: 'm002', conversation_id: 'd1000000-0000-0000-0000-000000000001', sender_type: 'bot', sender_name: 'SandyCX Bot', content: "I'm sorry to hear about the accident, Amit. I've located your policy MP-2024-78432. Let me connect you with a claims specialist right away. In the meantime, could you share photos of the damage?", channel: 'whatsapp', sentiment_score: 0.10, created_at: '2026-04-18T09:01:00Z' },
    { id: 'm003', conversation_id: 'd1000000-0000-0000-0000-000000000001', sender_type: 'customer', sender_name: 'Amit Patel', content: 'Here are the photos. The front bumper and headlight are completely smashed. How long will the claim process take?', channel: 'whatsapp', sentiment_score: -0.40, created_at: '2026-04-18T09:05:00Z' },
    { id: 'm004', conversation_id: 'd1000000-0000-0000-0000-000000000001', sender_type: 'agent', sender_name: 'Priya Sharma', content: "Hi Amit, I'm Priya from the claims team. I've reviewed the photos. Your claim has been registered as CLM-2026-1847. Typically motor claims are processed within 7-10 working days. I'll arrange a surveyor visit within 48 hours.", channel: 'whatsapp', sentiment_score: 0.30, created_at: '2026-04-18T09:10:00Z' },
    { id: 'm005', conversation_id: 'd1000000-0000-0000-0000-000000000002', sender_type: 'customer', sender_name: 'Sneha Reddy', content: "Subject: Health Insurance Renewal - Policy HI-2023-56789\n\nDear Team,\n\nMy health insurance policy is due for renewal next month. I would like to know:\n1. What is the revised premium for this year?\n2. Are there any new benefits added?\n3. Can I add my spouse to the same policy?\n\nRegards,\nSneha Reddy", channel: 'email', sentiment_score: 0.20, created_at: '2026-04-18T10:30:00Z' },
    { id: 'm006', conversation_id: 'd1000000-0000-0000-0000-000000000002', sender_type: 'bot', sender_name: 'SandyCX Bot', content: "Thank you for reaching out about your policy renewal, Sneha. I've pulled up your policy details:\n\n• Policy: HI-2023-56789\n• Current Premium: ₹18,500/year\n• Renewal Date: May 15, 2026\n\nI'm routing this to a policy specialist who can provide detailed answers about premium changes, new benefits, and adding a family member.", channel: 'email', sentiment_score: 0.30, created_at: '2026-04-18T10:31:00Z' },
    { id: 'm007', conversation_id: 'd1000000-0000-0000-0000-000000000003', sender_type: 'customer', sender_name: 'Vikram Singh', content: "Hi, I'm interested in the salvage vehicle auction process. We're a used auto parts dealer and want to understand how InsurancePe handles salvage inventory.", channel: 'chat', sentiment_score: 0.40, created_at: '2026-04-18T13:00:00Z' },
    { id: 'm008', conversation_id: 'd1000000-0000-0000-0000-000000000003', sender_type: 'bot', sender_name: 'SandyCX Bot', content: "Welcome Vikram! You're asking about our salvage vehicle program - this is one of our specialty areas. InsurancePe holds a world patent on insurance salvage processing. Let me connect you with our salvage specialist.", channel: 'chat', sentiment_score: 0.50, created_at: '2026-04-18T13:01:00Z' },
    { id: 'm009', conversation_id: 'd1000000-0000-0000-0000-000000000003', sender_type: 'agent', sender_name: 'Rahul Verma', content: "Hi Vikram! Thanks for your interest. Our patented salvage process includes digital cataloging, AI-based valuation, and transparent bidding. We currently have 45+ vehicles in the salvage pipeline. Would you like to schedule a detailed walkthrough?", channel: 'chat', sentiment_score: 0.60, created_at: '2026-04-18T13:05:00Z' },
    { id: 'm010', conversation_id: 'd1000000-0000-0000-0000-000000000004', sender_type: 'customer', sender_name: 'Meera Joshi', content: "Hello, I'm looking for a term life insurance policy. I'm 32 years old, non-smoker. What plans do you offer?", channel: 'chat', sentiment_score: 0.50, created_at: '2026-04-18T09:30:00Z' },
    { id: 'm011', conversation_id: 'd1000000-0000-0000-0000-000000000004', sender_type: 'bot', sender_name: 'SandyCX Bot', content: "Hi Meera! Great choice looking into term life insurance at 32. Based on your age and non-smoker status, here are our recommended plans:\n\n1. Shield Basic - ₹1 Cr cover, ₹8,200/year\n2. Shield Plus - ₹1.5 Cr cover with critical illness rider, ₹12,400/year\n3. Shield Premium - ₹2 Cr cover with comprehensive riders, ₹16,800/year\n\nWould you like a detailed comparison or want to speak with an advisor?", channel: 'chat', sentiment_score: 0.40, created_at: '2026-04-18T09:31:00Z' },
  ],

  cannedResponses: [
    { id: 'cr1', title: 'Greeting', content: 'Hello! Welcome to InsurancePe. How can I assist you today?', category: 'general', shortcode: '/greet' },
    { id: 'cr2', title: 'Claim Acknowledgment', content: 'Thank you for reporting your claim. Your claim ID is {{claim_id}}. We will process it within 7-10 working days.', category: 'claims', shortcode: '/claimack' },
    { id: 'cr3', title: 'Salvage Inquiry', content: "Thank you for your interest in our salvage program. InsurancePe's patented salvage process offers transparent bidding and AI-based valuation.", category: 'salvage', shortcode: '/salvage' },
    { id: 'cr4', title: 'Escalation', content: 'I understand this is important to you. Let me escalate this to a senior specialist.', category: 'general', shortcode: '/escalate' },
    { id: 'cr5', title: 'Closing', content: 'Thank you for contacting InsurancePe! If you need anything else, don\'t hesitate to reach out.', category: 'general', shortcode: '/close' },
  ],
};
