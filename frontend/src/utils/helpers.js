import { clsx } from 'clsx';

export const cn = (...args) => clsx(...args);

export const channelConfig = {
  chat: { label: 'Live Chat', color: 'bg-violet-100 text-violet-700', dot: 'bg-violet-500', icon: 'MessageCircle' },
  whatsapp: { label: 'WhatsApp', color: 'bg-green-100 text-green-700', dot: 'bg-green-500', icon: 'Phone' },
  email: { label: 'Email', color: 'bg-blue-100 text-blue-700', dot: 'bg-blue-500', icon: 'Mail' },
  voice: { label: 'Voice', color: 'bg-amber-100 text-amber-700', dot: 'bg-amber-500', icon: 'PhoneCall' },
  sms: { label: 'SMS', color: 'bg-pink-100 text-pink-700', dot: 'bg-pink-500', icon: 'MessageSquare' },
};

export const sentimentConfig = {
  frustrated: { label: 'Frustrated', color: 'bg-red-100 text-red-700', emoji: '😤' },
  negative: { label: 'Negative', color: 'bg-orange-100 text-orange-700', emoji: '😟' },
  neutral: { label: 'Neutral', color: 'bg-slate-100 text-slate-700', emoji: '😐' },
  positive: { label: 'Positive', color: 'bg-emerald-100 text-emerald-700', emoji: '🙂' },
  happy: { label: 'Happy', color: 'bg-green-100 text-green-700', emoji: '😊' },
};

export const priorityConfig = {
  low: { label: 'Low', color: 'bg-slate-100 text-slate-600' },
  medium: { label: 'Medium', color: 'bg-blue-100 text-blue-700' },
  high: { label: 'High', color: 'bg-orange-100 text-orange-700' },
  urgent: { label: 'Urgent', color: 'bg-red-100 text-red-700' },
};

export const statusConfig = {
  open: { label: 'Open', color: 'bg-yellow-100 text-yellow-700' },
  assigned: { label: 'Assigned', color: 'bg-blue-100 text-blue-700' },
  pending: { label: 'Pending', color: 'bg-orange-100 text-orange-700' },
  resolved: { label: 'Resolved', color: 'bg-green-100 text-green-700' },
  closed: { label: 'Closed', color: 'bg-slate-100 text-slate-600' },
};

export function timeAgo(dateString) {
  const now = new Date();
  const date = new Date(dateString);
  const seconds = Math.floor((now - date) / 1000);
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function formatTime(dateString) {
  return new Date(dateString).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
}

export function getInitials(name) {
  if (!name) return '??';
  return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
}
