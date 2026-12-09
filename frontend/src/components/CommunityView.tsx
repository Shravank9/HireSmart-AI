import React, { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import {
  AlertTriangle,
  Bookmark,
  CornerDownRight,
  Flag,
  Heart,
  ImagePlus,
  Loader2,
  MapPin,
  MessageSquare,
  Plus,
  RefreshCw,
  Send,
  Share2,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserPlus,
  X
} from 'lucide-react';
import { CommunityComment, CommunityPost, CommunityReport, PublicCommunityProfile, User } from '../types';
import { api } from '../services/api';

interface CommunityViewProps {
  currentUser: User | null;
  onRequireAuth?: () => void;
}

const categories: Array<{ value: CommunityPost['category']; label: string }> = [
  { value: 'DISCUSSION', label: 'Discussion' },
  { value: 'CAREER_ADVICE', label: 'Career advice' },
  { value: 'INTERVIEW_TIPS', label: 'Interview tips' },
  { value: 'JOB_SEARCH', label: 'Job search' },
  { value: 'PROJECT_SHOWCASE', label: 'Project showcase' },
  { value: 'PLACEMENT_EXPERIENCE', label: 'Placement experience' },
  { value: 'INTERNSHIP_EXPERIENCE', label: 'Internship experience' },
  { value: 'CAREER_UPDATE', label: 'Career update' }
];

const getErrorMessage = (error: unknown, fallback: string): string => {
  if (axios.isAxiosError<{ error?: string; message?: string }>(error)) {
    return error.response?.data?.error || error.response?.data?.message || error.message || fallback;
  }
  return error instanceof Error ? error.message : fallback;
};

const formatDate = (date: string) => new Date(date).toLocaleString();

const CommunityPostMediaGallery: React.FC<{ urls: string[] }> = ({ urls }) => {
  const [sources, setSources] = useState<string[]>([]);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let active = true;
    const objectUrls: string[] = [];
    setHasError(false);
    setSources([]);

    Promise.all(urls.map((u) => api.getCommunityMediaUrl(u)))
      .then((responses) => {
        responses.forEach((res) => {
          objectUrls.push(URL.createObjectURL(res.data));
        });
        if (active) {
          setSources(objectUrls);
        } else {
          objectUrls.forEach((u) => URL.revokeObjectURL(u));
        }
      })
      .catch(() => {
        if (active) setHasError(true);
      });

    return () => {
      active = false;
      objectUrls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [urls]);

  if (hasError) {
    return <p className="mt-4 rounded-lg bg-slate-50 p-3 text-xs text-slate-500">Image attachment is unavailable.</p>;
  }
  if (sources.length === 0) {
    return <div className="mt-4 h-48 animate-pulse rounded-xl bg-slate-100" aria-label="Loading images" />;
  }
  if (sources.length === 1) {
    return (
      <img
        src={sources[0]}
        alt="Community post attachment"
        className="mt-4 max-h-[28rem] w-full rounded-xl border border-slate-100 object-contain bg-slate-50"
      />
    );
  }
  return (
    <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
      {sources.map((src, idx) => (
        <img
          key={idx}
          src={src}
          alt={`Post attachment ${idx + 1}`}
          className="h-56 w-full rounded-xl border border-slate-100 object-cover bg-slate-50"
        />
      ))}
    </div>
  );
};

export const CommunityView: React.FC<CommunityViewProps> = ({ currentUser, onRequireAuth }) => {
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [feedMode, setFeedMode] = useState<'LATEST' | 'TRENDING' | 'FOLLOWING' | 'SAVED'>('LATEST');
  const [comments, setComments] = useState<Record<number, CommunityComment[]>>({});
  const [expandedComments, setExpandedComments] = useState<number[]>([]);
  const [replyingTo, setReplyingTo] = useState<Record<number, CommunityComment | null>>({});
  const [reports, setReports] = useState<CommunityReport[]>([]);
  const [showModeration, setShowModeration] = useState(false);
  const [content, setContent] = useState('');
  const [mediaFiles, setMediaFiles] = useState<File[]>([]);
  const [category, setCategory] = useState<CommunityPost['category']>('DISCUSSION');
  const [commentDrafts, setCommentDrafts] = useState<Record<number, string>>({});
  const [reportingPostId, setReportingPostId] = useState<number | null>(null);
  const [reportReason, setReportReason] = useState('SPAM');
  const [reportDetails, setReportDetails] = useState('');
  const [editingPostId, setEditingPostId] = useState<number | null>(null);
  const [selectedProfile, setSelectedProfile] = useState<PublicCommunityProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [shareFeedbackPostId, setShareFeedbackPostId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [page, setPage] = useState(0);
  const [errorMessage, setErrorMessage] = useState('');
  const isAdmin = currentUser?.role === 'ADMIN';

  const requireLoginOrRun = (fn: () => void) => {
    if (!currentUser) {
      if (onRequireAuth) onRequireAuth();
      else setErrorMessage('Please sign in to interact with community posts.');
      return;
    }
    fn();
  };

  const loadPosts = useCallback(async (nextPage = 0, append = false, activeFeed = feedMode) => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      const response = await api.getCommunityPosts(nextPage, 20, activeFeed);
      setPosts((previous) => append ? [...previous, ...response.data] : response.data);
      setPage(nextPage);
      setHasMore(response.data.length === 20);
    } catch (error: unknown) {
      setErrorMessage(getErrorMessage(error, 'Could not load community posts.'));
    } finally {
      setIsLoading(false);
    }
  }, [feedMode]);

  const loadReports = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      const response = await api.getCommunityReports();
      setReports(response.data);
    } catch (error: unknown) {
      setErrorMessage(getErrorMessage(error, 'Could not load moderation reports.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPosts(0, false, feedMode);
  }, [loadPosts, feedMode]);

  useEffect(() => {
    if (showModeration && isAdmin) void loadReports();
  }, [showModeration, isAdmin, loadReports]);

  const savePost = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!currentUser) {
      onRequireAuth?.();
      return;
    }
    if (!content.trim() || isSaving) return;
    setIsSaving(true);
    setErrorMessage('');
    try {
      if (editingPostId !== null) {
        const response = await api.updateCommunityPost(editingPostId, content, category);
        setPosts((previous) => previous.map((post) => post.id === editingPostId ? response.data : post));
        setEditingPostId(null);
      } else {
        const response = await api.createCommunityPost(content, category, mediaFiles);
        setPosts((previous) => [response.data, ...previous]);
      }
      setContent('');
      setMediaFiles([]);
      setCategory('DISCUSSION');
    } catch (error: unknown) {
      setErrorMessage(getErrorMessage(error, 'Could not save your post.'));
    } finally {
      setIsSaving(false);
    }
  };

  const toggleLike = async (post: CommunityPost) => {
    requireLoginOrRun(async () => {
      setErrorMessage('');
      try {
        const response = await api.toggleCommunityLike(post.id);
        setPosts((previous) => previous.map((item) => item.id === post.id ? response.data : item));
      } catch (error: unknown) {
        setErrorMessage(getErrorMessage(error, 'Could not update the reaction.'));
      }
    });
  };

  const toggleSave = async (post: CommunityPost) => {
    requireLoginOrRun(async () => {
      setErrorMessage('');
      try {
        const response = await api.toggleCommunitySave(post.id);
        setPosts((previous) => {
          const updated = previous.map((item) => item.id === post.id ? response.data : item);
          return feedMode === 'SAVED' && !response.data.savedByMe
            ? updated.filter((item) => item.id !== post.id)
            : updated;
        });
      } catch (error: unknown) {
        setErrorMessage(getErrorMessage(error, 'Could not update saved post.'));
      }
    });
  };

  const handleShare = async (post: CommunityPost) => {
    try {
      const shareText = `${post.authorName} on HireSmart AI Community:\n"${post.content.slice(0, 160)}${post.content.length > 160 ? '...' : ''}"`;
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(`${shareText}\n${window.location.origin}`);
      }
      if (currentUser) {
        const response = await api.shareCommunityPost(post.id);
        setPosts((previous) => previous.map((item) => item.id === post.id ? response.data : item));
      }
      setShareFeedbackPostId(post.id);
      setTimeout(() => setShareFeedbackPostId(null), 2000);
    } catch {
      // Ignore clipboard permission denials
    }
  };

  const toggleFollow = async (targetUserId: number) => {
    requireLoginOrRun(async () => {
      try {
        const res = await api.toggleFollowUser(targetUserId);
        const nowFollowing = res.data.following;
        setPosts((previous) =>
          previous.map((p) => p.authorId === targetUserId ? { ...p, authorFollowedByMe: nowFollowing } : p)
        );
        if (selectedProfile && selectedProfile.userId === targetUserId) {
          setSelectedProfile({
            ...selectedProfile,
            followedByMe: nowFollowing,
            followersCount: res.data.followersCount
          });
        }
      } catch (error: unknown) {
        setErrorMessage(getErrorMessage(error, 'Could not update follow status.'));
      }
    });
  };

  const openPublicProfile = async (targetUserId: number) => {
    setProfileLoading(true);
    try {
      const res = await api.getCommunityPublicProfile(targetUserId);
      setSelectedProfile(res.data);
    } catch (error: unknown) {
      setErrorMessage(getErrorMessage(error, 'Could not load profile.'));
    } finally {
      setProfileLoading(false);
    }
  };

  const toggleComments = async (postId: number) => {
    if (expandedComments.includes(postId)) {
      setExpandedComments((previous) => previous.filter((id) => id !== postId));
      return;
    }
    setExpandedComments((previous) => [...previous, postId]);
    if (comments[postId]) return;
    setErrorMessage('');
    try {
      const response = await api.getCommunityComments(postId);
      setComments((previous) => ({ ...previous, [postId]: response.data }));
    } catch (error: unknown) {
      setErrorMessage(getErrorMessage(error, 'Could not load comments.'));
    }
  };

  const addComment = async (event: React.FormEvent, postId: number) => {
    event.preventDefault();
    if (!currentUser) {
      onRequireAuth?.();
      return;
    }
    const draft = commentDrafts[postId]?.trim();
    if (!draft || isSaving) return;
    setIsSaving(true);
    setErrorMessage('');
    try {
      const parentComment = replyingTo[postId];
      const response = await api.addCommunityComment(postId, draft, parentComment?.id ?? null);
      setComments((previous) => ({ ...previous, [postId]: [...(previous[postId] || []), response.data] }));
      setPosts((previous) => previous.map((post) => post.id === postId
        ? { ...post, commentCount: post.commentCount + 1 }
        : post));
      setCommentDrafts((previous) => ({ ...previous, [postId]: '' }));
      setReplyingTo((previous) => ({ ...previous, [postId]: null }));
    } catch (error: unknown) {
      setErrorMessage(getErrorMessage(error, 'Could not add your comment.'));
    } finally {
      setIsSaving(false);
    }
  };

  const removePost = async (post: CommunityPost) => {
    if (!window.confirm('Remove this community post?')) return;
    setErrorMessage('');
    try {
      await api.removeCommunityPost(post.id);
      setPosts((previous) => previous.filter((item) => item.id !== post.id));
    } catch (error: unknown) {
      setErrorMessage(getErrorMessage(error, 'Could not remove the post.'));
    }
  };

  const submitReport = async (event: React.FormEvent, postId: number) => {
    event.preventDefault();
    setIsSaving(true);
    setErrorMessage('');
    try {
      await api.reportCommunityPost(postId, reportReason, reportDetails);
      setReportingPostId(null);
      setReportDetails('');
    } catch (error: unknown) {
      setErrorMessage(getErrorMessage(error, 'Could not submit the report.'));
    } finally {
      setIsSaving(false);
    }
  };

  const moderate = async (report: CommunityReport, action: 'REMOVE_POST' | 'DISMISS') => {
    setIsSaving(true);
    setErrorMessage('');
    try {
      await api.moderateCommunityReport(report.id, action);
      setReports((previous) => previous.filter((item) => item.id !== report.id));
      if (action === 'REMOVE_POST') {
        setPosts((previous) => previous.filter((post) => post.id !== report.postId));
      }
    } catch (error: unknown) {
      setErrorMessage(getErrorMessage(error, 'Could not complete moderation action.'));
    } finally {
      setIsSaving(false);
    }
  };

  const beginEdit = (post: CommunityPost) => {
    setEditingPostId(post.id);
    setContent(post.content);
    setCategory(post.category);
    setMediaFiles([]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-bold text-slate-900">
            <MessageSquare className="h-5 w-5 text-[#4338CA]" /> HireSmart Community
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Share projects, placement stories, interview insights, and career discussions.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {!showModeration && (
            <div className="inline-flex p-1 bg-slate-100 rounded-xl gap-1 text-xs font-bold">
              {(['LATEST', 'TRENDING'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFeedMode(tab)}
                  className={`px-3 py-1.5 rounded-lg transition-all ${
                    feedMode === tab ? 'bg-white text-[#4338CA] shadow-sm' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab === 'LATEST' ? 'Latest' : 'Trending'}
                </button>
              ))}
              {currentUser && (
                <>
                  <button
                    type="button"
                    onClick={() => setFeedMode('FOLLOWING')}
                    className={`px-3 py-1.5 rounded-lg transition-all ${
                      feedMode === 'FOLLOWING' ? 'bg-white text-[#4338CA] shadow-sm' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Following
                  </button>
                  <button
                    type="button"
                    onClick={() => setFeedMode('SAVED')}
                    className={`px-3 py-1.5 rounded-lg transition-all ${
                      feedMode === 'SAVED' ? 'bg-white text-[#4338CA] shadow-sm' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Saved
                  </button>
                </>
              )}
            </div>
          )}
          {isAdmin && (
            <button
              type="button"
              onClick={() => setShowModeration((previous) => !previous)}
              className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              {showModeration ? <MessageSquare className="h-4 w-4" /> : <ShieldCheck className="h-4 w-4" />}
              {showModeration ? 'View feed' : 'Moderation queue'}
            </button>
          )}
        </div>
      </header>

      {errorMessage && (
        <div role="alert" className="flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{errorMessage}</span>
          <button type="button" onClick={() => void (showModeration ? loadReports() : loadPosts(0, false, feedMode))} aria-label="Retry" className="font-semibold underline">Retry</button>
        </div>
      )}

      {!showModeration && currentUser && currentUser.role !== 'ADMIN' && (
        <form onSubmit={savePost} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <label htmlFor="community-post-content" className="mb-2 block text-sm font-bold text-slate-800">
            {editingPostId === null ? 'Share an update or start a discussion' : 'Edit your post'}
          </label>
          <textarea
            id="community-post-content"
            value={content}
            onChange={(event) => setContent(event.target.value)}
            maxLength={5000}
            required
            rows={3}
            placeholder="Share a project showcase, placement milestone, interview experience, or hiring announcement..."
            className="w-full resize-y rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-[#4338CA] focus:ring-2 focus:ring-purple-100"
          />
          {editingPostId === null && (
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                <ImagePlus className="h-4 w-4 text-[#4338CA]" />
                Add images (up to 4)
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  className="sr-only"
                  onChange={(event) => {
                    const selected = Array.from(event.target.files || []);
                    if (selected.length > 4) {
                      setErrorMessage('You can attach up to 4 images per post.');
                      event.target.value = '';
                      return;
                    }
                    const invalid = selected.find(
                      (file) => !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024
                    );
                    if (invalid) {
                      setErrorMessage('Choose JPEG, PNG, or WebP images that are 5 MB or smaller.');
                      setMediaFiles([]);
                      event.target.value = '';
                      return;
                    }
                    setErrorMessage('');
                    setMediaFiles(selected);
                  }}
                />
              </label>
              {mediaFiles.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {mediaFiles.map((f, idx) => (
                    <span key={idx} className="inline-flex items-center gap-1 rounded-full bg-purple-50 border border-purple-200 px-2.5 py-1 text-xs font-medium text-[#4338CA]">
                      {f.name}
                      <button
                        type="button"
                        onClick={() => setMediaFiles((prev) => prev.filter((_, i) => i !== idx))}
                        aria-label={`Remove ${f.name}`}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
              <span className="text-xs text-slate-400">JPEG, PNG, or WebP · up to 5 MB each</span>
            </div>
          )}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value as CommunityPost['category'])}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700"
              aria-label="Post category"
            >
              {categories.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
            </select>
            <div className="flex items-center gap-2">
              {editingPostId !== null && (
                <button type="button" onClick={() => { setEditingPostId(null); setContent(''); setMediaFiles([]); }} className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-500 hover:bg-slate-100">
                  Cancel
                </button>
              )}
              <button type="submit" disabled={isSaving || !content.trim()} className="flex items-center gap-2 rounded-xl bg-[#4338CA] px-4 py-2 text-sm font-bold text-white hover:bg-[#3730a3] disabled:cursor-not-allowed disabled:opacity-50">
                {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                {editingPostId === null ? 'Publish post' : 'Save changes'}
              </button>
            </div>
          </div>
        </form>
      )}

      {!currentUser && !showModeration && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-purple-200 bg-purple-50/70 p-4 text-sm">
          <span className="text-slate-700 font-medium">Sign in to publish posts, follow professionals, comment, and react.</span>
          {onRequireAuth && (
            <button
              type="button"
              onClick={onRequireAuth}
              className="rounded-xl bg-[#4338CA] px-4 py-2 text-xs font-bold text-white hover:bg-[#3730a3]"
            >
              Sign In to Join
            </button>
          )}
        </div>
      )}

      {showModeration && isAdmin ? (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">Pending reports</h2>
            <button type="button" onClick={() => void loadReports()} className="flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-900">
              <RefreshCw className="h-4 w-4" /> Refresh
            </button>
          </div>
          {isLoading ? (
            <div className="flex items-center justify-center gap-2 rounded-xl bg-white p-10 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin" /> Loading reports...</div>
          ) : reports.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">No pending community reports.</div>
          ) : reports.map((report) => (
            <article key={report.id} className="rounded-2xl border border-amber-200 bg-white p-5 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="flex items-center gap-2 text-sm font-bold text-amber-800"><AlertTriangle className="h-4 w-4" /> {report.reason.replace('_', ' ')}</p>
                  <p className="mt-1 text-xs text-slate-500">Reported by {report.reporterName} · {formatDate(report.createdAt)}</p>
                </div>
                <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-800">Pending</span>
              </div>
              <p className="mt-4 whitespace-pre-wrap rounded-xl bg-slate-50 p-3 text-sm text-slate-700">{report.postContent}</p>
              {report.details && <p className="mt-2 text-sm text-slate-500">Report details: {report.details}</p>}
              <div className="mt-4 flex flex-wrap justify-end gap-2">
                <button type="button" disabled={isSaving} onClick={() => void moderate(report, 'DISMISS')} className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">Dismiss report</button>
                <button type="button" disabled={isSaving} onClick={() => void moderate(report, 'REMOVE_POST')} className="rounded-lg bg-red-600 px-3 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50">Remove post</button>
              </div>
            </article>
          ))}
        </section>
      ) : (
        <section className="space-y-4">
          {isLoading && posts.length === 0 ? (
            <div className="flex items-center justify-center gap-2 rounded-xl bg-white p-10 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin" /> Loading community...</div>
          ) : posts.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
              <MessageSquare className="mx-auto h-8 w-8 text-slate-300" />
              <p className="mt-3 font-semibold text-slate-700">
                {feedMode === 'FOLLOWING' ? 'No posts from people you follow yet' : feedMode === 'SAVED' ? 'No saved posts yet' : 'No posts yet'}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                {feedMode === 'FOLLOWING' ? 'Follow authors in the Latest feed to see their updates here.' : 'Be the first to start a conversation.'}
              </p>
            </div>
          ) : posts.map((post) => {
            const isOwner = currentUser?.id === post.authorId;
            const isPublished = post.status === 'PUBLISHED';
            const canEditOrRemove = isPublished && (isOwner || isAdmin);
            const mediaList = post.mediaUrls && post.mediaUrls.length > 0 ? post.mediaUrls : (post.mediaUrl ? [post.mediaUrl] : []);
            const allComments = comments[post.id] || [];
            const topLevelComments = allComments.filter((c) => !c.parentCommentId);
            const repliesByParent = allComments.reduce<Record<number, CommunityComment[]>>((acc, c) => {
              if (c.parentCommentId) {
                acc[c.parentCommentId] = acc[c.parentCommentId] || [];
                acc[c.parentCommentId].push(c);
              }
              return acc;
            }, {});

            return (
              <article key={post.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => void openPublicProfile(post.authorId)}
                      className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-50 text-sm font-bold text-[#4338CA] hover:bg-purple-100 transition-colors"
                    >
                      {post.authorName.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase()}
                    </button>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <button
                          type="button"
                          onClick={() => void openPublicProfile(post.authorId)}
                          className="text-sm font-bold text-slate-900 hover:text-[#4338CA] transition-colors"
                        >
                          {post.authorName}
                        </button>
                        {!isOwner && currentUser && (
                          <button
                            type="button"
                            onClick={() => void toggleFollow(post.authorId)}
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold transition-colors ${
                              post.authorFollowedByMe
                                ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                : 'bg-purple-50 text-[#4338CA] hover:bg-purple-100'
                            }`}
                          >
                            {post.authorFollowedByMe ? <UserCheck className="w-3 h-3" /> : <UserPlus className="w-3 h-3" />}
                            {post.authorFollowedByMe ? 'Following' : 'Follow'}
                          </button>
                        )}
                      </div>
                      <p className="text-xs text-slate-500">
                        {post.authorRole === 'CANDIDATE' ? 'Job Seeker' : post.authorRole === 'RECRUITER' ? 'Recruiter' : 'Admin'} · {formatDate(post.createdAt)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-purple-50 px-2.5 py-1 text-[11px] font-bold text-[#4338CA]">
                      {categories.find((item) => item.value === post.category)?.label || post.category}
                    </span>
                    {canEditOrRemove && (
                      <div className="flex items-center gap-1">
                        {isOwner && !isAdmin && (
                          <button type="button" onClick={() => beginEdit(post)} className="rounded-lg px-2 py-1 text-xs font-semibold text-slate-500 hover:bg-slate-100">
                            Edit
                          </button>
                        )}
                        <button type="button" onClick={() => void removePost(post)} title="Remove post" className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
                {post.status !== 'PUBLISHED' && <p className="mt-3 text-xs font-semibold text-red-600">This post has been removed.</p>}
                <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-slate-700">{post.content}</p>
                {mediaList.length > 0 && <CommunityPostMediaGallery urls={mediaList} />}
                {isPublished && (
                  <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-slate-100 pt-3">
                    <button type="button" onClick={() => void toggleLike(post)} className={`flex items-center gap-1.5 text-sm font-semibold ${post.likedByMe ? 'text-rose-600' : 'text-slate-500 hover:text-rose-600'}`}>
                      <Heart className={`h-4 w-4 ${post.likedByMe ? 'fill-current' : ''}`} /> {post.likeCount}
                    </button>
                    <button type="button" onClick={() => void toggleComments(post.id)} className="flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-[#4338CA]">
                      <MessageSquare className="h-4 w-4" /> {post.commentCount} comments
                    </button>
                    <button type="button" onClick={() => void toggleSave(post)} className={`flex items-center gap-1.5 text-sm font-semibold ${post.savedByMe ? 'text-[#4338CA]' : 'text-slate-500 hover:text-[#4338CA]'}`}>
                      <Bookmark className={`h-4 w-4 ${post.savedByMe ? 'fill-current' : ''}`} /> {post.savedByMe ? 'Saved' : 'Save'}
                    </button>
                    <button type="button" onClick={() => void handleShare(post)} className="flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-[#4338CA]">
                      <Share2 className="h-4 w-4" /> {shareFeedbackPostId === post.id ? 'Copied!' : `Share${post.shareCount ? ` (${post.shareCount})` : ''}`}
                    </button>
                    {currentUser && !isOwner && (
                      <button type="button" onClick={() => setReportingPostId(reportingPostId === post.id ? null : post.id)} className="ml-auto flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-amber-700">
                        <Flag className="h-3.5 w-3.5" /> Report
                      </button>
                    )}
                  </div>
                )}
                {reportingPostId === post.id && (
                  <form onSubmit={(event) => void submitReport(event, post.id)} className="mt-3 rounded-xl border border-amber-200 bg-amber-50/50 p-3">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-bold text-slate-800">Report this post</p>
                      <button type="button" onClick={() => setReportingPostId(null)} aria-label="Close report form"><X className="h-4 w-4 text-slate-500" /></button>
                    </div>
                    <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                      <select value={reportReason} onChange={(event) => setReportReason(event.target.value)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm">
                        <option value="SPAM">Spam</option>
                        <option value="HARASSMENT">Harassment</option>
                        <option value="MISINFORMATION">Misinformation</option>
                        <option value="OTHER">Other</option>
                      </select>
                      <input value={reportDetails} onChange={(event) => setReportDetails(event.target.value)} maxLength={1000} placeholder="Details (optional)" className="min-w-0 flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm" />
                      <button type="submit" disabled={isSaving} className="rounded-lg bg-amber-600 px-3 py-2 text-sm font-bold text-white hover:bg-amber-700 disabled:opacity-50">Submit report</button>
                    </div>
                  </form>
                )}
                {expandedComments.includes(post.id) && (
                  <div className="mt-3 space-y-3 border-t border-slate-100 pt-3">
                    {topLevelComments.map((comment) => (
                      <div key={comment.id} className="space-y-2">
                        <div className="rounded-xl bg-slate-50 px-3 py-2">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-bold text-slate-700">
                              <button type="button" onClick={() => void openPublicProfile(comment.authorId)} className="hover:text-[#4338CA]">
                                {comment.authorName}
                              </button>
                              <span className="font-normal text-slate-400"> · {formatDate(comment.createdAt)}</span>
                            </p>
                            {currentUser && (
                              <button
                                type="button"
                                onClick={() => setReplyingTo((prev) => ({ ...prev, [post.id]: comment }))}
                                className="text-[11px] font-bold text-[#4338CA] hover:underline"
                              >
                                Reply
                              </button>
                            )}
                          </div>
                          <p className="mt-1 whitespace-pre-wrap text-sm text-slate-600">{comment.content}</p>
                        </div>
                        {(repliesByParent[comment.id] || []).map((reply) => (
                          <div key={reply.id} className="ml-6 flex items-start gap-2 rounded-xl bg-purple-50/40 border border-purple-100 px-3 py-2">
                            <CornerDownRight className="w-3.5 h-3.5 text-[#4338CA] mt-1 shrink-0" />
                            <div>
                              <p className="text-xs font-bold text-slate-700">
                                {reply.authorName} <span className="font-normal text-slate-400">· {formatDate(reply.createdAt)}</span>
                              </p>
                              <p className="mt-0.5 whitespace-pre-wrap text-sm text-slate-600">{reply.content}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    ))}
                    {currentUser ? (
                      <form onSubmit={(event) => void addComment(event, post.id)} className="space-y-2">
                        {replyingTo[post.id] && (
                          <div className="flex items-center justify-between rounded-lg bg-purple-50 px-3 py-1.5 text-xs text-[#4338CA]">
                            <span>Replying to <strong>{replyingTo[post.id]?.authorName}</strong></span>
                            <button type="button" onClick={() => setReplyingTo((prev) => ({ ...prev, [post.id]: null }))}>
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                        <div className="flex gap-2">
                          <input
                            value={commentDrafts[post.id] || ''}
                            onChange={(event) => setCommentDrafts((previous) => ({ ...previous, [post.id]: event.target.value }))}
                            maxLength={2000}
                            placeholder={replyingTo[post.id] ? 'Write a reply...' : 'Write a comment...'}
                            aria-label="Write a comment"
                            className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#4338CA]"
                          />
                          <button type="submit" disabled={isSaving || !(commentDrafts[post.id] || '').trim()} aria-label="Send comment" className="rounded-xl bg-[#4338CA] px-3 text-white hover:bg-[#3730a3] disabled:opacity-50">
                            {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                          </button>
                        </div>
                      </form>
                    ) : (
                      <p className="text-xs text-slate-500">Sign in to reply or leave a comment.</p>
                    )}
                  </div>
                )}
              </article>
            );
          })}
          {hasMore && (
            <button type="button" disabled={isLoading} onClick={() => void loadPosts(page + 1, true, feedMode)} className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-3 text-sm font-bold text-[#4338CA] hover:bg-purple-50 disabled:opacity-50">
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />} Load more
            </button>
          )}
        </section>
      )}

      {/* Public User Profile Modal */}
      {(selectedProfile || profileLoading) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full max-h-[85vh] overflow-y-auto p-6 shadow-2xl space-y-4">
            {profileLoading || !selectedProfile ? (
              <div className="flex items-center justify-center py-10 gap-2 text-sm text-slate-500">
                <Loader2 className="w-5 h-5 animate-spin text-[#4338CA]" /> Loading profile...
              </div>
            ) : (
              <>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-purple-100 text-[#4338CA] font-bold flex items-center justify-center text-base">
                      {selectedProfile.fullName.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">{selectedProfile.fullName}</h3>
                      <p className="text-xs text-slate-600">{selectedProfile.headline}</p>
                      {(selectedProfile.organization || selectedProfile.location) && (
                        <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3 h-3" />
                          {[selectedProfile.organization, selectedProfile.location].filter(Boolean).join(' • ')}
                        </p>
                      )}
                    </div>
                  </div>
                  <button type="button" onClick={() => setSelectedProfile(null)} className="text-slate-400 hover:text-slate-700">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="flex items-center justify-between bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs">
                  <div className="flex items-center gap-4">
                    <span><strong className="text-slate-900">{selectedProfile.followersCount}</strong> Followers</span>
                    <span><strong className="text-slate-900">{selectedProfile.followingCount}</strong> Following</span>
                  </div>
                  {currentUser && currentUser.id !== selectedProfile.userId && (
                    <button
                      type="button"
                      onClick={() => void toggleFollow(selectedProfile.userId)}
                      className={`px-3 py-1 rounded-lg font-bold ${
                        selectedProfile.followedByMe
                          ? 'bg-slate-200 text-slate-800'
                          : 'bg-[#4338CA] text-white'
                      }`}
                    >
                      {selectedProfile.followedByMe ? 'Following' : 'Follow'}
                    </button>
                  )}
                </div>

                {selectedProfile.about && (
                  <p className="text-xs text-slate-600 leading-relaxed">{selectedProfile.about}</p>
                )}

                {selectedProfile.skills && selectedProfile.skills.length > 0 && (
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 mb-1.5">Skills</h4>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedProfile.skills.slice(0, 12).map((sk, idx) => (
                        <span key={idx} className="px-2.5 py-1 rounded-lg bg-purple-50 text-[#4338CA] text-xs font-semibold">
                          {sk}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {selectedProfile.recentPosts && selectedProfile.recentPosts.length > 0 && (
                  <div className="pt-2 border-t border-slate-100 space-y-2">
                    <h4 className="text-xs font-bold text-slate-900">Recent Community Activity</h4>
                    {selectedProfile.recentPosts.slice(0, 3).map((rp) => (
                      <div key={rp.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-700">
                        <p className="line-clamp-3">{rp.content}</p>
                        <span className="text-[10px] text-slate-400 mt-1 block">{formatDate(rp.createdAt)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
