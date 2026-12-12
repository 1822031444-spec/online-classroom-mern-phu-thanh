import { CheckCircle2, XCircle } from 'lucide-react';

export default function Toast({ message, type = 'success', onClose }) {
  if (!message) return null;
  return <button className={`toast toast-${type}`} onClick={onClose}>{type === 'success' ? <CheckCircle2 /> : <XCircle />}<span>{message}</span></button>;
}
