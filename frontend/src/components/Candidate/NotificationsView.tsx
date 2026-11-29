import React, { useState } from 'react';
import { Bell, CheckCheck, Briefcase, Award, MessageSquare, CheckCircle2 } from 'lucide-react';
import { User } from '../../types';

interface NotificationsViewProps {
  currentUser: User | null;
}

interface NotificationItem {
  id: number;
  title: string;
  description: string;
  time: string;
  isRead: boolean;
  type: 'shortlist' | 'match' | 'reply' | 'score' | 'system';
}

export const NotificationsView: React.FC<NotificationsViewProps> = ({ currentUser }) => {
  const [notifications, setNotifications] = useState<NotificationItem[]>([
    {
      id: 1,
      title: "Your application for Senior Java Developer has been shortlisted.",
      description: "Google Talent Acquisition reviewed your profile and moved your status to Shortlisted.",
      time: "2h ago",
      isRead: false,
      type: "shortlist"
    },
    {
      id: 2,
      title: "New job matches are available for you.",
      description: "3 new high-matching roles found: Frontend Developer at Microsoft, Cloud Architect at AWS.",
      time: "5h ago",
      isRead: false,
      type: "match"
    },
    {
      id: 3,
      title: "You received a reply from Google.",
      description: "HR recruiter scheduled a technical phone screen. Check your registered email for details.",
      time: "1d ago",
      isRead: true,
      type: "reply"
    },
    {
      id: 4,
      title: "Your resume score has been updated to 92%.",
      description: "AI Resume Parser calibrated your latest project achievements and enhanced skill matches.",
      time: "1d ago",
      isRead: true,
      type: "score"
    }
  ]);

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  const getBadgeColor = (type: string) => {
    switch (type) {
      case 'shortlist': return 'bg-amber-500';
      case 'match': return 'bg-blue-500';
      case 'reply': return 'bg-purple-500';
      case 'score': return 'bg-emerald-500';
      default: return 'bg-blue-600';
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'shortlist': return <Briefcase className="w-4 h-4 text-amber-500" />;
      case 'match': return <Bell className="w-4 h-4 text-blue-500" />;
      case 'reply': return <MessageSquare className="w-4 h-4 text-purple-500" />;
      case 'score': return <Award className="w-4 h-4 text-emerald-500" />;
      default: return <Bell className="w-4 h-4 text-blue-500" />;
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      {/* Header bar matching Blueprint Screen 11 */}
      <div className="flex items-center justify-between bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2.5">
            <Bell className="w-6 h-6 text-blue-600" /> Notifications
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Stay updated with the latest activities and platform status.
          </p>
        </div>
        <button
          onClick={markAllAsRead}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all"
        >
          <CheckCheck className="w-4 h-4 text-blue-600" />
          <span>Mark all as read</span>
        </button>
      </div>

      {/* Notifications List Card */}
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm divide-y divide-slate-100 overflow-hidden">
        {notifications.map((item) => (
          <div
            key={item.id}
            className={`p-5 flex items-start gap-4 transition-all hover:bg-slate-50/80 ${
              !item.isRead ? 'bg-blue-50/20' : ''
            }`}
          >
            {/* Color Dot Indicator */}
            <div className="pt-1 flex items-center gap-2">
              <span className={`w-2.5 h-2.5 rounded-full ${getBadgeColor(item.type)} shrink-0`} />
            </div>

            {/* Notification Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-baseline justify-between gap-2">
                <h4 className={`text-sm ${!item.isRead ? 'font-bold text-slate-900' : 'font-medium text-slate-700'}`}>
                  {item.title}
                </h4>
                <span className="text-[11px] font-semibold text-slate-400 shrink-0">
                  {item.time}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                {item.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
