-- SandyCX Database Schema
-- Run this in Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- CUSTOMERS
-- ============================================
CREATE TABLE IF NOT EXISTS customers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  phone VARCHAR(50),
  avatar_url TEXT,
  metadata JSONB DEFAULT '{}',
  tags TEXT[] DEFAULT '{}',
  first_seen_at TIMESTAMPTZ DEFAULT NOW(),
  last_seen_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_customers_email ON customers(email);
CREATE INDEX idx_customers_phone ON customers(phone);

-- ============================================
-- CONVERSATIONS
-- ============================================
CREATE TABLE IF NOT EXISTS conversations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  customer_id UUID REFERENCES customers(id) ON DELETE CASCADE,
  channel VARCHAR(20) NOT NULL CHECK (channel IN ('chat', 'whatsapp', 'email', 'voice', 'sms')),
  status VARCHAR(20) DEFAULT 'open' CHECK (status IN ('open', 'assigned', 'pending', 'resolved', 'closed')),
  priority VARCHAR(10) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
  subject VARCHAR(500),
  assigned_agent_id UUID,
  sentiment_score DECIMAL(3,2) DEFAULT 0.00,
  sentiment_label VARCHAR(20) DEFAULT 'neutral',
  ai_category VARCHAR(100),
  ai_summary TEXT,
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_conversations_customer ON conversations(customer_id);
CREATE INDEX idx_conversations_status ON conversations(status);
CREATE INDEX idx_conversations_channel ON conversations(channel);
CREATE INDEX idx_conversations_agent ON conversations(assigned_agent_id);

-- ============================================
-- MESSAGES
-- ============================================
CREATE TABLE IF NOT EXISTS messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  conversation_id UUID REFERENCES conversations(id) ON DELETE CASCADE,
  sender_type VARCHAR(10) NOT NULL CHECK (sender_type IN ('customer', 'agent', 'bot')),
  sender_id UUID,
  sender_name VARCHAR(255),
  content TEXT NOT NULL,
  content_type VARCHAR(20) DEFAULT 'text' CHECK (content_type IN ('text', 'image', 'file', 'audio', 'system')),
  channel VARCHAR(20) NOT NULL,
  metadata JSONB DEFAULT '{}',
  sentiment_score DECIMAL(3,2),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_messages_conversation ON messages(conversation_id);
CREATE INDEX idx_messages_created ON messages(created_at);

-- ============================================
-- AGENTS
-- ============================================
CREATE TABLE IF NOT EXISTS agents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  role VARCHAR(20) DEFAULT 'agent' CHECK (role IN ('agent', 'supervisor', 'admin')),
  avatar_url TEXT,
  status VARCHAR(20) DEFAULT 'online' CHECK (status IN ('online', 'away', 'busy', 'offline')),
  skills TEXT[] DEFAULT '{}',
  max_concurrent INTEGER DEFAULT 5,
  active_conversations INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- CANNED RESPONSES
-- ============================================
CREATE TABLE IF NOT EXISTS canned_responses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  category VARCHAR(100),
  shortcode VARCHAR(50),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- KNOWLEDGE BASE (for AI RAG)
-- ============================================
CREATE TABLE IF NOT EXISTS knowledge_base (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(500) NOT NULL,
  content TEXT NOT NULL,
  category VARCHAR(100),
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- ANALYTICS EVENTS
-- ============================================
CREATE TABLE IF NOT EXISTS analytics_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_type VARCHAR(50) NOT NULL,
  conversation_id UUID REFERENCES conversations(id),
  agent_id UUID,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_analytics_type ON analytics_events(event_type);
CREATE INDEX idx_analytics_created ON analytics_events(created_at);

-- ============================================
-- SEED DATA: Demo Insurance Scenarios
-- ============================================

-- Agents
INSERT INTO agents (id, name, email, role, skills, status) VALUES
  ('a1000000-0000-0000-0000-000000000001', 'Sandeep K', 'sandeep@sandytech.com', 'admin', ARRAY['claims', 'salvage', 'policy', 'technical'], 'online'),
  ('a1000000-0000-0000-0000-000000000002', 'Priya Sharma', 'priya@sandytech.com', 'agent', ARRAY['claims', 'policy'], 'online'),
  ('a1000000-0000-0000-0000-000000000003', 'Rahul Verma', 'rahul@sandytech.com', 'agent', ARRAY['salvage', 'technical'], 'away');

-- Customers
INSERT INTO customers (id, name, email, phone, tags) VALUES
  ('c1000000-0000-0000-0000-000000000001', 'Amit Patel', 'amit.patel@email.com', '+919876543210', ARRAY['premium', 'motor-insurance']),
  ('c1000000-0000-0000-0000-000000000002', 'Sneha Reddy', 'sneha.reddy@email.com', '+919876543211', ARRAY['health-insurance', 'renewal-due']),
  ('c1000000-0000-0000-0000-000000000003', 'Vikram Singh', 'vikram.s@company.com', '+919876543212', ARRAY['commercial', 'salvage-inquiry']),
  ('c1000000-0000-0000-0000-000000000004', 'Meera Joshi', 'meera.j@email.com', '+919876543213', ARRAY['life-insurance', 'new-customer']);

-- Conversations with different channels and statuses
INSERT INTO conversations (id, customer_id, channel, status, priority, subject, assigned_agent_id, sentiment_score, sentiment_label, ai_category) VALUES
  ('d1000000-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000001', 'whatsapp', 'assigned', 'high', 'Motor insurance claim - accident damage', 'a1000000-0000-0000-0000-000000000002', -0.35, 'frustrated', 'claim'),
  ('d1000000-0000-0000-0000-000000000002', 'c1000000-0000-0000-0000-000000000002', 'email', 'open', 'medium', 'Health insurance policy renewal query', NULL, 0.20, 'neutral', 'policy'),
  ('d1000000-0000-0000-0000-000000000003', 'c1000000-0000-0000-0000-000000000003', 'chat', 'assigned', 'medium', 'Salvage vehicle valuation inquiry', 'a1000000-0000-0000-0000-000000000003', 0.40, 'positive', 'salvage'),
  ('d1000000-0000-0000-0000-000000000004', 'c1000000-0000-0000-0000-000000000004', 'chat', 'open', 'low', 'New life insurance policy information', NULL, 0.50, 'positive', 'policy');

-- Messages for conversation 1 (WhatsApp - Motor Claim)
INSERT INTO messages (conversation_id, sender_type, sender_name, content, channel, sentiment_score) VALUES
  ('d1000000-0000-0000-0000-000000000001', 'customer', 'Amit Patel', 'Hi, I had an accident yesterday and my car is badly damaged. I need to file a claim urgently. Policy number: MP-2024-78432', 'whatsapp', -0.50),
  ('d1000000-0000-0000-0000-000000000001', 'bot', 'SandyCX Bot', 'I''m sorry to hear about the accident, Amit. I''ve located your policy MP-2024-78432. Let me connect you with a claims specialist right away. In the meantime, could you share photos of the damage?', 'whatsapp', 0.10),
  ('d1000000-0000-0000-0000-000000000001', 'customer', 'Amit Patel', 'Here are the photos. The front bumper and headlight are completely smashed. How long will the claim process take?', 'whatsapp', -0.40),
  ('d1000000-0000-0000-0000-000000000001', 'agent', 'Priya Sharma', 'Hi Amit, I''m Priya from the claims team. I''ve reviewed the photos. Your claim has been registered as CLM-2026-1847. Typically motor claims are processed within 7-10 working days. I''ll arrange a surveyor visit within 48 hours.', 'whatsapp', 0.30);

-- Messages for conversation 2 (Email - Health Policy Renewal)
INSERT INTO messages (conversation_id, sender_type, sender_name, content, channel, sentiment_score) VALUES
  ('d1000000-0000-0000-0000-000000000002', 'customer', 'Sneha Reddy', 'Subject: Health Insurance Renewal - Policy HI-2023-56789\n\nDear Team,\n\nMy health insurance policy is due for renewal next month. I would like to know:\n1. What is the revised premium for this year?\n2. Are there any new benefits added?\n3. Can I add my spouse to the same policy?\n\nRegards,\nSneha Reddy', 'email', 0.20),
  ('d1000000-0000-0000-0000-000000000002', 'bot', 'SandyCX Bot', 'Thank you for reaching out about your policy renewal, Sneha. I''ve pulled up your policy details:\n\n• Policy: HI-2023-56789\n• Current Premium: ₹18,500/year\n• Renewal Date: May 15, 2026\n\nI''m routing this to a policy specialist who can provide detailed answers about premium changes, new benefits, and adding a family member. You''ll receive a response within 2 hours.', 'email', 0.30);

-- Messages for conversation 3 (Chat - Salvage Inquiry)
INSERT INTO messages (conversation_id, sender_type, sender_name, content, channel, sentiment_score) VALUES
  ('d1000000-0000-0000-0000-000000000003', 'customer', 'Vikram Singh', 'Hi, I''m interested in the salvage vehicle auction process. We''re a used auto parts dealer and want to understand how InsurancePe handles salvage inventory.', 'chat', 0.40),
  ('d1000000-0000-0000-0000-000000000003', 'bot', 'SandyCX Bot', 'Welcome Vikram! You''re asking about our salvage vehicle program - this is one of our specialty areas. InsurancePe holds a world patent on insurance salvage processing. Let me connect you with our salvage specialist who can walk you through the auction process and partnership opportunities.', 'chat', 0.50),
  ('d1000000-0000-0000-0000-000000000003', 'agent', 'Rahul Verma', 'Hi Vikram! Thanks for your interest. Our patented salvage process includes digital cataloging, AI-based valuation, and transparent bidding. We currently have 45+ vehicles in the salvage pipeline. Would you like to schedule a detailed walkthrough of our salvage portal?', 'chat', 0.60);

-- Messages for conversation 4 (Chat - New Customer)
INSERT INTO messages (conversation_id, sender_type, sender_name, content, channel, sentiment_score) VALUES
  ('d1000000-0000-0000-0000-000000000004', 'customer', 'Meera Joshi', 'Hello, I''m looking for a term life insurance policy. I''m 32 years old, non-smoker. What plans do you offer?', 'chat', 0.50),
  ('d1000000-0000-0000-0000-000000000004', 'bot', 'SandyCX Bot', 'Hi Meera! Great choice looking into term life insurance at 32. Based on your age and non-smoker status, here are our recommended plans:\n\n1. **Shield Basic** - ₹1 Cr cover, ₹8,200/year\n2. **Shield Plus** - ₹1.5 Cr cover with critical illness rider, ₹12,400/year\n3. **Shield Premium** - ₹2 Cr cover with comprehensive riders, ₹16,800/year\n\nWould you like a detailed comparison or want to speak with an advisor?', 'chat', 0.40);

-- Canned Responses
INSERT INTO canned_responses (title, content, category, shortcode) VALUES
  ('Greeting', 'Hello! Welcome to InsurancePe. How can I assist you today?', 'general', '/greet'),
  ('Claim Acknowledgment', 'Thank you for reporting your claim. Your claim ID is {{claim_id}}. We will process it within 7-10 working days.', 'claims', '/claimack'),
  ('Policy Renewal Info', 'Your policy {{policy_id}} is due for renewal on {{date}}. The revised premium is {{amount}}. Would you like to proceed with renewal?', 'policy', '/renew'),
  ('Salvage Inquiry', 'Thank you for your interest in our salvage program. InsurancePe''s patented salvage process offers transparent bidding and AI-based valuation. Let me connect you with our specialist.', 'salvage', '/salvage'),
  ('Escalation', 'I understand this is important to you. Let me escalate this to a senior specialist who can provide better assistance. Please hold for a moment.', 'general', '/escalate'),
  ('Closing', 'Thank you for contacting InsurancePe! If you need anything else, don''t hesitate to reach out. Have a great day!', 'general', '/close');

-- Knowledge Base for AI RAG
INSERT INTO knowledge_base (title, content, category, tags) VALUES
  ('Motor Insurance Claims Process', 'To file a motor insurance claim: 1. Report the incident within 24 hours. 2. Share photos of damage and FIR copy (if applicable). 3. A surveyor will be assigned within 48 hours. 4. Claim is processed within 7-10 working days after survey. 5. Settlement is made via NEFT to registered bank account. Required documents: Policy copy, RC book, driving license, FIR (if theft/third-party), photos of damage.', 'claims', ARRAY['motor', 'claim', 'accident', 'damage']),
  ('Health Insurance Renewal', 'Health insurance renewal process: Policy can be renewed up to 30 days before expiry. No medical check-up needed for renewals within grace period. Premium may change based on claim history and age bracket. Family floater plans allow adding/removing members during renewal. Portability is available under IRDAI guidelines.', 'policy', ARRAY['health', 'renewal', 'premium', 'family']),
  ('Salvage Vehicle Program', 'InsurancePe''s patented salvage program: We hold the world''s first patent on insurance salvage processing. Features include: AI-based vehicle valuation, digital cataloging with 360° imagery, transparent online bidding platform, nationwide dealer network, and compliance with IRDAI salvage guidelines. Dealers can register on our portal to participate in salvage auctions.', 'salvage', ARRAY['salvage', 'auction', 'patent', 'dealer']),
  ('Life Insurance Plans', 'Term life insurance plans: Shield Basic (₹1Cr cover, starting ₹6,500/year for age 25), Shield Plus (₹1.5Cr with critical illness rider), Shield Premium (₹2Cr with comprehensive riders including accidental death, disability, and critical illness). All plans offer: Online purchase, free look period of 15 days, tax benefits under Section 80C, claim settlement ratio of 98.5%.', 'policy', ARRAY['life', 'term', 'plans', 'premium']);

-- Function to update conversation updated_at timestamp
CREATE OR REPLACE FUNCTION update_conversation_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE conversations SET updated_at = NOW() WHERE id = NEW.conversation_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_conversation
AFTER INSERT ON messages
FOR EACH ROW
EXECUTE FUNCTION update_conversation_timestamp();
