import React, { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { AlertTriangle, Flag, Heart, ImagePlus, Loader2, MessageSquare, Plus, RefreshCw, Send, ShieldCheck, Trash2, X } from 'lucide-react';
import { CommunityComment, CommunityPost, CommunityReport, User } from '../types';
import { api } from '../services/api';

interface CommunityViewProps {
  currentUser: User;
}

const categories: Array<{ value: CommunityPost['category']; label: string }> = [
  { value: 'DISCUSSION', label: 'Discussion' },
  { value: 'CAREER_ADVICE', label: 'Career advice' },
  { value: 'INTERVIEW_TIPS', label: 'Interview tips' },
  { value: 'JOB_SEARCH', label: 'Job search' }
];

const getErrorMessage = (error: unknown, fallback: string): string => {
  if (axios.isAxiosError<{ error?: string; message?: string }>(error)) {
    return error.response?.data?.error || error.response?.data?.message || error.message || fallback;
  }
  return error instanceof Error ? error.message : fallback;
};

const formatDate = (date: string) => new Date(date).toLocaleString();

const CommunityPostMedia: React.FC<{ postId: number }> = ({ postId }) => {
  const [source, setSource] = useState('');
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let active = true;
    let objectUrl = '';
    api.getCommunityMedia(postId).then((response) => {
      objectUrl = URL.createObjectURL(response.data);
      if (active) setSource(objectUrl);
      else URL.revokeObjectURL(objectUrl);
    }).catch(() => {
      if (active) setHasError(true);
    });
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [postId]);

  if (hasError) {
    return <p className="mt-4 rounded-lg bg-slate-50 p-3 text-xs text-slate-500">Image is unavailable.</p>;
  }
  if (!source) {
    return <div className="mt-4 h-48 animate-pulse rounded-xl bg-slate-100" aria-label="Loading image" />;
  }
  return <img src={source} alt="Community post attachment" className="mt-4 max-h-[28rem] w-full rounded-xl border border-slate-100 object-contain" />;
};

export const CommunityView: React.FC<CommunityViewProps> = ({ currentUser }) => {
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [comments, setComments] = useState<Record<number, CommunityComment[]>>({});
  const [expandedComments, setExpandedComments] = useState<number[]>([]);
  const [reports, setReports] = useState<CommunityReport[]>([]);
  const [showModeration, setShowModeration] = useState(false);
  const [content, setContent] = useState('');
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [category, setCategory] = useState<CommunityPost['category']>('DISCUSSION');
  const [commentDrafts, setCommentDrafts] = useState<Record<number, string>>({});
  const [reportingPostId, setReportingPostId] = useState<number | null>(null);
  const [reportReason, setReportReason] = useState('SPAM');
  const [reportDetails, setReportDetails] = useState('');
  const [editingPostId, setEditingPostId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [page, setPage] = useState(0);
  const [errorMessage, setErrorMessage] = useState('');
  const isAdmin = currentUser.role === 'ADMIN';

  const loadPosts = useCallback(async (nextPage = 0, append = false) => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      const response = await api.getCommunityPosts(nextPage);
      setPosts((previous) => append ? [...previous, ...response.data] : response.data);
      setPage(nextPage);
      setHasMore(response.data.length === 20);
    } catch (error: unknown) {
      setErrorMessage(getErrorMessage(error, 'Could not load community posts.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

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
    void loadPosts();
  }, [loadPosts]);

  useEffect(() => {
    if (showModeration && isAdmin) void loadReports();
  }, [showModeration, isAdmin, loadReports]);

  const savePost = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!content.trim() || isSaving) return;
    setIsSaving(true);
    setErrorMessage('');
    try {
      if (editingPostId !== null) {
        const response = await api.updateCommunityPost(editingPostId, content, category);
        setPosts((previous) => previous.map((post) => post.id === editingPostId ? response.data : post));
        setEditingPostId(null);
      } else {
        const response = await api.createCommunityPost(content, category, mediaFile);
        setPosts((previous) => [response.data, ...previous]);
      }
      setContent('');
      setMediaFile(null);
      setCategory('DISCUSSION');
    } catch (error: unknown) {
      setErrorMessage(getErrorMessage(error, 'Could not save your post.'));
    } finally {
      setIsSaving(false);
    }
  };

  const toggleLike = async (post: CommunityPost) => {
    setErrorMessage('');
    try {
      const response = await api.toggleCommunityLike(post.id);
      setPosts((previous) => previous.map((item) => item.id === post.id ? response.data : item));
    } catch (error: unknown) {
      setErrorMessage(getErrorMessage(error, 'Could not update the like.'));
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
    const draft = commentDrafts[postId]?.trim();
    if (!draft || isSaving) return;
    setIsSaving(true);
    setErrorMessage('');
    try {
      const response = await api.addCommunityComment(postId, draft);
      setComments((previous) => ({ ...previous, [postId]: [...(previous[postId] || []), response.data] }));
      setPosts((previous) => previous.map((post) => post.id === postId
        ? { ...post, commentCount: post.commentCount + 1 }
        : post));
      setCommentDrafts((previous) => ({ ...previous, [postId]: '' }));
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
    setMediaFile(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-bold text-slate-900">
            <MessageSquare className="h-5 w-5 text-blue-600" /> Community
          </h1>
          <p className="mt-1 text-sm text-slate-500">Share career advice, interview tips, and job-search questions.</p>
        </div>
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
      </header>

      {errorMessage && (
        <div role="alert" className="flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{errorMessage}</span>
          <button type="button" onClick={() => void (showModeration ? loadReports() : loadPosts())} aria-label="Retry" className="font-semibold underline">Retry</button>
        </div>
      )}

      {!showModeration && currentUser.role !== 'ADMIN' && (
        <form onSubmit={savePost} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <label htmlFor="community-post-content" className="mb-2 block text-sm font-bold text-slate-800">
            {editingPostId === null ? 'Start a conversation' : 'Edit your post'}
          </label>
          <textarea
            id="community-post-content"
            value={content}
            onChange={(event) => setContent(event.target.value)}
            maxLength={5000}
            required
            rows={4}
            placeholder="Ask a question or share something useful with the community..."
            className="w-full resize-y rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
          />
          {editingPostId === null && (
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                <ImagePlus className="h-4 w-4 text-blue-600" />
                Add image
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="sr-only"
                  onChange={(event) => {
                    const file = event.target.files?.[0] || null;
                    if (file && (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024)) {
                      setErrorMessage('Choose a JPEG, PNG, or WebP image that is 5 MB or smaller.');
                      setMediaFile(null);
                      event.target.value = '';
                      return;
                    }
                    setErrorMessage('');
                    setMediaFile(file);
                  }}
                />
              </label>
              {mediaFile && (
                <span className="max-w-[16rem] truncate text-xs text-slate-500">{mediaFile.name}</span>
              )}
              <span className="text-xs text-slate-400">JPEG, PNG, or WebP · up to 5 MB</span>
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
                <button type="button" onClick={() => { setEditingPostId(null); setContent(''); setMediaFile(null); }} className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-500 hover:bg-slate-100">
                  Cancel
                </button>
              )}
              <button type="submit" disabled={isSaving || !content.trim()} className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50">
                {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                {editingPostId === null ? 'Publish post' : 'Save changes'}
              </button>
            </div>
          </div>
        </form>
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
              <p className="mt-3 font-semibold text-slate-700">No posts yet</p>
              <p className="mt-1 text-sm text-slate-500">Be the first to start a conversation.</p>
            </div>
          ) : posts.map((post) => {
            const isOwner = post.authorId === currentUser.id;
            const isPublished = post.status === 'PUBLISHED';
            const canRemove = isPublished && (isOwner || isAdmin);
            return (
              <article key={post.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-sm font-bold text-blue-700">
                      {post.authorName.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase()}
                    </span>
                    <div>
                      <p className="text-sm font-bold text-slate-900">{post.authorName}</p>
                      <p className="text-xs text-slate-500">{post.authorRole.toLowerCase()} · {formatDate(post.createdAt)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-blue-700">{categories.find((item) => item.value === post.category)?.label || post.category}</span>
                    {canRemove && (
                      <button type="button" onClick={() => isOwner && !isAdmin ? beginEdit(post) : void removePost(post)} title={isOwner && !isAdmin ? 'Edit post' : 'Remove post'} className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600">
                        {isOwner && !isAdmin ? <span className="text-xs font-semibold">Edit</span> : <Trash2 className="h-4 w-4" />}
                      </button>
                    )}
                  </div>
                </div>
                {post.status !== 'PUBLISHED' && <p className="mt-3 text-xs font-semibold text-red-600">This post has been removed.</p>}
                <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-slate-700">{post.content}</p>
                {post.mediaUrl && <CommunityPostMedia postId={post.id} />}
                {isPublished && (
                  <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-slate-100 pt-3">
                    <button type="button" onClick={() => void toggleLike(post)} className={`flex items-center gap-1.5 text-sm font-semibold ${post.likedByMe ? 'text-rose-600' : 'text-slate-500 hover:text-rose-600'}`}>
                      <Heart className={`h-4 w-4 ${post.likedByMe ? 'fill-current' : ''}`} /> {post.likeCount}
                    </button>
                    <button type="button" onClick={() => void toggleComments(post.id)} className="flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-blue-700">
                      <MessageSquare className="h-4 w-4" /> {post.commentCount} comments
                    </button>
                    {!isOwner && (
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
                    {(comments[post.id] || []).map((comment) => (
                      <div key={comment.id} className="rounded-xl bg-slate-50 px-3 py-2">
                        <p className="text-xs font-bold text-slate-700">{comment.authorName} <span className="font-normal text-slate-400">· {formatDate(comment.createdAt)}</span></p>
                        <p className="mt-1 whitespace-pre-wrap text-sm text-slate-600">{comment.content}</p>
                      </div>
                    ))}
                    <form onSubmit={(event) => void addComment(event, post.id)} className="flex gap-2">
                      <input
                        value={commentDrafts[post.id] || ''}
                        onChange={(event) => setCommentDrafts((previous) => ({ ...previous, [post.id]: event.target.value }))}
                        maxLength={2000}
                        placeholder="Write a comment..."
                        aria-label="Write a comment"
                        className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-400"
                      />
                      <button type="submit" disabled={isSaving || !(commentDrafts[post.id] || '').trim()} aria-label="Send comment" className="rounded-xl bg-blue-600 px-3 text-white hover:bg-blue-700 disabled:opacity-50">
                        {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                      </button>
                    </form>
                  </div>
                )}
              </article>
            );
          })}
          {hasMore && (
            <button type="button" disabled={isLoading} onClick={() => void loadPosts(page + 1, true)} className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-3 text-sm font-bold text-blue-700 hover:bg-blue-50 disabled:opacity-50">
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />} Load more
            </button>
          )}
        </section>
      )}
    </div>
  );
};
