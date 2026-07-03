import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api.js';
import { 
  ArrowLeft, 
  User, 
  Calendar, 
  AlertTriangle, 
  Paperclip, 
  FileText, 
  Eye, 
  Clock, 
  Download 
} from 'lucide-react';
import toast from 'react-hot-toast';

const AnnouncementDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [announcement, setAnnouncement] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDetails = async () => {
    try {
      const { data } = await api.get(`/announcements/${id}`);
      setAnnouncement(data);
    } catch (err) {
      toast.error('Failed to load announcement details.');
      navigate('/notifications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, [id]);

  if (loading) {
    return (
      <div className="p-8 space-y-6 animate-pulse max-w-3xl mx-auto">
        <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded w-1/4"></div>
        <div className="h-40 bg-slate-200 dark:bg-slate-800 rounded-3xl"></div>
      </div>
    );
  }

  if (!announcement) {
    return (
      <div className="text-center p-12 text-slate-400">
        <p>Announcement not found.</p>
        <button onClick={() => navigate(-1)} className="mt-4 text-xs font-bold text-primary-500 hover:underline flex items-center justify-center mx-auto space-x-1">
          <ArrowLeft className="h-4 w-4" /> <span>Go Back</span>
        </button>
      </div>
    );
  }

  // Priority color tags
  const priorityColors = {
    High: 'bg-rose-50 text-rose-600 dark:bg-rose-950/20 dark:text-rose-400 border-rose-100 dark:border-rose-900/30',
    Medium: 'bg-amber-50 text-amber-600 dark:bg-amber-950/20 dark:text-amber-400 border-amber-100 dark:border-amber-900/30',
    Low: 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400 border-slate-200 dark:border-slate-700'
  };

  const hasAttachment = !!announcement.attachment;
  const isImage = hasAttachment && (
    announcement.attachment.endsWith('.jpg') || 
    announcement.attachment.endsWith('.jpeg') || 
    announcement.attachment.endsWith('.png') || 
    announcement.attachment.endsWith('.webp') ||
    announcement.attachment.includes('/uploads/announcement') // fallback pattern
  );
  
  // Clean URL for local uploads fallback
  const getAttachmentUrl = (filePath) => {
    if (!filePath) return '';
    if (filePath.startsWith('http')) return filePath;
    const backendHost = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace('/api', '');
    return `${backendHost}${filePath}`;
  };

  return (
    <div className="p-6 space-y-6 max-w-3xl mx-auto font-sans">
      {/* Back link */}
      <button 
        onClick={() => navigate(-1)} 
        className="flex items-center space-x-1.5 text-xs text-slate-500 hover:text-slate-800 dark:hover:text-white transition font-bold"
      >
        <ArrowLeft className="h-4.5 w-4.5" />
        <span>Back to Notifications</span>
      </button>

      {/* Main Content card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl shadow-sm p-6 sm:p-8 space-y-6">
        
        {/* Header meta */}
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <span className={`inline-flex items-center border text-[9px] font-extrabold px-2.5 py-0.5 rounded-full ${priorityColors[announcement.priority]}`}>
                {announcement.priority} Priority
              </span>
              {announcement.isPinned && (
                <span className="bg-primary-50 text-primary-600 border border-primary-100 dark:bg-primary-950/20 dark:text-primary-400 dark:border-primary-900/30 text-[9px] font-extrabold px-2.5 py-0.5 rounded-full">
                  Pinned
                </span>
              )}
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-800 dark:text-white leading-tight">
              {announcement.title}
            </h1>
          </div>
        </div>

        {/* Poster details */}
        <div className="flex items-center space-x-3.5 p-4 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-100 dark:border-slate-850">
          <img 
            src={announcement.createdBy?.profileImage || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100'} 
            alt="Poster avatar" 
            className="w-10 h-10 rounded-full object-cover border border-slate-200"
            onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100'; }}
          />
          <div>
            <p className="text-xs font-extrabold text-slate-800 dark:text-white">
              {announcement.createdBy ? `${announcement.createdBy.firstName} ${announcement.createdBy.lastName}` : 'Deleted Admin'}
            </p>
            <div className="flex items-center space-x-2 text-[10px] text-slate-400 mt-0.5">
              <span className="flex items-center"><Calendar className="h-3.5 w-3.5 mr-1" /> {new Date(announcement.createdAt).toLocaleDateString()}</span>
              <span>•</span>
              <span className="flex items-center"><Clock className="h-3.5 w-3.5 mr-1" /> {new Date(announcement.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
          </div>
        </div>

        {/* Description body */}
        <div className="text-xs sm:text-sm text-slate-650 dark:text-slate-300 leading-relaxed whitespace-pre-wrap font-medium">
          {announcement.description}
        </div>

        {/* Attachment rendering */}
        {hasAttachment && (
          <div className="border-t border-slate-100 dark:border-slate-800 pt-6 space-y-4">
            <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center space-x-1">
              <Paperclip className="h-4 w-4" />
              <span>Attachment</span>
            </h4>

            {isImage ? (
              <div className="relative rounded-2xl overflow-hidden border border-slate-200 max-h-96 max-w-md bg-slate-50">
                <img 
                  src={getAttachmentUrl(announcement.attachment)} 
                  alt="Attachment Preview" 
                  className="w-full h-auto object-cover max-h-96" 
                />
              </div>
            ) : (
              <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/40 border border-slate-150 dark:border-slate-850 rounded-2xl">
                <div className="flex items-center space-x-3">
                  <div className="p-2.5 bg-rose-50 text-rose-500 rounded-xl">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-800 dark:text-white">Announcement Attachment</p>
                    <span className="text-[10px] text-slate-400">PDF Document / File Attachment</span>
                  </div>
                </div>
                <a 
                  href={getAttachmentUrl(announcement.attachment)} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="bg-white hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 p-2 rounded-xl text-slate-750 dark:text-slate-300 transition duration-150"
                  title="Download File"
                >
                  <Download className="h-4 w-4" />
                </a>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AnnouncementDetails;
