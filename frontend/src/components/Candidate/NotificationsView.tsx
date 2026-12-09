import React, { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { Bell, CheckCheck, Briefcase, Award, MessageSquare, CheckCircle2, Loader2 } from 'lucide-react';
import { InAppNotification, User } from '../../types';
import { api, NOTIFICATIONS_CHANGED_EVENT } from '../../services/api';

interface NotificationsViewProps {
  currentUser: User | null;
  onNavigate: (tab: string) => void;
}

const getErrorMessage = (error: unknown, fallback: string): string => {
  if (axios.isAxiosError<{ error?: string; message?: string }>(error)) {
    return error.response?.data?.error || error.response?.data?.message || error.message || fallback;
  }
  return error instanceof Error ? error.message : fallback;
};

const getIcon = (type: string) => {
  switch (type) {
    case 'APPLICATION_STATUS':
    case 'APPLICATION_SUBMITTED':
    case 'NEW_APPLICATION':
    case 'JOB_PENDING_APPROVAL':
    case 'JOB_APPROVED':
    case 'JOB_REJECTED':
      return <Briefcase className="w-4 h-4 text-blue-600" />;
    case 'INTERVIEW_SCHEDULED':
      return <CheckCircle2 className="w-4 h-4 text-emerald-600" />;
    case 'COMMUNITY_COMMENT':
    case 'COMMUNITY_REPLY':
      return <MessageSquare className="w-4 h-4 text-purple-600" />;
    case 'RESUME_ANALYZED':
      return <Award className="w-4 h-4 text-amber-600" />;
    default:
      return <Bell className="w-4 h-4 text-slate-500" />;
  }
};

export const NotificationsView: React.FC<NotificationsViewProps> = ({ currentUser, onNavigate }) => {
  const [notifications, setNotifications] = useState<InAppNotification[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  const loadNotifications = useCallback(async () => {
    if (!currentUser) {
      setNotifications([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setErrorMessage('');
    try {
      const response = await api.getNotifications();
      setNotifications(response.data);
    } catch (error: unknown) {
      setErrorMessage(getErrorMessage(error, 'Could not load notifications.'));
    } finally {
      setIsLoading(false);
    }
  }, [currentUser?.id]);

  useEffect(() => {
    void loadNotifications();
  }, [loadNotifications]);

  const markRead = async (item: InAppNotification) => {
    if (item.read) return;
    setIsUpdating(true);
    setErrorMessage('');
    try {
      await api.markNotificationRead(item.id);
      setNotifications((previous) => previous.map((notification) =>
        notification.id === item.id ? { ...notification, read: true } : notification
      ));
      window.dispatchEvent(new Event(NOTIFICATIONS_CHANGED_EVENT));
    } catch (error: unknown) {
      setErrorMessage(getErrorMessage(error, 'Could not mark the notification as read.'));
    } finally {
      setIsUpdating(false);
    }
  };

  const markAllRead = async () => {
    if (isUpdating || notifications.every((item) => item.read)) return;
    setIsUpdating(true);
    setErrorMessage('');
    try {
      await api.markAllNotificationsRead();
      setNotifications((previous) => previous.map((item) => ({ ...item, read: true })));
      window.dispatchEvent(new Event(NOTIFICATIONS_CHANGED_EVENT));
    } catch (error: unknown) {
      setErrorMessage(getErrorMessage(error, 'Could not mark notifications as read.'));
    } finally {
      setIsUpdating(false);
    }
  };

  const openNotification = async (item: InAppNotification) => {
    await markRead(item);
    if (item.targetPath?.startsWith('/')) {
      onNavigate(item.targetPath.slice(1));
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center justify-between bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2.5">
            <Bell className="w-6 h-6 text-blue-600" /> Notifications
          </h1>
          <p className="text-xs text-slate-500 mt-1">Updates about your jobs, applications, and account.</p>
        </div>
        <button
          type="button"
          onClick={() => void markAllRead()}
          disabled={isUpdating || notifications.every((item) => item.read)}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-50 disabled:cursor-not-allowed text-slate-700 text-xs font-bold transition-all"
        >
          {isUpdating ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCheck className="w-4 h-4 text-blue-600" />}
          <span>Mark all as read</span>
        </button>
      </div>

      {errorMessage && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {errorMessage}
          <button type="button" onClick={() => void loadNotifications()} className="ml-3 font-semibold underline">
            Retry
          </button>
        </div>
      )}

      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm divide-y divide-slate-100 overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center gap-2 p-10 text-sm text-slate-500">
            <Loader2 className="w-4 h-4 animate-spin" /> Loading notifications...
          </div>
        ) : notifications.length === 0 ? (
          <div className="p-10 text-center">
            <Bell className="w-8 h-8 text-slate-300 mx-auto mb-3" />
            <p className="font-semibold text-slate-700">You are all caught up</p>
            <p className="text-sm text-slate-500 mt-1">New activity will appear here.</p>
          </div>
        ) : notifications.map((item) => (
          <div
            key={item.id}
            className={`p-5 flex items-start gap-4 transition-colors ${!item.read ? 'bg-blue-50/30' : 'hover:bg-slate-50/80'}`}
          >
            <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100">
              {getIcon(item.type)}
            </span>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-3">
                <button
                  type="button"
                  onClick={() => void openNotification(item)}
                  className={`text-left text-sm hover:text-blue-700 ${item.read ? 'font-medium text-slate-700' : 'font-bold text-slate-900'}`}
                >
                  {item.title}
                </button>
                <time className="text-[11px] font-semibold text-slate-400 shrink-0" dateTime={item.createdAt}>
                  {new Date(item.createdAt).toLocaleString()}
                </time>
              </div>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">{item.message}</p>
              {!item.read && (
                <button
                  type="button"
                  onClick={() => void markRead(item)}
                  disabled={isUpdating}
                  className="mt-2 text-xs font-semibold text-blue-700 hover:text-blue-900 disabled:opacity-50"
                >
                  Mark as read
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
